import { z } from 'zod';
import { prisma } from '../config/db.js';

const create = z.object({ subject: z.string().trim().min(3).max(120), message: z.string().trim().min(5).max(2000) });
const update = z.object({ status: z.enum(['OPEN', 'IN_PROGRESS', 'RESOLVED']), reply: z.string().max(2000).optional() });

export async function tickets(req, res, next) {
  try {
    const admin = req.user.role === 'ADMIN';
    if (req.method === 'GET') {
      return res.json({ tickets: await prisma.supportTicket.findMany({ where: admin ? {} : { userId: req.user.id }, include: { user: { select: { name: true, email: true, role: true } } }, orderBy: { createdAt: 'desc' } }) });
    }
    if (req.method === 'PATCH' && !admin) return res.status(403).json({ message: 'Admin only.' });
    const result = (req.method === 'POST' ? create : update).safeParse(req.body);
    if (!result.success) return res.status(400).json({ message: 'Subject needs 3+ and message 5+ characters.' });
    if (req.method === 'POST') await prisma.supportTicket.create({ data: { ...result.data, userId: req.user.id } });
    else await prisma.supportTicket.update({ where: { id: req.params.id }, data: result.data });
    res.json({ message: 'Saved.' });
  } catch (error) { next(error); }
}
