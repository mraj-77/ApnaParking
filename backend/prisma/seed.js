import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  const adminName = process.env.ADMIN_NAME || 'Admin';

  if (!adminEmail || !adminPassword || adminPassword === 'CHANGE_THIS_PASSWORD') {
    throw new Error('Please configure ADMIN_EMAIL and ADMIN_PASSWORD.');
  }

  if (adminPassword.length < 12) {
    throw new Error('Admin password must be at least 12 characters long.');
  }

  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.user.upsert({
    where: {
      email: adminEmail
    },
    update: {
      name: adminName,
      passwordHash,
      role: 'ADMIN',
      emailVerified: true,
      emailVerificationToken: null,
      emailVerificationExpires: null
    },
    create: {
      name: adminName,
      email: adminEmail,
      passwordHash,
      role: 'ADMIN',
      emailVerified: true
    }
  });

  console.log('Admin account created/updated successfully.');
}

main()
  .catch((error) => {
    console.error('Admin seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });