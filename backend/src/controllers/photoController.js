import { createHash, randomUUID } from 'crypto';
import { prisma } from '../config/db.js';

export async function destroyPhotos(urls) {
  const {
    CLOUDINARY_CLOUD_NAME: cloud,
    CLOUDINARY_API_KEY: key,
    CLOUDINARY_API_SECRET: secret
  } = process.env;

  if (!urls.length) return;

  const query = urls.map(u =>
    `public_ids[]=${encodeURIComponent(
      u.slice(u.indexOf('apnaparking/')).replace(/\.\w+$/, '')
    )}`
  ).join('&');

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${cloud}/resources/image/upload?${query}`,
    {
      method: 'DELETE',
      headers: {
        Authorization: `Basic ${Buffer.from(`${key}:${secret}`).toString('base64')}`
      }
    }
  );

  if (!res.ok) throw new Error('Cloudinary delete failed.');
}

const ownParking = req =>
  prisma.parking.findFirst({
    where: {
      id: req.params.id,
      provider: { userId: req.user.id }
    }
  });

// Signed upload
export async function photoSignature(req, res, next) {
  try {
    const {
      CLOUDINARY_CLOUD_NAME: cloud,
      CLOUDINARY_API_KEY: apiKey,
      CLOUDINARY_API_SECRET: secret
    } = process.env;

    if (!cloud || !apiKey || !secret) {
      return res.status(503).json({
        message: 'Photo upload is not configured.'
      });
    }

    if (!await ownParking(req)) {
      return res.status(404).json({
        message: 'Parking not found.'
      });
    }

    const params = {
      public_id: `apnaparking/${req.params.id}/${randomUUID()}`,
      timestamp: Math.floor(Date.now() / 1000)
    };

    // Cloudinary signature parameters must be sorted alphabetically.
    const signatureBase = Object.keys(params)
      .sort()
      .map(key => `${key}=${params[key]}`)
      .join('&');

    const signature = createHash('sha1')
      .update(`${signatureBase}${secret}`)
      .digest('hex');

    return res.json({
      url: `https://api.cloudinary.com/v1_1/${cloud}/image/upload`,
      fields: {
        ...params,
        api_key: apiKey,
        signature
      }
    });

  } catch (error) {
    next(error);
  }
}

export async function savePhotos(req, res, next) {
  try {
    const parking = await ownParking(req);

    if (!parking) {
      return res.status(404).json({
        message: 'Parking not found.'
      });
    }

    const { photos } = req.body;

    const prefix =
      `https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload/`;

    const ok =
      Array.isArray(photos) &&
      photos.length <= 8 &&
      photos.every(
        u =>
          typeof u === 'string' &&
          u.startsWith(prefix) &&
          u.includes(`/apnaparking/${req.params.id}/`)
      );

    if (!ok) {
      return res.status(400).json({
        message: 'Add up to 8 valid photos.'
      });
    }

    await prisma.parking.update({
      where: { id: req.params.id },
      data: { photos }
    });

    await destroyPhotos(
      parking.photos.filter(u => !photos.includes(u))
    ).catch(e => console.error(e.message));

    return res.json({ photos });

  } catch (error) {
    next(error);
  }
}