import crypto from 'crypto';
import Razorpay from 'razorpay';
import { prisma } from '../config/db.js';
import { settleCapturedPayment } from '../utils/paymentSettlement.js';
import { refundCapturedPayment } from '../utils/razorpayRefund.js';
import { settleLateExitPayment } from './lateExitController.js';

const razorpay = () => process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET && !process.env.RAZORPAY_KEY_ID.includes('replace')
    ? new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET }) : null;

export async function createBooking(req, res, next) {
    try {
        const { slotId, startTime, endTime, vehicleType, vehicleNumber } = req.body;
        const start = new Date(startTime), end = new Date(endTime), now = new Date();
        if (!(start > now) || !(end > start) || end - start > 24 * 60 * 60 * 1000) return res.status(400).json({ message: 'Choose a future time range up to 24 hours.' });
        const slot = await prisma.parkingSlot.findUnique({ where: { id: slotId }, include: { parking: true } });
        if (!slot || slot.status !== 'AVAILABLE' || slot.parking.status !== 'APPROVED') return res.status(404).json({ message: 'Slot is not available.' });
        if (!slot.parking.vehicleTypes.includes(vehicleType)) return res.status(400).json({ message: 'Vehicle type is not supported at this location.' });
        const hours = (end - start) / 3600000, amount = Math.ceil(hours * Number(slot.parking.hourlyRate));
        const booking = await prisma.$transaction(async tx => {
            const overlap = await tx.booking.findFirst({ where: { slotId, status: { in: ['PENDING_PAYMENT', 'CONFIRMED'] }, startTime: { lt: end }, endTime: { gt: start } } });
            if (overlap) throw Object.assign(new Error('This slot has just been reserved for that time.'), { status: 409 });
            return tx.booking.create({ data: { bookingCode: `FMS-${Date.now().toString(36).toUpperCase()}`, userId: req.user.id, slotId, startTime: start, endTime: end, amount, vehicleType, vehicleNumber, expiresAt: new Date(Date.now() + 10 * 60 * 1000) } });
        });

        const gateway = razorpay();

        if (gateway) {
            try {
                const order = await gateway.orders.create({
                    amount: amount * 100,
                    currency: 'INR',
                    receipt: booking.bookingCode
                });

                const payment = await prisma.payment.create({
                    data: {
                        bookingId: booking.id,
                        providerOrderId: order.id,
                        amount,
                        status: 'CREATED'
                    }
                });

                return res.status(201).json({
                    booking,
                    payment: {
                        orderId: order.id,
                        amount: order.amount,
                        currency: order.currency
                    },
                    keyId: process.env.RAZORPAY_KEY_ID
                });

            } catch (paymentError) {
                await prisma.booking.update({
                    where: { id: booking.id },
                    data: { status: 'CANCELLED', expiresAt: null }
                });

                throw paymentError;
            }
        }
        res.status(201).json({ booking, payment: { configured: false }, message: 'Razorpay is not configured. Booking is pending payment and is not confirmed.' });
    } catch (e) { next(e) }
}

export async function verifyPayment(req, res, next) {
    try {
        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature
        } = req.body;

        const gateway = razorpay();

        if (!gateway) {
            return res.status(503).json({
                message: 'Payment gateway is not configured.'
            });
        }

        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            return res.status(400).json({
                message: 'Payment verification details are incomplete.'
            });
        }

        const payment = await prisma.payment.findUnique({
            where: { providerOrderId: razorpay_order_id },
            include: { booking: true }
        });

        if (!payment || payment.booking.userId !== req.user.id) {
            return res.status(404).json({
                message: 'Payment order not found.'
            });
        }

        const expected = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
            .update(`${razorpay_order_id}|${razorpay_payment_id}`)
            .digest('hex');

        const received = Buffer.from(razorpay_signature, 'hex');
        const expectedBuffer = Buffer.from(expected, 'hex');

        if (
            received.length !== expectedBuffer.length ||
            !crypto.timingSafeEqual(received, expectedBuffer)
        ) {
            return res.status(400).json({
                message: 'Payment signature verification failed.'
            });
        }

        const razorpayPayment = await gateway.payments.fetch(
            razorpay_payment_id
        );

        if (payment.purpose === 'LATE_EXIT') {
            const booking = await settleLateExitPayment(
                payment,
                razorpayPayment,
                razorpay_signature
            );

            return res.json({
                message: 'Late exit payment verified successfully.',
                booking
            });
        }

        const result = await settleCapturedPayment(
            payment,
            razorpayPayment,
            razorpay_signature
        );

        if (result.type === 'CONFIRMED') {
            return res.json({
                message: 'Payment verified and booking confirmed.',
                booking: result.booking
            });
        }

        if (result.type === 'REFUNDED' || result.type === 'REFUND_INITIATED') {
            return res.json({
                message: 'Booking expired. Your payment refund has been initiated.',
                refundStatus: result.refundStatus || 'processed',
                booking: result.booking
            });
        }

        if (result.type === 'REFUND_FAILED') {
            return res.status(202).json({
                message: 'Payment received, but automatic refund failed. Admin review is required.',
                booking: result.booking
            });
        }

        return res.status(409).json({
            message: 'Payment received, but booking requires admin review.',
            booking: result.booking
        });

    } catch (error) {
        next(error);
    }
}

