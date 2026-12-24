import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { createHash } from 'crypto';

import { prisma } from '../config/db.js';

const profileSchema = z.object({
    name: z.string().trim().min(2).max(100).optional(),
    phone: z.string().trim().max(20).nullable().optional(),
    address: z.string().trim().max(300).nullable().optional(),
    city: z.string().trim().max(100).nullable().optional(),
    state: z.string().trim().max(100).nullable().optional(),
    pincode: z.string().trim().max(10).nullable().optional(),

    vehicleType: z.string().trim().max(50).nullable().optional(),
    vehicleNumber: z.string().trim().max(30).nullable().optional(),

    businessName: z.string().trim().min(2).max(150).optional(),
    businessAddress: z.string().trim().max(300).nullable().optional(),
    businessCity: z.string().trim().max(100).nullable().optional(),
    businessState: z.string().trim().max(100).nullable().optional(),
    businessPincode: z.string().trim().max(10).nullable().optional(),
    businessDescription: z.string().trim().max(1000).nullable().optional()
});

function profileData(user) {
    return {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        profilePhoto: user.profilePhoto,
        address: user.address,
        city: user.city,
        state: user.state,
        pincode: user.pincode,
        vehicleType: user.vehicleType,
        vehicleNumber: user.vehicleNumber,
        role: user.role,
        emailVerified: user.emailVerified,
        createdAt: user.createdAt,

        provider: user.provider
            ? {
                id: user.provider.id,
                businessName: user.provider.businessName,
                businessAddress: user.provider.businessAddress,
                businessCity: user.provider.businessCity,
                businessState: user.provider.businessState,
                businessPincode: user.provider.businessPincode,
                businessDescription: user.provider.businessDescription,
                approved: user.provider.approved,
                createdAt: user.provider.createdAt
            }
            : null
    };
}

const profileInclude = {
    provider: true
};

// GET PROFILE
export async function getProfile(req, res, next) {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.user.id },
            include: profileInclude
        });

        if (!user) {
            return res.status(404).json({
                message: 'Account not found.'
            });
        }

        return res.json({
            user: profileData(user)
        });
    } catch (error) {
        next(error);
    }
}

// UPDATE PROFILE
export async function updateProfile(req, res, next) {
    try {
        const result = profileSchema.safeParse(req.body);

        if (!result.success) {
            return res.status(400).json({
                message: result.error.issues[0]?.message || 'Invalid profile details.'
            });
        }

        const data = result.data;
        const userData = {};
        const providerData = {};

        const userFields = [
            'name',
            'phone',
            'address',
            'city',
            'state',
            'pincode'
        ];

        const driverFields = [
            'vehicleType',
            'vehicleNumber'
        ];

        const providerFields = [
            'businessName',
            'businessAddress',
            'businessCity',
            'businessState',
            'businessPincode',
            'businessDescription'
        ];

        for (const field of userFields) {
            if (data[field] !== undefined) {
                userData[field] = data[field];
            }
        }

        if (req.user.role === 'DRIVER') {
            for (const field of driverFields) {
                if (data[field] !== undefined) {
                    userData[field] = data[field];
                }
            }
        }

        if (req.user.role === 'PROVIDER') {
            for (const field of providerFields) {
                if (data[field] !== undefined) {
                    providerData[field] = data[field];
                }
            }
        }

        await prisma.$transaction(async tx => {
            if (Object.keys(userData).length) {
                await tx.user.update({
                    where: { id: req.user.id },
                    data: userData
                });
            }

            if (Object.keys(providerData).length) {
                await tx.provider.update({
                    where: { userId: req.user.id },
                    data: providerData
                });
            }
        });

        const updatedUser = await prisma.user.findUnique({
            where: { id: req.user.id },
            include: profileInclude
        });

        return res.json({
            message: 'Profile updated successfully.',
            user: profileData(updatedUser)
        });
    } catch (error) {
        next(error);
    }
}

