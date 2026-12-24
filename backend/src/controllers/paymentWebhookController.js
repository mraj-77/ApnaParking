import crypto from 'crypto';
import { prisma } from '../config/db.js';
import { settleCapturedPayment } from '../utils/paymentSettlement.js';

export async function handlePaymentWebhook(req, res) {
    try {
        const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
        const signature = req.headers['x-razorpay-signature'];

        if (!secret || secret === 'replace_me') {
            return res.status(500).json({
                message: 'Webhook secret is not configured.'
            });
        }

        if (!Buffer.isBuffer(req.body) || !signature) {
            return res.status(400).json({
                message: 'Invalid webhook request.'
            });
        }

        const expected = crypto
            .createHmac('sha256', secret)
            .update(req.body)
            .digest('hex');

        const receivedBuffer = Buffer.from(signature, 'hex');
        const expectedBuffer = Buffer.from(expected, 'hex');

        if (
            receivedBuffer.length !== expectedBuffer.length ||
            !crypto.timingSafeEqual(receivedBuffer, expectedBuffer)
        ) {
            return res.status(400).json({
                message: 'Invalid webhook signature.'
            });
        }

        const event = JSON.parse(req.body.toString('utf8'));

        // Handle Razorpay refund events
        if ([
            'refund.created',
            'refund.processed',
            'refund.failed'
        ].includes(event.event)) {

            const refundData = event.payload?.refund?.entity;

            if (!refundData?.id || !refundData?.payment_id) {
                return res.status(400).json({
                    message: 'Refund details are incomplete.'
                });
            }

            // First match the exact Razorpay refund ID.
            let attempt = await prisma.refundAttempt.findUnique({
                where: {
                    providerRefundId: refundData.id
                },
                include: {
                    refund: {
                        include: { payment: true }
                    }
                }
            });

            // Webhook may arrive before API response saves the refund ID.
            // In that case, match only an unresolved pending attempt.
            if (!attempt) {
                attempt = await prisma.refundAttempt.findFirst({
                    where: {
                        status: 'PENDING',
                        providerRefundId: null,
                        refund: {
                            is: {
                                payment: {
                                    is: {
                                        providerPaymentId: refundData.payment_id
                                    }
                                }
                            }
                        }
                    },
                    include: {
                        refund: {
                            include: { payment: true }
                        }
                    },
                    orderBy: {
                        createdAt: 'desc'
                    }
                });
            }

            if (!attempt) {
                console.error(
                    'Matching refund attempt not found:',
                    refundData.id
                );

                return res.json({ received: true });
            }

            const refundRecord = attempt.refund;
            const payment = refundRecord.payment;

            // Verify the refund belongs to the expected payment.
            if (
                payment.providerPaymentId !== refundData.payment_id
            ) {
                console.error('Refund payment ID mismatch:', refundData.id);
                return res.json({ received: true });
            }

            // Verify amount when supplied by Razorpay.
            if (
                refundData.amount != null &&
                Number(refundData.amount) !==
                Math.round(Number(attempt.amount) * 100)
            ) {
                console.error('Refund amount mismatch:', refundData.id);
                return res.json({ received: true });
            }

            const nextStatus =
                event.event === 'refund.processed'
                    ? 'PROCESSED'
                    : event.event === 'refund.failed'
                        ? 'FAILED'
                        : 'PENDING';

            await prisma.$transaction(async tx => {
                // Serialize webhook updates for this refund.
                await tx.$queryRaw`
                    SELECT "id"
                    FROM "Refund"
                    WHERE "id" = ${refundRecord.id}
                    FOR UPDATE
                `;

                const currentAttempt = await tx.refundAttempt.findUnique({
                    where: { id: attempt.id }
                });

                if (!currentAttempt) return;

                // Never overwrite a final attempt status.
                if (
                    currentAttempt.status === 'PROCESSED' ||
                    currentAttempt.status === 'FAILED'
                ) {
                    return;
                }

                await tx.refundAttempt.update({
                    where: { id: attempt.id },
                    data: {
                        providerRefundId: refundData.id,
                        status: nextStatus,
                        failureReason: nextStatus === 'FAILED'
                            ? (
                                refundData.error_description ||
                                refundData.error_reason ||
                                'Razorpay reported refund failure.'
                            )
                            : null
                    }
                });

                // Update the main refund only if this is its latest attempt.
                const latestAttempt = await tx.refundAttempt.findFirst({
                    where: {
                        refundId: refundRecord.id
                    },
                    orderBy: {
                        createdAt: 'desc'
                    }
                });

                if (latestAttempt?.id !== attempt.id) return;

                await tx.refund.update({
                    where: { id: refundRecord.id },
                    data: {
                        status: nextStatus,
                        failureReason: nextStatus === 'FAILED'
                            ? (
                                refundData.error_description ||
                                refundData.error_reason ||
                                'Razorpay reported refund failure.'
                            )
                            : null
                    }
                });

                await tx.payment.update({
                    where: { id: payment.id },
                    data: {
                        status: nextStatus === 'PROCESSED'
                            ? 'REFUNDED'
                            : nextStatus === 'FAILED'
                                ? 'CAPTURED'
                                : 'REFUND_PENDING'
                    }
                });
            });

            console.log(
                `Refund ${refundData.id}: ${nextStatus}`
            );

            return res.json({ received: true });
        }

        // Existing payment events
        const paymentData = event.payload?.payment?.entity;

        if (!paymentData) {
            return res.json({ received: true });
        }

        if (event.event === 'payment.captured') {
            if (!paymentData.order_id || !paymentData.id) {
                return res.status(400).json({
                    message: 'Payment details are incomplete.'
                });
            }

            const payment = await prisma.payment.findUnique({
                where: {
                    providerOrderId: paymentData.order_id
                },
                include: {
                    booking: true
                }
            });

            if (!payment) {
                return res.json({ received: true });
            }

            const result = await settleCapturedPayment(
                payment,
                paymentData
            );

            if (result.type === 'REFUND_FAILED') {
                console.error(
                    'Admin attention required: refund failed for booking',
                    result.booking.bookingCode
                );
            }
        }

        if (event.event === 'payment.failed') {
            const payment = await prisma.payment.findUnique({
                where: {
                    providerOrderId: paymentData.order_id
                }
            });

            if (
                payment &&
                payment.status !== 'CAPTURED' &&
                payment.status !== 'REFUNDED' &&
                payment.status !== 'REFUND_PENDING'
            ) {
                await prisma.payment.update({
                    where: { id: payment.id },
                    data: { status: 'FAILED' }
                });
            }
        }

        return res.json({ received: true });

    } catch (error) {
        console.error('Razorpay webhook error:', error);

        return res.status(500).json({
            message: 'Webhook processing failed.'
        });
    }
}