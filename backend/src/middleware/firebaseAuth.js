import { firebaseAuth } from '../config/firebase.js';

export async function verifyFirebaseToken(req, res, next) {
    try {
        const token = req.headers.authorization?.startsWith('Bearer ')
            ? req.headers.authorization.slice(7)
            : null;

        if (!token) {
            return res.status(401).json({
                message: 'Firebase authentication required.'
            });
        }

        const decoded = await firebaseAuth.verifyIdToken(token);

        if (!decoded.email || !decoded.email_verified) {
            return res.status(403).json({
                message: 'Please verify your email address first.'
            });
        }

        req.firebaseUser = decoded;
        next();

    } catch (error) {
        console.error('Firebase token verification failed:', error.message);

        return res.status(401).json({
            message: 'Invalid or expired Firebase session.'
        });
    }
}