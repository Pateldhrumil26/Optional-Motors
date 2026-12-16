import bcrypt from 'bcryptjs';
import { env } from '@/config/env';
import { logger } from '@/config/logger';
import { User } from '@/modules/users/user.model';

export const seedAdmin = async (): Promise<void> => {
  const email = env.ADMIN_SEED_EMAIL.toLowerCase();
  const existing = await User.findOne({ email });

  if (existing) {
    existing.role = 'admin';
    existing.isVerified = true;
    existing.accountStatus = 'active';
    existing.passwordHash = await bcrypt.hash(env.ADMIN_SEED_PASSWORD, 10);
    await existing.save();
    return;
  }

  const passwordHash = await bcrypt.hash(env.ADMIN_SEED_PASSWORD, 10);
  await User.create({
    name: env.ADMIN_SEED_NAME,
    email,
    phone: '9999999999',
    passwordHash,
    role: 'admin',
    isVerified: true,
    accountStatus: 'active',
  });

  logger.info(`Seeded default admin account (${email})`);
};
