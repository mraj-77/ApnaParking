import Razorpay from 'razorpay';
import { prisma } from '../config/db.js';

const HOURLY_LATE_FEE = 10;

const razorpay = () =>
    process.env.RAZORPAY_KEY_ID &&
        process.env.RAZORPAY_KEY_SECRET &&
        !process.env.RAZORPAY_KEY_ID.includes('replace')
        ? new Razorpay({
            key_id: process.env.RAZORPAY_KEY_ID,
            key_secret: process.env.RAZORPAY_KEY_SECRET
        })
        : null;

function calculateLateFee(endTime, now = new Date()) {
    const overdueMs = now.getTime() - new Date(endTime).getTime();

    if (overdueMs <= 0) return 0;

    return Math.ceil(overdueMs / 3600000) * HOURLY_LATE_FEE;
}

async function findProviderBooking(bookingId, userId) {
    const booking = await prisma.booking.findUnique({
        where: { id: bookingId },
        include: {
            slot: {
                include: {
                    parking: {
                        include: { provider: true }
                    }
                }
            }
        }
    });

    if (!booking || booking.slot.parking.provider?.userId !== userId) {
        return null;
    }

    return booking;
}

// Provider requests vehicle exit and calculates the late fee.
export async function requestVehicleExit(req, res, next) {
    try {
        const booking = await findProviderBooking(req.params.id, req.user.id);

        if (!booking) {
            return res.status(404).json({
                message: 'Booking not found in your parking.'
            });
        }

        if (
            booking.status !== 'CONFIRMED' ||
            booking.startTime > new Date() ||
            booking.vehicleExitedAt
        ) {
            return res.status(400).json({
                message: 'This booking is not eligible for vehicle exit.'
            });
        }

        // Do not recreate or reset an existing exit request.
        if (booking.lateExitRequestedAt) {
            const fee = Number(booking.lateExitFee || 0);
            const paid = Boolean(booking.lateExitPaidAt);

            return res.json({
                message: paid
                    ? 'Late exit payment is already completed. You can confirm the vehicle exit.'
                    : fee > 0
                        ? 'Late exit payment is already requested.'
                        : 'No late fee is due. You can confirm the vehicle exit.',
                lateExitFee: fee,
                paymentRequired: fee > 0 && !paid,
                paymentPaid: paid
            });
        }

        const now = new Date();
        const fee = calculateLateFee(booking.endTime, now);

        const updated = await prisma.booking.update({
            where: { id: booking.id },
            data: {
                lateExitFee: fee,
                lateExitRequestedAt: now,
                lateExitPaidAt: null
            }
        });

        return res.json({
            message: fee > 0
                ? 'Late exit payment requested. Driver must pay before vehicle release.'
                : 'No late fee is due. You can confirm the vehicle exit.',
            lateExitFee: fee,
            paymentRequired: fee > 0,
            booking: updated
        });
    } catch (error) {
        next(error);
    }
}