// CHANGE PASSWORD
export async function changeProfilePassword(req, res, next) {
    try {
        const schema = z.object({
            currentPassword: z.string().min(1),
            newPassword: z.string().min(8).max(100)
        });

        const result = schema.safeParse(req.body);

        if (!result.success) {
            return res.status(400).json({
                message: result.error.issues[0]?.message || 'Invalid password.'
            });
        }

        const user = await prisma.user.findUnique({
            where: { id: req.user.id }
        });

        if (!user) {
            return res.status(404).json({
                message: 'Account not found.'
            });
        }

        const valid = await bcrypt.compare(
            result.data.currentPassword,
            user.passwordHash
        );

        if (!valid) {
            return res.status(400).json({
                message: 'Current password is incorrect.'
            });
        }

        const passwordHash = await bcrypt.hash(
            result.data.newPassword,
            12
        );

        await prisma.user.update({
            where: { id: req.user.id },
            data: { passwordHash }
        });

        return res.json({
            message: 'Password changed successfully.'
        });
    } catch (error) {
        next(error);
    }
}

function cloudinaryConfig() {
    const cloud = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const secret = process.env.CLOUDINARY_API_SECRET;

    if (!cloud || !apiKey || !secret) {
        return null;
    }

    return { cloud, apiKey, secret };
}

// GENERATE PROFILE PHOTO UPLOAD SIGNATURE
export async function profilePhotoSignature(req, res, next) {
    try {
        const config = cloudinaryConfig();

        if (!config) {
            return res.status(503).json({
                message: 'Photo upload is not configured.'
            });
        }

        const timestamp = Math.floor(Date.now() / 1000);

        const params = {
            public_id: `apnaparking/profiles/${req.user.id}`,
            timestamp
        };

        const signatureBase = Object.keys(params)
            .sort()
            .map(key => `${key}=${params[key]}`)
            .join('&');

        const signature = createHash('sha1')
            .update(`${signatureBase}${config.secret}`)
            .digest('hex');

        return res.json({
            url: `https://api.cloudinary.com/v1_1/${config.cloud}/image/upload`,
            fields: {
                ...params,
                api_key: config.apiKey,
                signature
            }
        });
    } catch (error) {
        next(error);
    }
}

// SAVE PROFILE PHOTO URL
export async function saveProfilePhoto(req, res, next) {
    try {
        const config = cloudinaryConfig();

        if (!config) {
            return res.status(503).json({
                message: 'Photo upload is not configured.'
            });
        }

        const photoUrl = req.body.photoUrl;

        const expectedPrefix =
            `https://res.cloudinary.com/${config.cloud}/image/upload/`;

        const expectedPublicId =
            `apnaparking/profiles/${req.user.id}`;

        if (
            typeof photoUrl !== 'string' ||
            !photoUrl.startsWith(expectedPrefix) ||
            !photoUrl.includes(`/${expectedPublicId}.`)
        ) {
            return res.status(400).json({
                message: 'Invalid profile photo.'
            });
        }

        const user = await prisma.user.update({
            where: { id: req.user.id },
            data: { profilePhoto: photoUrl }
        });

        return res.json({
            message: 'Profile photo updated successfully.',
            profilePhoto: user.profilePhoto
        });
    } catch (error) {
        next(error);
    }
}

// DELETE PROFILE PHOTO
export async function deleteProfilePhoto(req, res, next) {
    try {
        const config = cloudinaryConfig();

        const user = await prisma.user.findUnique({
            where: { id: req.user.id },
            select: { profilePhoto: true }
        });

        if (!user) {
            return res.status(404).json({
                message: 'Account not found.'
            });
        }

        if (user.profilePhoto && config) {
            try {
                const publicId = `apnaparking/profiles/${req.user.id}`;
                const timestamp = Math.floor(Date.now() / 1000);

                const signature = createHash('sha1')
                    .update(`public_id=${publicId}&timestamp=${timestamp}${config.secret}`)
                    .digest('hex');

                const body = new URLSearchParams({
                    public_id: publicId,
                    timestamp: String(timestamp),
                    api_key: config.apiKey,
                    signature
                });

                const response = await fetch(
                    `https://api.cloudinary.com/v1_1/${config.cloud}/image/destroy`,
                    {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/x-www-form-urlencoded'
                        },
                        body
                    }
                );

                if (!response.ok) {
                    console.error('Cloudinary profile photo deletion failed.');
                }
            } catch (error) {
                console.error('Profile photo deletion failed:', error.message);
            }
        }

        await prisma.user.update({
            where: { id: req.user.id },
            data: { profilePhoto: null }
        });

        return res.json({
            message: 'Profile photo removed successfully.'
        });
    } catch (error) {
        next(error);
    }
}