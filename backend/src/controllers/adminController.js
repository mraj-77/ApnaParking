import { prisma } from '../config/db.js';
import { sendProviderApprovalEmail } from '../utils/email.js';
import { refundCapturedPayment } from '../utils/razorpayRefund.js';
import { randomUUID } from 'node:crypto';

export async function overview(req, res, next) {
    try {
        const [
            users,
            parkings,
            slots,
            bookings,
            payments,
            reports,
            allSlots
        ] = await Promise.all([
            prisma.user.count(),
            prisma.parking.count(),
            prisma.parkingSlot.count(),
            prisma.booking.count(),
            prisma.payment.findMany({
                where: { status: 'CAPTURED' }
            }),
            prisma.parkingReport.findMany({
                include: {
                    parking: true,
                    user: {
                        select: { name: true, email: true }
                    }
                },
                orderBy: { createdAt: 'desc' }
            }),
            prisma.parkingSlot.findMany({
                include: {
                    bookings: {
                        where: {
                            status: 'CONFIRMED',
                            endTime: { gt: new Date() }
                        },
                        select: { id: true }
                    }
                }
            })
        ]);

        const confirmed = await prisma.booking.count({
            where: { status: 'CONFIRMED' }
        });

        res.json({
            stats: {
                users,
                parkings,
                slots,
                bookings,
                confirmed,
                revenue: payments.reduce(
                    (sum, payment) => sum + Number(payment.amount),
                    0
                ),
                available: allSlots.filter(
                    slot => slot.status === 'AVAILABLE' && !slot.bookings.length
                ).length,
                occupied: allSlots.filter(
                    slot => slot.bookings.length > 0
                ).length,
                utilization: allSlots.length
                    ? Math.round(
                        allSlots.filter(slot => slot.bookings.length > 0).length /
                        allSlots.length * 100
                    )
                    : 0
            },
            reports
        });
    } catch (error) {
        next(error);
    }
}

// Get all parking records
export async function manageParkings(req, res, next) {
    try {
        if (req.method === 'GET') {
            const parkings = await prisma.parking.findMany({
                include: {
                    slots: true,
                    provider: {
                        include: {
                            user: {
                                select: { name: true, email: true }
                            }
                        }
                    }
                },
                orderBy: { createdAt: 'desc' }
            });

            return res.json({ parkings });
        }

        const { id } = req.params;

        if (req.method === 'PATCH') {
            const { status, verified, hourlyRate } = req.body;

            if (
                status !== undefined &&
                !['PENDING', 'APPROVED', 'REJECTED'].includes(status)
            ) {
                return res.status(400).json({
                    message: 'Invalid parking status.'
                });
            }

            const parking = await prisma.parking.update({
                where: { id },
                data: {
                    ...(status !== undefined ? { status } : {}),
                    ...(verified !== undefined ? { verified } : {}),
                    ...(hourlyRate !== undefined
                        ? { hourlyRate: Number(hourlyRate) }
                        : {})
                }
            });

            return res.json({
                message: 'Parking updated successfully.',
                parking
            });
        }

        if (req.method === 'DELETE') {
            await prisma.parking.delete({ where: { id } });

            return res.json({
                message: 'Parking deleted.'
            });
        }
    } catch (error) {
        next(error);
    }
}

// Get all providers and manage provider approval
export async function manageProviders(req, res, next) {
    try {
        if (req.method === 'GET') {
            const providers = await prisma.provider.findMany({
                include: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                            phone: true,
                            createdAt: true
                        }
                    },
                    parkings: {
                        select: {
                            id: true,
                            name: true,
                            parkingCode: true,
                            status: true
                        }
                    }
                },
                orderBy: { createdAt: 'desc' }
            });

            return res.json({ providers });
        }

        if (req.method === 'PATCH') {
            const { approved } = req.body;

            if (typeof approved !== 'boolean') {
                return res.status(400).json({
                    message: 'Approved must be true or false.'
                });
            }

            // Find existing provider
            const existingProvider = await prisma.provider.findUnique({
                where: { id: req.params.id },
                include: {
                    user: {
                        select: {
                            name: true,
                            email: true
                        }
                    }
                }
            });

            if (!existingProvider) {
                return res.status(404).json({
                    message: 'Provider not found.'
                });
            }

            // Update provider approval
            const provider = await prisma.provider.update({
                where: { id: req.params.id },
                data: { approved },
                include: {
                    user: {
                        select: {
                            name: true,
                            email: true
                        }
                    }
                }
            });

            // Send approval email only on first approval
            let emailSent = false;

            if (approved && !existingProvider.approved) {
                try {
                    await sendProviderApprovalEmail(provider);
                    emailSent = true;

                    console.log(
                        `Provider approval email sent to ${provider.user.email} `
                    );
                } catch (emailError) {
                    console.error(
                        'Provider approval email failed:',
                        emailError.message
                    );
                }
            }

            return res.json({
                message: approved
                    ? 'Provider approved successfully.'
                    : 'Provider approval revoked.',
                emailSent,
                provider
            });
        }
    } catch (error) {
        next(error);
    }
}

