import { prisma } from '../config/db.js';
import { randomBytes } from 'crypto';

export async function listParkings(req, res, next) {
    try {
        const { area, vehicleType, maxPrice, available, search } = req.query;

        const parkings = await prisma.parking.findMany({
            where: {
                status: 'APPROVED',
                ...(area ? { area: { contains: area, mode: 'insensitive' } } : {}),
                ...(search
                    ? {
                        OR: [
                            { name: { contains: search, mode: 'insensitive' } },
                            { address: { contains: search, mode: 'insensitive' } },
                            { area: { contains: search, mode: 'insensitive' } }
                        ]
                    }
                    : {})
            },
            include: {
                slots: {
                    select: {
                        id: true,
                        slotCode: true,
                        vehicleType: true,
                        status: true,
                        bookings: {
                            where: {
                                OR: [
                                    { status: 'CONFIRMED' },
                                    {
                                        status: 'PENDING_PAYMENT',
                                        expiresAt: { gt: new Date() }
                                    }
                                ],
                                startTime: { lte: new Date() },
                                endTime: { gt: new Date() }
                            },
                            select: {
                                startTime: true,
                                endTime: true
                            }
                        }
                    }
                }
            },
            orderBy: [{ verified: 'desc' }, { createdAt: 'desc' }]
        });

        const result = parkings
            .map((p) => {
                const slots = p.slots.filter(
                    (s) =>
                        (!vehicleType || s.vehicleType === vehicleType) &&
                        s.status === 'AVAILABLE'
                );

                const free = slots.filter((s) => s.bookings.length === 0).length;

                return {
                    ...p,
                    hourlyRate: Number(p.hourlyRate),
                    availableSlots: free,
                    totalSlots: p.slots.length,
                    slots: undefined
                };
            })
            .filter(
                (p) =>
                    (!maxPrice || p.hourlyRate <= Number(maxPrice)) &&
                    (!available || p.availableSlots > 0)
            );

        res.json({ parkings: result });
    } catch (error) {
        next(error);
    }
}

export async function getParking(req, res, next) {
    try {
        const parking = await prisma.parking.findUnique({
            where: { parkingCode: req.params.code },
            include: { slots: true }
        });

        if (!parking || parking.status !== 'APPROVED') {
            return res.status(404).json({
                message: 'Parking location not found.'
            });
        }

        const now = new Date();
        const requestedStart = req.query.startTime
            ? new Date(req.query.startTime)
            : now;
        const requestedEnd = req.query.endTime
            ? new Date(req.query.endTime)
            : new Date(now.getTime() + 1);

        if (
            Number.isNaN(requestedStart.getTime()) ||
            Number.isNaN(requestedEnd.getTime()) ||
            requestedEnd <= requestedStart
        ) {
            return res.status(400).json({
                message: 'Invalid availability time range.'
            });
        }

        const slots = await Promise.all(
            parking.slots.map(async (slot) => {
                const booking = await prisma.booking.findFirst({
                    where: {
                        slotId: slot.id,
                        OR: [
                            { status: 'CONFIRMED' },
                            {
                                status: 'PENDING_PAYMENT',
                                expiresAt: { gt: now }
                            }
                        ],
                        startTime: { lt: requestedEnd },
                        endTime: { gt: requestedStart }
                    }
                });

                return {
                    ...slot,
                    available: slot.status === 'AVAILABLE' && !booking
                };
            })
        );

        res.json({
            parking: {
                ...parking,
                hourlyRate: Number(parking.hourlyRate),
                slots
            }
        });
    } catch (error) {
        next(error);
    }
}

