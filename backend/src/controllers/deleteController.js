import { prisma } from '../config/db.js';
import { destroyPhotos } from './photoController.js';

export async function requestDelete(req, res, next) {
  try {
    const done = await prisma.parking.updateMany({ where: { id: req.params.id, status: 'APPROVED', provider: { userId: req.user.id } }, data: { status: 'DELETE_PENDING' } });
    if (!done.count) return res.status(400).json({ message: 'Only your approved parking can be sent for deletion.' });
    res.json({ message: 'Delete request sent to admin.' });
  } catch (error) { next(error); }
}

export async function reviewDelete(req, res, next) {
  try {
    const { id } = req.params;
    const parking = await prisma.parking.findFirst({ where: { id, status: 'DELETE_PENDING' } });
    if (!parking) return res.status(404).json({ message: 'Delete request not found.' });
    if (req.body.approve !== true) {
      await prisma.parking.update({ where: { id }, data: { status: 'APPROVED' } });
      return res.json({ message: 'Request rejected. Parking is active again.' });
    }
    const upcoming = await prisma.booking.count({ where: { slot: { parkingId: id }, status: { in: ['PENDING_PAYMENT', 'CONFIRMED'] }, endTime: { gt: new Date() } } });
    if (upcoming) return res.status(409).json({ message: 'This parking still has active or upcoming bookings.' });
    await destroyPhotos(parking.photos);
    // Keep booking and payment history: archive if it was ever booked
    if (await prisma.booking.count({ where: { slot: { parkingId: id } } })) {
      await prisma.parking.update({ where: { id }, data: { status: 'REJECTED', providerId: null, photos: [] } });
    } else {
      await prisma.parking.delete({ where: { id } });
    }
    res.json({ message: 'Parking removed.' });
  } catch (error) { next(error); }
}