// Update reports
export async function updateReport(req, res, next) {
    try {
        const report = await prisma.parkingReport.update({
            where: { id: req.params.id },
            data: { status: req.body.status }
        });

        res.json({ report });
    } catch (error) {
        next(error);
    }
}

// Resend provider approval email without changing approval status
export async function resendProviderApprovalEmail(req, res, next) {
    try {
        const provider = await prisma.provider.findUnique({
            where: { id: req.params.id },
            include: {
                user: {
                    select: {
                        name: true,
                        email: true
                    }
                }
            }
        });

        if (!provider) {
            return res.status(404).json({
                message: 'Provider not found.'
            });
        }

        if (!provider.approved) {
            return res.status(400).json({
                message: 'Provider is not approved yet.'
            });
        }

        await sendProviderApprovalEmail(provider);

        console.log(
            `Provider approval email resent to ${provider.user.email}`
        );

        return res.json({
            message: 'Approval email sent successfully.',
            emailSent: true
        });

    } catch (error) {
        console.error('Resend approval email failed:', error.message);

        return res.status(500).json({
            message: 'Could not send approval email.'
        });
    }
}

// Get all registered users for admin
export async function manageUsers(req, res, next) {
    try {
        const users = await prisma.user.findMany({
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                role: true,
                createdAt: true,
                bookings: {
                    select: {
                        id: true,
                        amount: true,
                        payments: {
                            select: {
                                amount: true,
                                status: true
                            }
                        }
                    }
                }
            },
            orderBy: { createdAt: 'desc' }
        });

        const formattedUsers = users.map(user => {
            const capturedPayments = user.bookings.flatMap(booking =>
                booking.payments.filter(payment => payment.status === 'CAPTURED')
            );

            return {
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role,
                createdAt: user.createdAt,
                totalBookings: user.bookings.length,
                capturedAmount: capturedPayments.reduce(
                    (sum, payment) => sum + Number(payment.amount),
                    0
                )
            };
        });

        return res.json({ users: formattedUsers });
    } catch (error) {
        next(error);
    }
}

// Get complete details of one registered user
export async function manageUserDetails(req, res, next) {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.params.id },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                role: true,
                emailVerified: true,
                profilePhoto: true,
                address: true,
                city: true,
                state: true,
                pincode: true,
                vehicleType: true,
                vehicleNumber: true,
                updatedAt: true,
                createdAt: true,
                provider: {
                    include: {
                        parkings: {
                            include: {
                                slots: true
                            }
                        }
                    }
                },
                reports: {
                    include: {
                        parking: true
                    },
                    orderBy: { createdAt: 'desc' }
                },
                bookings: {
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
                    orderBy: { createdAt: 'desc' }
                }
            }
        });

        if (!user) {
            return res.status(404).json({
                message: 'User not found.'
            });
        }

        const capturedPayments = user.bookings.flatMap(booking =>
            booking.payments.filter(payment => payment.status === 'CAPTURED')
        );

        return res.json({
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role,
                emailVerified: user.emailVerified,
                profilePhoto: user.profilePhoto,
                address: user.address,
                city: user.city,
                state: user.state,
                pincode: user.pincode,
                vehicleType: user.vehicleType,
                vehicleNumber: user.vehicleNumber,
                createdAt: user.createdAt,
                updatedAt: user.updatedAt,
                provider: user.provider,
                reports: user.reports,
                totalBookings: user.bookings.length,
                capturedAmount: capturedPayments.reduce(
                    (sum, payment) => sum + Number(payment.amount),
                    0
                ),
                bookings: user.bookings
            }
        });
    } catch (error) {
        next(error);
    }
}

// Get all bookings and payment details for admin order management
export async function manageOrders(req, res, next) {
    try {
        const bookings = await prisma.booking.findMany({
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        phone: true
                    }
                },
                slot: {
                    include: {
                        parking: true
                    }
                },
                payments: true
            },
            orderBy: { createdAt: 'desc' }
        });

        const orders = bookings.map(booking => ({
            ...booking,
            amount: Number(booking.amount),
            payments: booking.payments.map(payment => ({
                ...payment,
                amount: Number(payment.amount)
            }))
        }));

        return res.json({ orders });
    } catch (error) {
        next(error);
    }
}