// Driver creates a Razorpay order for the requested late exit fee.
export async function createLateExitPayment(req, res, next) {
    try {
        const gateway = razorpay();

        if (!gateway) {
            return res.status(503).json({
                message: 'Payment gateway is not configured.'
            });
        }

        const booking = await prisma.booking.findUnique({
            where: { id: req.params.id }
        });

        if (!booking || booking.userId !== req.user.id) {
            return res.status(404).json({
                message: 'Booking not found.'
            });
        }

        if (
            booking.status !== 'CONFIRMED' ||
            booking.vehicleExitedAt ||
            !booking.lateExitRequestedAt
        ) {
            return res.status(400).json({
                message: 'A valid provider exit request is required.'
            });
        }

        const fee = Number(booking.lateExitFee);

        if (fee <= 0) {
            return res.status(400).json({
                message: 'No late exit payment is due.'
            });
        }

        if (booking.lateExitPaidAt) {
            return res.status(400).json({
                message: 'Late exit payment has already been completed.'
            });
        }

        const existing = await prisma.payment.findFirst({
            where: {
                bookingId: booking.id,
                purpose: 'LATE_EXIT',
                status: 'CREATED',
                amount: fee
            },
            orderBy: { createdAt: 'desc' }
        });

        let order;

        if (existing?.providerOrderId) {
            order = await gateway.orders.fetch(existing.providerOrderId);

            if (
                Number(order.amount) !== Math.round(fee * 100) ||
                order.currency !== 'INR'
            ) {
                return res.status(409).json({
                    message: 'Payment order amount mismatch. Please contact support.'
                });
            }

            if (order.status === 'paid') {
                return res.status(409).json({
                    message: 'Payment is already processed. Please refresh your bookings.'
                });
            }

            if (!['created', 'attempted'].includes(order.status)) {
                return res.status(409).json({
                    message: 'This payment order is no longer available. Please contact support.'
                });
            }
        } else {
            order = await gateway.orders.create({
                amount: Math.round(fee * 100),
                currency: 'INR',
                receipt: `LX-${booking.id.slice(0, 20)}-${Date.now().toString(36)}`
            });

            await prisma.payment.create({
                data: {
                    bookingId: booking.id,
                    purpose: 'LATE_EXIT',
                    providerOrderId: order.id,
                    amount: fee,
                    currency: 'INR',
                    status: 'CREATED'
                }
            });
        }

        return res.json({
            message: 'Late exit payment order created.',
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

// Called only after Razorpay signature and captured payment are verified.
export async function settleLateExitPayment(payment, razorpayPayment, signature) {
    if (
        payment.purpose !== 'LATE_EXIT' ||
        razorpayPayment.order_id !== payment.providerOrderId ||
        Number(razorpayPayment.amount) !== Math.round(Number(payment.amount) * 100) ||
        razorpayPayment.currency !== payment.currency ||
        razorpayPayment.status !== 'captured'
    ) {
        throw new Error('Late exit payment details do not match.');
    }

    return prisma.$transaction(async tx => {
        const current = await tx.payment.findUnique({
            where: { id: payment.id },
            include: { booking: true }
        });

        if (!current || current.purpose !== 'LATE_EXIT') {
            throw new Error('Late exit payment record not found.');
        }

        if (current.status === 'CAPTURED') {
            if (current.providerPaymentId !== razorpayPayment.id) {
                throw new Error('Payment ID mismatch.');
            }

            return current.booking;
        }

        if (
            current.status !== 'CREATED' ||
            current.booking.status !== 'CONFIRMED' ||
            current.booking.vehicleExitedAt ||
            Number(current.booking.lateExitFee) !== Number(current.amount) ||
            !current.booking.lateExitRequestedAt
        ) {
            throw new Error('Late exit payment request is no longer valid.');
        }

        await tx.payment.update({
            where: { id: current.id },
            data: {
                providerPaymentId: razorpayPayment.id,
                signature,
                status: 'CAPTURED'
            }
        });

        return tx.booking.update({
            where: { id: current.bookingId },
            data: { lateExitPaidAt: new Date() }
        });
    });
}

// Provider confirms actual vehicle exit after payment.
export async function confirmVehicleExit(req, res, next) {
    try {
        const booking = await findProviderBooking(req.params.id, req.user.id);

        if (!booking) {
            return res.status(404).json({
                message: 'Booking not found in your parking.'
            });
        }

        if (
            booking.status !== 'CONFIRMED' ||
            booking.startTime > new Date() ||
            booking.vehicleExitedAt
        ) {
            return res.status(400).json({
                message: 'This booking cannot be completed.'
            });
        }

        if (Number(booking.lateExitFee) > 0 && !booking.lateExitPaidAt) {
            return res.status(402).json({
                message: 'Driver must complete late exit payment before vehicle release.',
                lateExitFee: Number(booking.lateExitFee)
            });
        }

        const now = new Date();

        const result = await prisma.booking.updateMany({
            where: {
                id: booking.id,
                status: 'CONFIRMED',
                vehicleExitedAt: null
            },
            data: {
                status: 'COMPLETED',
                vehicleExitedAt: now
            }
        });

        if (!result.count) {
            return res.status(409).json({
                message: 'Vehicle exit has already been confirmed.'
            });
        }

        return res.json({
            message: 'Vehicle exit confirmed. Booking completed.',
            vehicleExitedAt: now
        });
    } catch (error) {
        next(error);
    }
}
