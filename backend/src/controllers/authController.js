import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { createHash, randomInt, randomBytes } from 'crypto';

import { prisma } from '../config/db.js';
import { makeToken } from '../utils/token.js';
import { sendEmail } from '../utils/email.js';

const registerSchema = z.object({
  name: z.string()
    .trim()
    .min(2, 'Name must contain at least 2 characters')
    .max(100, 'Name is too long'),

  email: z.string()
    .trim()
    .email('Please enter a valid email address'),

  password: z.string()
    .min(8, 'Password must contain at least 8 characters'),

  phone: z.string().optional(),

  accountType: z.enum(['DRIVER', 'PROVIDER']).default('DRIVER'),

  businessName: z.string()
    .trim()
    .optional()
});

function formatUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    profilePhoto: user.profilePhoto,
    role: user.role,
    emailVerified: user.emailVerified,

    provider: user.provider
      ? {
        id: user.provider.id,
        businessName: user.provider.businessName,
        approved: user.provider.approved
      }
      : null
  };
}

const hash = v => createHash('sha256').update(v).digest('hex');

// Password reset rows share pending_users under a "reset:" key
async function sendOtp(key, to, data) {
  const otp = String(randomInt(100000, 1000000));
  const row = { data, otpHash: hash(otp), attempts: 0, expiresAt: new Date(Date.now() + 10 * 60 * 1000) };
  await prisma.pendingUser.upsert({ where: { email: key }, create: { email: key, ...row }, update: row });
  await sendEmail({ to, subject: 'Your ApnaParking OTP', text: `Your OTP is ${otp}. It expires in 10 minutes.`, html: `<p>Your ApnaParking OTP is <b>${otp}</b>. It expires in 10 minutes.</p>` });
}

async function checkOtp(key, otp) {
  const used = await prisma.pendingUser.updateMany({ where: { email: key, attempts: { lt: 5 }, expiresAt: { gt: new Date() } }, data: { attempts: { increment: 1 } } });
  if (!used.count) return null;
  const row = await prisma.pendingUser.findUnique({ where: { email: key } });
  return row?.otpHash === hash(String(otp)) ? row : null;
}

const badOtp = res => res.status(400).json({ message: 'OTP is wrong or expired. Request a new one.' });
const emailOf = req => String(req.body.email || '').trim().toLowerCase();

export async function register(req, res, next) {
  try {
    const result = registerSchema.safeParse(req.body);
    if (!result.success) return res.status(400).json({ message: result.error.issues[0]?.message });
    const { password, ...data } = result.data;
    const email = data.email.toLowerCase();
    if (await prisma.user.findUnique({ where: { email } })) return res.status(409).json({ message: 'This email is already registered. Please login.' });
    await sendOtp(email, email, { ...data, email, passwordHash: await bcrypt.hash(password, 12) });
    res.json({ message: 'OTP sent to your email.' });
  } catch (error) { next(error); }
}

export async function verifyRegisterOtp(req, res, next) {
  try {
    const email = emailOf(req);
    const row = await checkOtp(email, req.body.otp);
    if (!row) return badOtp(res);
    const d = row.data;
    await prisma.$transaction([
      prisma.user.create({
        data: {
          name: d.name, email, phone: d.phone || undefined, passwordHash: d.passwordHash, role: d.accountType, emailVerified: true,
          ...(d.accountType === 'PROVIDER' && { provider: { create: { businessName: d.businessName || `${d.name}'s Parking` } } })
        }
      }),
      prisma.pendingUser.delete({ where: { email } })
    ]);
    res.status(201).json({ message: 'Account created. Please login.' });
  } catch (error) { next(error); }
}

