import jwt from 'jsonwebtoken';
import { prisma } from '../config/db.js';
import { firebaseAuth } from '../config/firebase.js';

export async function protect(req, res, next) {
  try {
    const token = req.headers.authorization?.startsWith('Bearer ')
      ? req.headers.authorization.slice(7)
      : null;

    if (!token) {
      return res.status(401).json({
        message: 'Authentication required.'
      });
    }

    let user = null;
    let firebaseToken = false;

    // First try Firebase authentication
    try {
      const decoded = await firebaseAuth.verifyIdToken(token);
      firebaseToken = true;

      user = await prisma.user.findUnique({
        where: { firebaseUid: decoded.uid },
        select: {
          id: true,
          name: true,
          email: true,
          role: true
        }
      });
    } catch {
      // Fallback to existing JWT authentication
      try {
        const payload = jwt.verify(token, process.env.JWT_SECRET);

        user = await prisma.user.findUnique({
          where: { id: payload.id },
          select: {
            id: true,
            name: true,
            email: true,
            role: true
          }
        });
      } catch {
        return res.status(401).json({
          message: 'Invalid or expired session.'
        });
      }
    }

    if (!user) {
      return res.status(401).json({
        message: firebaseToken
          ? 'Firebase account is not linked to an ApnaParking account.'
          : 'Account not found.'
      });
    }

    req.user = user;
    next();

  } catch (error) {
    console.error('Authentication error:', error);

    return res.status(401).json({
      message: 'Authentication failed.'
    });
  }
}

export const allow = (...roles) => (req, res, next) =>
  roles.includes(req.user?.role)
    ? next()
    : res.status(403).json({
      message: 'You do not have permission to access this resource.'
    });