export async function providerParkings(req, res, next) {
    try {
        const provider = await prisma.provider.findUnique({
            where: {
                userId: req.user.id
            },
            include: {
                parkings: {
                    include: {
                        slots: {
                            include: {
                                bookings: {
                                    include: {
                                        user: {
                                            select: {
                                                id: true,
                                                name: true,
                                                phone: true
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
                                }
                            }
                        }
                    },
                    orderBy: {
                        createdAt: 'desc'
                    }
                }
            }
        });

        if (!provider) {
            return res.status(404).json({
                message: 'Provider profile not found.'
            });
        }

        let totalBookings = 0;
        let confirmedBookings = 0;
        let pendingBookings = 0;
        let completedBookings = 0;
        let cancelledBookings = 0;

        let grossCaptured = 0;
        let refundedAmount = 0;
        let pendingRefundAmount = 0;

        const parkings = provider.parkings.map(parking => {
            let parkingBookings = 0;

            const slots = parking.slots.map(slot => {
                const bookings = slot.bookings.map(booking => {
                    parkingBookings++;
                    totalBookings++;

                    if (booking.status === 'CONFIRMED') {
                        confirmedBookings++;
                    }

                    if (booking.status === 'PENDING_PAYMENT') {
                        pendingBookings++;
                    }

                    if (booking.status === 'COMPLETED') {
                        completedBookings++;
                    }

                    if (booking.status === 'CANCELLED') {
                        cancelledBookings++;
                    }

                    const payments = booking.payments.map(payment => {
                        const amount = Number(payment.amount);

                        if (
                            ['CAPTURED', 'REFUND_PENDING', 'REFUNDED']
                                .includes(payment.status)
                        ) {
                            grossCaptured += amount;
                        }

                        payment.refunds.forEach(refund => {
                            const refundAmount = Number(refund.amount);

                            if (refund.status === 'PROCESSED') {
                                refundedAmount += refundAmount;
                            }

                            if (refund.status === 'PENDING') {
                                pendingRefundAmount += refundAmount;
                            }
                        });

                        return {
                            id: payment.id,
                            amount,
                            status: payment.status,
                            currency: payment.currency,
                            refunds: payment.refunds.map(refund => ({
                                id: refund.id,
                                amount: Number(refund.amount),
                                status: refund.status,
                                reason: refund.reason
                            }))
                        };
                    });

                    return {
                        id: booking.id,
                        bookingCode: booking.bookingCode,
                        startTime: booking.startTime,
                        endTime: booking.endTime,
                        amount: Number(booking.amount),
                        lateExitFee: Number(booking.lateExitFee || 0),
                        lateExitRequestedAt: booking.lateExitRequestedAt,
                        lateExitPaidAt: booking.lateExitPaidAt,
                        vehicleExitedAt: booking.vehicleExitedAt,
                        status: booking.status,
                        vehicleType: booking.vehicleType,
                        vehicleNumber: booking.vehicleNumber,
                        createdAt: booking.createdAt,
                        customer: booking.user,
                        payments
                    };
                });

                return {
                    id: slot.id,
                    slotCode: slot.slotCode,
                    label: slot.label,
                    vehicleType: slot.vehicleType,
                    status: slot.status,
                    bookings
                };
            });

            const totalSlots = slots.length;

            const availableSlots = slots.filter(
                slot => slot.status === 'AVAILABLE'
            ).length;

            return {
                id: parking.id,
                parkingCode: parking.parkingCode,
                name: parking.name,
                address: parking.address,
                area: parking.area,
                hourlyRate: Number(parking.hourlyRate),
                capacity: parking.capacity,
                vehicleTypes: parking.vehicleTypes,
                description: parking.description,
                status: parking.status,
                verified: parking.verified,
                createdAt: parking.createdAt,
                totalSlots,
                availableSlots,
                totalBookings: parkingBookings,
                slots
            };
        });

        res.json({
            provider: {
                id: provider.id,
                businessName: provider.businessName,
                approved: provider.approved
            },

            summary: {
                totalParkings: parkings.length,
                totalBookings,
                confirmedBookings,
                pendingBookings,
                completedBookings,
                cancelledBookings,

                totalSlots: parkings.reduce(
                    (sum, parking) => sum + parking.totalSlots, 0
                ),

                availableSlots: parkings.reduce(
                    (sum, parking) => sum + parking.availableSlots, 0
                ),

                earnings: {
                    grossCaptured,
                    refundedAmount,
                    pendingRefundAmount,
                    netEarnings: grossCaptured - refundedAmount
                }
            },

            parkings
        });

    } catch (error) {
        next(error);
    }
}

export async function providerCreate(req, res, next) {
    try {
        const provider = await prisma.provider.findUnique({
            where: { userId: req.user.id }
        });

        if (!provider) {
            return res.status(403).json({
                message: 'Provider profile required.'
            });
        }

        if (!provider.approved) {
            return res.status(403).json({
                message: 'Your provider account is awaiting admin approval.'
            });
        }

        const {
            name,
            address,
            area,
            latitude,
            longitude,
            hourlyRate,
            capacity,
            vehicleTypes,
            description
        } = req.body;

        if (
            !name ||
            !address ||
            !area ||
            latitude === undefined ||
            longitude === undefined ||
            hourlyRate === undefined ||
            capacity === undefined
        ) {
            return res.status(400).json({
                message: 'Please provide all required parking details.'
            });
        }

        const lat = Number(latitude);
        const lng = Number(longitude);
        const rate = Number(hourlyRate);
        const slotsCount = Number(capacity);

        if (
            !Number.isFinite(lat) ||
            !Number.isFinite(lng) ||
            lat < -90 ||
            lat > 90 ||
            lng < -180 ||
            lng > 180
        ) {
            return res.status(400).json({
                message: 'Please provide valid latitude and longitude.'
            });
        }

        if (!Number.isFinite(rate) || rate <= 0) {
            return res.status(400).json({
                message: 'Hourly price must be greater than zero.'
            });
        }

        if (
            !Number.isInteger(slotsCount) ||
            slotsCount < 1 ||
            slotsCount > 100
        ) {
            return res.status(400).json({
                message: 'Number of slots must be between 1 and 100.'
            });
        }

        const types =
            Array.isArray(vehicleTypes) && vehicleTypes.length
                ? vehicleTypes
                : ['TWO_WHEELER'];

        // Automatically generate a unique parking code
        const parkingCode =
            `PKG-NGP-${Date.now().toString(36).toUpperCase()}-${randomBytes(3).toString('hex').toUpperCase()}`;

        const parking = await prisma.parking.create({
            data: {
                parkingCode,
                name: String(name).trim(),
                address: String(address).trim(),
                area: String(area).trim(),
                latitude: lat,
                longitude: lng,
                hourlyRate: rate,
                capacity: slotsCount,
                vehicleTypes: types,
                description: description || '',
                providerId: provider.id,
                status: 'PENDING',
                verified: false
            }
        });

        for (let i = 1; i <= parking.capacity; i++) {
            const label = `S${String(i).padStart(3, '0')}`;

            await prisma.parkingSlot.create({
                data: {
                    parkingId: parking.id,
                    label,
                    slotCode: `${parking.parkingCode}-${label}`,
                    vehicleType: types[0]
                }
            });
        }

        res.status(201).json({
            parking,
            message: 'Parking location submitted for admin approval.'
        });

    } catch (error) {
        next(error);
    }
}

export async function providerUpdate(req, res, next) {
    try {
        const provider = await prisma.provider.findUnique({
            where: { userId: req.user.id },
            select: { id: true }
        });

        if (!provider) {
            return res.status(404).json({ message: 'Provider not found.' });
        }

        const { id } = req.params;

        const parking = await prisma.parking.findFirst({
            where: {
                id,
                providerId: provider.id
            }
        });

        if (!parking) {
            return res.status(404).json({
                message: 'Parking not found or access denied.'
            });
        }

        const {
            name,
            address,
            area,
            city,
            latitude,
            longitude,
            hourlyRate,
            vehicleTypes,
            description
        } = req.body;

        const data = {};

        if (name !== undefined) {
            if (typeof name !== 'string' || !name.trim()) {
                return res.status(400).json({ message: 'Invalid parking name.' });
            }
            data.name = name.trim();
        }

        for (const field of ['address', 'area', 'city']) {
            if (req.body[field] !== undefined) {
                if (typeof req.body[field] !== 'string' || !req.body[field].trim()) {
                    return res.status(400).json({ message: `Invalid ${field}.` });
                }
                data[field] = req.body[field].trim();
            }
        }

        if (latitude !== undefined || longitude !== undefined) {
            const lat = Number(latitude ?? parking.latitude);
            const lng = Number(longitude ?? parking.longitude);

            if (
                !Number.isFinite(lat) ||
                !Number.isFinite(lng) ||
                lat < -90 || lat > 90 ||
                lng < -180 || lng > 180
            ) {
                return res.status(400).json({ message: 'Invalid location coordinates.' });
            }

            data.latitude = lat;
            data.longitude = lng;
        }

        if (hourlyRate !== undefined) {
            const rate = Number(hourlyRate);

            if (!Number.isFinite(rate) || rate <= 0) {
                return res.status(400).json({ message: 'Invalid hourly rate.' });
            }

            data.hourlyRate = rate;
        }

        if (vehicleTypes !== undefined) {
            if (
                !Array.isArray(vehicleTypes) ||
                vehicleTypes.length === 0 ||
                vehicleTypes.some(type => typeof type !== 'string' || !type.trim())
            ) {
                return res.status(400).json({ message: 'Invalid vehicle types.' });
            }

            data.vehicleTypes = vehicleTypes;
        }

        if (description !== undefined) {
            if (typeof description !== 'string') {
                return res.status(400).json({ message: 'Invalid description.' });
            }
            data.description = description;
        }

        if (Object.keys(data).length === 0) {
            return res.status(400).json({ message: 'No changes provided.' });
        }

        const updatedParking = await prisma.parking.update({
            where: { id },
            data
        });

        return res.json({
            message: 'Parking details updated successfully.',
            parking: updatedParking
        });
    } catch (error) {
        if (error.code === 'P2002') {
            return res.status(409).json({
                message: 'This parking name is already in use.'
            });
        }
        next(error);
    }
}