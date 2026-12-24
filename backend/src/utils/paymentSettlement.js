import { prisma } from '../config/db.js';

export async function settleCapturedPayment(payment, razorpayPayment, signature = null) {
    if (
        razorpayPayment.order_id !== payment.providerOrderId ||
        Number(razorpayPayment.amount) !== Math.round(Number(payment.amount) * 100) ||
        razorpayPayment.currency !== payment.currency ||
        razorpayPayment.status !== 'captured'
    ) {
        throw new Error('Payment details do not match.');
    }

    const result = await prisma.$transaction(async (tx) => {
        const current = await tx.payment.findUnique({
            where: { id: payment.id },
            include: { booking: true }
        });

        if (!current) throw new Error('Payment record not found.');

        if (
            current.providerPaymentId &&
            current.providerPaymentId !== razorpayPayment.id
        ) {
            throw new Error('Payment ID mismatch.');
        }

        const booking = current.booking;

        if (current.status === 'REFUNDED') {
            return { type: 'REFUNDED', booking };
        }

        if (
            booking.status === 'CONFIRMED' ||
            booking.status === 'COMPLETED'
        ) {
            await tx.payment.update({
                where: { id: payment.id },
                data: {
                    providerPaymentId: razorpayPayment.id,
                    ...(signature ? { signature } : {}),
                    status: 'CAPTURED'
                }
            });

            return { type: 'CONFIRMED', booking };
        }

        await tx.payment.update({
            where: { id: payment.id },
            data: {
                providerPaymentId: razorpayPayment.id,
                ...(signature ? { signature } : {}),
                status: 'CAPTURED'
            }
        });

        if (
            booking.status === 'PENDING_PAYMENT' &&
            booking.expiresAt &&
            booking.expiresAt > new Date()
        ) {
            const updated = await tx.booking.update({
                where: { id: booking.id },
                data: { status: 'CONFIRMED', expiresAt: null }
            });

            return { type: 'CONFIRMED', booking: updated };
        }

        if (booking.status === 'PENDING_PAYMENT') {
            await tx.booking.update({
                where: { id: booking.id },
                data: { status: 'EXPIRED', expiresAt: null }
            });
        }

        if (
            booking.status === 'CANCELLED' ||
            booking.status === 'EXPIRED' ||
            (booking.status === 'PENDING_PAYMENT' &&
                (!booking.expiresAt || booking.expiresAt <= new Date()))
        ) {
            return { type: 'REFUND_REQUIRED', booking };
        }

        return { type: 'REVIEW_REQUIRED', booking };
    });

    if (result.type !== 'REFUND_REQUIRED') return result;

    const refundRecord = await prisma.refund.upsert({
        where: { paymentId: payment.id },
        create: {
            paymentId: payment.id,
            amount: payment.amount,
            reason: 'Late payment for cancelled or expired booking',
            status: 'PENDING'
        },
        update: {}
    });

    if (refundRecord.status === 'PROCESSED') {
        await prisma.payment.update({
            where: { id: payment.id },
            data: { status: 'REFUNDED' }
        });

        return {
            type: 'REFUNDED',
            booking: result.booking
        };
    }

    await prisma.payment.update({
        where: { id: payment.id },
        data: { status: 'REFUND_PENDING' }
    });

    return {
        type: 'REFUND_PENDING',
        refundStatus: refundRecord.status,
        booking: result.booking
    };
}