// Delete a user safely from admin dashboard
export async function deleteUser(req, res, next) {
    try {
        const { id } = req.params;

        if (id === req.user.id) {
            return res.status(400).json({
                message: 'You cannot delete your own account.'
            });
        }

        const user = await prisma.user.findUnique({
            where: { id },
            include: {
                bookings: {
                    select: { id: true }
                },
                reports: {
                    select: { id: true }
                },
                provider: {
                    include: {
                        parkings: {
                            select: { id: true }
                        }
                    }
                }
            }
        });

        if (!user) {
            return res.status(404).json({
                message: 'User not found.'
            });
        }

        if (user.role === 'ADMIN') {
            return res.status(403).json({
                message: 'Admin accounts cannot be deleted.'
            });
        }

        if (user.bookings.length > 0) {
            return res.status(409).json({
                message: 'This user has booking history. Deletion is not allowed.'
            });
        }

        if (user.reports.length > 0) {
            return res.status(409).json({
                message: 'This user has submitted reports. Deletion is not allowed.'
            });
        }

        if (user.provider?.parkings.length > 0) {
            return res.status(409).json({
                message: 'This provider has parking listings. Remove or reassign those listings first.'
            });
        }

        await prisma.user.delete({
            where: { id }
        });

        return res.json({
            message: 'User deleted successfully.'
        });

    } catch (error) {
        next(error);
    }
}

// Get all refund requests for Admin
export async function manageRefunds(req, res, next) {
    try {
        const refunds = await prisma.refund.findMany({
            include: {
                attempts: {
                    orderBy: { createdAt: 'desc' }
                },
                payment: {
                    include: {
                        booking: {
                            include: {
                                user: true,
                                slot: {
                                    include: {
                                        parking: true
                                    }
                                }
                            }
                        }
                    }
                }
            },
            orderBy: { createdAt: 'desc' }
        });

        return res.json({ refunds });

    } catch (error) {
        next(error);
    }
}