export async function syncFirebaseUser(req, res, next) {
  try {
    const firebaseUser = req.firebaseUser;
    const email = String(firebaseUser.email).trim().toLowerCase();

    const profileSchema = z.object({
      name: z.string().trim().min(2).max(100),
      phone: z.string().trim().optional(),
      accountType: z.enum(['DRIVER', 'PROVIDER']).default('DRIVER'),
      businessName: z.string().trim().optional()
    });

    const result = profileSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        message: result.error.issues[0]?.message || 'Invalid profile details.'
      });
    }

    const profile = result.data;

    // First check whether this Firebase UID is already linked.
    let user = await prisma.user.findUnique({
      where: { firebaseUid: firebaseUser.uid }
    });

    if (!user) {
      // Link an existing account only when its email matches
      // the verified Firebase email.
      user = await prisma.user.findUnique({
        where: { email }
      });

      if (user) {
        user = await prisma.user.update({
          where: { id: user.id },
          data: {
            firebaseUid: firebaseUser.uid,
            emailVerified: true
          }
        });
      } else {
        // Create a new account with a random, unusable local password.
        const passwordHash = await bcrypt.hash(
          randomBytes(32).toString('hex'),
          12
        );

        user = await prisma.user.create({
          data: {
            name: profile.name,
            email,
            phone: profile.phone || undefined,
            passwordHash,
            firebaseUid: firebaseUser.uid,
            emailVerified: true,
            role: profile.accountType,
            ...(profile.accountType === 'PROVIDER' && {
              provider: {
                create: {
                  businessName:
                    profile.businessName || `${profile.name}'s Parking`
                }
              }
            })
          }
        });
      }
    }

    const fullUser = await prisma.user.findUnique({
      where: { id: user.id },
      include: {
        provider: {
          select: {
            id: true,
            businessName: true,
            approved: true
          }
        }
      }
    });

    return res.json({
      message: 'Firebase account linked successfully.',
      user: formatUser(fullUser)
    });

  } catch (error) {
    next(error);
  }
}

export async function forgotPassword(req, res, next) {
  try {
    const email = emailOf(req);
    if (await prisma.user.findUnique({ where: { email } })) await sendOtp(`reset:${email}`, email, {});
    res.json({ message: 'If this account exists, an OTP has been sent.' });
  } catch (error) { next(error); }
}

export async function resetPassword(req, res, next) {
  try {
    const email = emailOf(req), password = String(req.body.password || '');
    if (password.length < 8) return res.status(400).json({ message: 'Password must contain at least 8 characters' });
    if (!await checkOtp(`reset:${email}`, req.body.otp)) return badOtp(res);
    await prisma.$transaction([
      prisma.user.update({ where: { email }, data: { passwordHash: await bcrypt.hash(password, 12), emailVerified: true } }),
      prisma.pendingUser.delete({ where: { email: `reset:${email}` } })
    ]);
    res.json({ message: 'Password changed. Please login.' });
  } catch (error) { next(error); }
}

// Login user
export async function login(req, res, next) {
  try {
    const loginSchema = z.object({
      email: z.string()
        .trim()
        .email('Please enter a valid email address'),

      password: z.string()
        .min(1, 'Password is required')
    });

    const result = loginSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        message: result.error.issues[0]?.message ||
          'Invalid login details.'
      });
    }

    const data = result.data;

    const user = await prisma.user.findUnique({
      where: {
        email: data.email.toLowerCase()
      },
      include: {
        provider: {
          select: {
            id: true,
            businessName: true,
            approved: true
          }
        }
      }
    });

    if (
      !user ||
      !(await bcrypt.compare(data.password, user.passwordHash))
    ) {
      return res.status(401).json({
        message: 'Email or password is incorrect.'
      });
    }

    if (!user.emailVerified) {
      return res.status(403).json({
        message: 'Please verify your email before logging in.',
        code: 'EMAIL_NOT_VERIFIED'
      });
    }

    return res.json({
      token: makeToken(user.id),
      user: formatUser(user)
    });

  } catch (error) {
    next(error);
  }
}

// Get logged-in user
export async function me(req, res, next) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: {
        provider: {
          select: {
            id: true,
            businessName: true,
            approved: true
          }
        }
      }
    });

    if (!user) {
      return res.status(404).json({
        message: 'Account not found.'
      });
    }

    return res.json({
      user: formatUser(user)
    });

  } catch (error) {
    next(error);
  }
}