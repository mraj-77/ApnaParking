import { rateLimit } from 'express-rate-limit';

// Login: maximum 5 failed attempts per 15 minutes per IP.
export const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    skipSuccessfulRequests: true,

    standardHeaders: 'draft-8',
    legacyHeaders: false,

    message: {
        message: 'Too many failed login attempts. Please try again after 15 minutes.'
    }
});

// Registration: maximum 5 requests per 15 minutes per IP.
export const registerLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,

    standardHeaders: 'draft-8',
    legacyHeaders: false,

    message: {
        message: 'Too many registration attempts. Please try again after 15 minutes.'
    }
});

// Resend verification: maximum 3 requests per 15 minutes per IP.
export const resendVerificationLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 3,

    standardHeaders: 'draft-8',
    legacyHeaders: false,

    message: {
        message: 'Too many verification requests. Please try again after 15 minutes.'
    }
});