// Admin manually processes or retries a refund
export async function processRefund(req, res, next) {
    let attempt;
    let razorpayAccepted = false;

    try {
        const refundId = req.params.id;

        // Lock refund row to prevent simultaneous processing
        const claim = await prisma.$transaction(async tx => {
            await tx.$queryRaw`
                SELECT "id"
                FROM "Refund"
                WHERE "id" = ${refundId}
                FOR UPDATE
            `;

            const refund = await tx.refund.findUnique({
                where: { id: refundId },
                include: {
                    attempts: {
                        orderBy: { createdAt: 'desc' },
                        take: 1
                    },
                    payment: {
                        include: { booking: true }
                    }
                }
            });

            if (!refund) {
                return { error: 'NOT_FOUND' };
            }

            if (refund.status === 'PROCESSED') {
                return { error: 'ALREADY_PROCESSED' };
            }

            const latestAttempt = refund.attempts[0];

            if (latestAttempt && latestAttempt.status !== 'FAILED') {
                return { error: 'ATTEMPT_NOT_FINAL' };
            }

            const payment = refund.payment;

            if (!payment.providerPaymentId) {
                return { error: 'PAYMENT_ID_MISSING' };
            }

            if (!['CAPTURED', 'REFUND_PENDING'].includes(payment.status)) {
                return { error: 'PAYMENT_NOT_ELIGIBLE' };
            }

            const newAttempt = await tx.refundAttempt.create({
                data: {
                    refundId: refund.id,
                    amount: refund.amount,
                    idempotencyKey: `apnaparking-${randomUUID()}`,
                    status: 'PENDING'
                }
            });

            await tx.refund.update({
                where: { id: refund.id },
                data: {
                    status: 'PENDING',
                    failureReason: null
                }
            });

            await tx.payment.update({
                where: { id: payment.id },
                data: { status: 'REFUND_PENDING' }
            });

            return {
                refund,
                attempt: newAttempt
            };
        });

        if (claim.error) {
            const errors = {
                NOT_FOUND: [404, 'Refund request not found.'],
                ALREADY_PROCESSED: [409, 'This refund has already been processed.'],
                ATTEMPT_NOT_FINAL: [409, 'A previous refund attempt is still pending or awaiting reconciliation.'],
                PAYMENT_ID_MISSING: [400, 'Razorpay payment ID is missing.'],
                PAYMENT_NOT_ELIGIBLE: [400, 'Payment is not eligible for refund.']
            };

            const [status, message] = errors[claim.error];

            return res.status(status).json({ message });
        }

        const refundRecord = claim.refund;
        attempt = claim.attempt;
        const payment = refundRecord.payment;

        // Send refund request to Razorpay
        const razorpayRefund = await refundCapturedPayment({
            paymentId: payment.providerPaymentId,
            amount: Math.round(Number(attempt.amount) * 100),
            bookingCode: payment.booking.bookingCode,
            idempotencyKey: attempt.idempotencyKey,
            reason: refundRecord.reason
        });

        razorpayAccepted = true;

        // Verify Razorpay response
        if (
            !razorpayRefund.id ||
            razorpayRefund.payment_id !== payment.providerPaymentId ||
            Number(razorpayRefund.amount) !==
            Math.round(Number(attempt.amount) * 100)
        ) {
            const error = new Error(
                'Razorpay response could not be matched. Reconciliation is required.'
            );
            error.uncertain = true;
            throw error;
        }

        if (!['processed', 'pending', 'failed'].includes(razorpayRefund.status)) {
            const error = new Error(
                'Unknown Razorpay refund status. Reconciliation is required.'
            );
            error.uncertain = true;
            throw error;
        }

        const statusMap = {
            processed: 'PROCESSED',
            pending: 'PENDING',
            failed: 'FAILED'
        };

        const finalStatus = statusMap[razorpayRefund.status];

        const updatedRefund = await prisma.$transaction(async tx => {
            await tx.$queryRaw`
                SELECT "id"
                FROM "Refund"
                WHERE "id" = ${refundRecord.id}
                FOR UPDATE
            `;

            const currentAttempt = await tx.refundAttempt.findUnique({
                where: { id: attempt.id }
            });

            // Do not overwrite a status already confirmed by webhook
            if (currentAttempt.status !== 'PENDING') {
                return tx.refund.findUnique({
                    where: { id: refundRecord.id },
                    include: { attempts: true }
                });
            }

            await tx.refundAttempt.update({
                where: { id: attempt.id },
                data: {
                    providerRefundId: razorpayRefund.id,
                    status: finalStatus,
                    failureReason: finalStatus === 'FAILED'
                        ? 'Razorpay reported refund failure.'
                        : null
                }
            });

            await tx.refund.update({
                where: { id: refundRecord.id },
                data: {
                    status: finalStatus,
                    failureReason: finalStatus === 'FAILED'
                        ? 'Razorpay reported refund failure.'
                        : null
                }
            });

            await tx.payment.update({
                where: { id: payment.id },
                data: {
                    status: finalStatus === 'PROCESSED'
                        ? 'REFUNDED'
                        : finalStatus === 'FAILED'
                            ? 'CAPTURED'
                            : 'REFUND_PENDING'
                }
            });

            return tx.refund.findUnique({
                where: { id: refundRecord.id },
                include: { attempts: true }
            });
        });

        return res.json({
            message: finalStatus === 'PROCESSED'
                ? 'Refund processed successfully.'
                : finalStatus === 'FAILED'
                    ? 'Razorpay reported refund failure. Admin can retry after review.'
                    : 'Refund request accepted by Razorpay and is pending.',
            refund: updatedRefund
        });

    } catch (error) {
        console.error('Admin refund processing failed:', error.message);

        if (attempt) {
            if (error.uncertain || razorpayAccepted) {
                // Keep PENDING: never retry an uncertain request with a new key
                return res.status(202).json({
                    message: 'Razorpay response is uncertain. Refund remains pending and requires reconciliation.'
                });
            }

            // Only definitive failures can be marked FAILED
            await prisma.$transaction(async tx => {
                await tx.$queryRaw`
                    SELECT "id"
                    FROM "Refund"
                    WHERE "id" = ${attempt.refundId}
                    FOR UPDATE
                `;

                const currentAttempt = await tx.refundAttempt.findUnique({
                    where: { id: attempt.id }
                });

                if (currentAttempt?.status === 'PENDING') {
                    await tx.refundAttempt.update({
                        where: { id: attempt.id },
                        data: {
                            status: 'FAILED',
                            failureReason: error.message
                        }
                    });

                    const latest = await tx.refundAttempt.findFirst({
                        where: { refundId: attempt.refundId },
                        orderBy: { createdAt: 'desc' }
                    });

                    if (latest?.id === attempt.id) {
                        await tx.refund.update({
                            where: { id: attempt.refundId },
                            data: {
                                status: 'FAILED',
                                failureReason: error.message
                            }
                        });

                        await tx.payment.update({
                            where: {
                                id: (
                                    await tx.refund.findUnique({
                                        where: { id: attempt.refundId },
                                        select: { paymentId: true }
                                    })
                                ).paymentId
                            },
                            data: { status: 'CAPTURED' }
                        });
                    }
                }
            }).catch(updateError => {
                console.error('Refund failure update error:', updateError.message);
            });
        }

        return res.status(502).json({
            message: error.message || 'Unable to process refund.'
        });
    }
}