export async function myBookings(req, res, next) {
    try {
        const bookings = await prisma.booking.findMany({
            where: {
                userId: req.user.id
            },
            include: {
                slot: {
                    include: {
                        parking: true
                    }
                },
                payments: {
                    include: {
                        refunds: true
                    }
                }
            },
            orderBy: {
                createdAt: 'desc'
            }
        });

        res.json({ bookings });
    } catch (e) {
        next(e);
    }
}

export async function retryPayment(req, res, next) {
    try {
        const gateway = razorpay();

        if (!gateway) {
            return res.status(503).json({
                message: 'Payment gateway is not configured.'
            });
        }

        const booking = await prisma.booking.findUnique({
            where: { id: req.params.id },
            include: {
                payments: {
                    where: { status: 'CREATED' },
                    orderBy: { createdAt: 'desc' },
                    take: 1
                }
            }
        });

        if (!booking || booking.userId !== req.user.id) {
            return res.status(404).json({
                message: 'Booking not found.'
            });
        }

        if (booking.status !== 'PENDING_PAYMENT') {
            return res.status(400).json({
                message: 'Payment retry is only available for pending bookings.'
            });
        }

        if (booking.startTime <= new Date()) {
            return res.status(400).json({
                message: 'Booking time has already started. Payment cannot be retried.'
            });
        }

        let order;
        const existingPayment = booking.payments[0];

        if (existingPayment?.providerOrderId) {
            order = await gateway.orders.fetch(
                existingPayment.providerOrderId
            );
        } else {
            order = await gateway.orders.create({
                amount: Math.round(Number(booking.amount) * 100),
                currency: 'INR',
                receipt: booking.bookingCode
            });

            await prisma.payment.create({
                data: {
                    bookingId: booking.id,
                    providerOrderId: order.id,
                    amount: booking.amount,
                    status: 'CREATED'
                }
            });
        }

        const updated = await prisma.booking.updateMany({
            where: {
                id: booking.id,
                userId: req.user.id,
                status: 'PENDING_PAYMENT'
            },
            data: {
                expiresAt: new Date(Date.now() + 10 * 60 * 1000)
            }
        });

        if (updated.count !== 1) {
            return res.status(409).json({
                message: 'Booking status changed. Please refresh and try again.'
            });
        }

        return res.json({
            booking,
            payment: {
                orderId: order.id,
                amount: order.amount,
                currency: order.currency
            },
            keyId: process.env.RAZORPAY_KEY_ID
        });

    } catch (error) {
        next(error);
    }
}

export async function cancelBooking(req, res, next) {
    try {
        const b = await prisma.booking.findUnique({
            where: { id: req.params.id },
            include: { payments: true }
        });

        if (!b || b.userId !== req.user.id) {
            return res.status(404).json({ message: 'Booking not found.' });
        }

        if (!['PENDING_PAYMENT', 'CONFIRMED'].includes(b.status)) {
            return res.status(400).json({
                message: 'This booking cannot be cancelled.'
            });
        }

        if (b.status === 'CONFIRMED' && b.startTime <= new Date()) {
            return res.status(400).json({
                message: 'Bookings that have started cannot be cancelled.'
            });
        }

        await prisma.$transaction(async tx => {
            const updated = await tx.booking.updateMany({
                where: {
                    id: b.id,
                    userId: req.user.id,
                    status: b.status
                },
                data: { status: 'CANCELLED' }
            });

            if (updated.count !== 1) {
                throw new Error('Booking status changed. Please refresh.');
            }

            for (const payment of b.payments) {
                if (!['CAPTURED', 'REFUND_PENDING'].includes(payment.status)) {
                    continue;
                }

                const existingRefund = await tx.refund.findUnique({
                    where: { paymentId: payment.id }
                });

                if (!existingRefund) {
                    await tx.refund.create({
                        data: {
                            paymentId: payment.id,
                            amount: payment.amount,
                            reason: 'Booking cancelled by driver',
                            status: 'PENDING'
                        }
                    });
                }

                if (payment.status === 'CAPTURED') {
                    await tx.payment.update({
                        where: { id: payment.id },
                        data: { status: 'REFUND_PENDING' }
                    });
                }
            }
        });

        return res.json({
            booking: {
                id: b.id,
                status: 'CANCELLED'
            },
            message: b.payments.some(payment =>
                ['CAPTURED', 'REFUND_PENDING'].includes(payment.status)
            )
                ? 'Booking cancelled. Refund request sent to admin for approval.'
                : 'Booking cancelled successfully.'
        });

    } catch (error) {
        next(error);
    }
}