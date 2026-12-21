import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import httpStatus from 'http-status';
import jwt from 'jsonwebtoken';
import { env } from '@/config/env';
import { logger } from '@/config/logger';
import { Otp, type OtpPurpose, type PendingRegistrationData } from '@/modules/auth/otp.model';
import { IUser, User } from '@/modules/users/user.model';
import { ApiError } from '@/shared/utils/ApiError';
import { maskEmailAddress, sendOtpEmail } from '@/shared/utils/mailer';

export interface SessionMeta {
  userAgent?: string;
  ipAddress?: string;
  rememberMe?: boolean;
}

const hashToken = (token: string): string =>
  crypto.createHash('sha256').update(token).digest('hex');

const generateSixDigitOtp = (): string =>
  String(crypto.randomInt(100000, 1000000));

const serializeUser = (user: IUser) => ({
  id: String(user._id),
  name: user.name,
  email: user.email,
  phone: user.phone || '',
  role: user.role,
  roleCode: user.role === 'admin' ? 1 : 0,
  isVerified: user.isVerified,
  accountStatus: user.accountStatus,
  lastLoginAt: user.lastLoginAt,
  createdAt: user.createdAt,
});

const signAccessToken = (user: IUser): string => {
  return jwt.sign(
    {
      sub: String(user._id),
      email: user.email,
      role: user.role,
    },
    env.JWT_SECRET,
    { expiresIn: `${env.JWT_ACCESS_EXPIRATION_MINUTES}m` },
  );
};

const signRefreshToken = (
  user: IUser,
  days: number,
  rememberMe: boolean,
): string => {
  return jwt.sign(
    {
      sub: String(user._id),
      rememberMe,
      type: 'refresh',
    },
    env.JWT_REFRESH_SECRET,
    { expiresIn: `${days}d` },
  );
};

const issueSessionTokens = async (user: IUser, meta: SessionMeta = {}) => {
  const rememberMe = Boolean(meta.rememberMe);
  const refreshDays = rememberMe ? env.JWT_REFRESH_EXPIRATION_DAYS : 7;
  const expiresAt = new Date(Date.now() + refreshDays * 24 * 60 * 60 * 1000);

  const refreshToken = signRefreshToken(user, refreshDays, rememberMe);
  const accessToken = signAccessToken(user);

  return {
    accessToken,
    refreshToken,
    token: accessToken,
    expiresAt,
    user: serializeUser(user),
  };
};

async function createAndSendOtp(params: {
  email: string;
  userId?: unknown;
  name?: string;
  purpose: OtpPurpose;
  enforceCooldown?: boolean;
  pendingRegistration?: PendingRegistrationData;
}) {
  const email = params.email.toLowerCase().trim();

  if (params.enforceCooldown) {
    const existing = await Otp.findOne({ email, purpose: params.purpose });
    if (existing) {
      const elapsedSec = Math.floor(
        (Date.now() - existing.lastSentAt.getTime()) / 1000,
      );
      if (elapsedSec < env.OTP_RESEND_COOLDOWN_SECONDS) {
        const wait = env.OTP_RESEND_COOLDOWN_SECONDS - elapsedSec;
        throw new ApiError(
          httpStatus.TOO_MANY_REQUESTS,
          `Please wait ${wait} seconds before requesting another OTP.`,
        );
      }
    }
  }

  const rawOtp = generateSixDigitOtp();
  const expiresAt = new Date(Date.now() + env.OTP_EXPIRY_MINUTES * 60 * 1000);

  const updateFields: Record<string, unknown> = {
    userId: params.userId || null,
    email,
    purpose: params.purpose,
    otpHash: hashToken(rawOtp),
    attempts: 0,
    lastSentAt: new Date(),
    expiresAt,
  };
  if (params.pendingRegistration) {
    updateFields.pendingRegistration = params.pendingRegistration;
  }

  await Otp.findOneAndUpdate(
    { email, purpose: params.purpose },
    { $set: updateFields },
    { upsert: true, new: true },
  );

  const mailResult = await sendOtpEmail({
    to: email,
    name: params.name,
    otp: rawOtp,
    purpose: params.purpose,
  });

  return {
    maskedEmail: maskEmailAddress(email),
    expiresInSeconds: env.OTP_EXPIRY_MINUTES * 60,
    resendCooldownSeconds: env.OTP_RESEND_COOLDOWN_SECONDS,
    ...(mailResult.delivered || env.NODE_ENV === 'production'
      ? {}
      : { devOtp: rawOtp }),
  };
}

async function verifyOtpCode(
  emailInput: string,
  rawOtp: string,
  purpose: OtpPurpose,
  options: { consumeImmediately?: boolean } = {},
) {
  const email = emailInput.toLowerCase().trim();
  const record = await Otp.findOne({ email, purpose }).select(
    '+otpHash +pendingRegistration.passwordHash',
  );

  if (!record) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'No active OTP found. Please request a new code.',
    );
  }

  if (record.expiresAt.getTime() <= Date.now()) {
    await Otp.deleteOne({ _id: record._id });
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'OTP has expired. Please request a new 6-digit code.',
    );
  }

  if (record.attempts >= env.OTP_MAX_ATTEMPTS) {
    await Otp.deleteOne({ _id: record._id });
    throw new ApiError(
      httpStatus.TOO_MANY_REQUESTS,
      'Maximum OTP attempts exceeded. Please request a new code.',
    );
  }

  const candidateHash = Buffer.from(hashToken(rawOtp.trim()), 'utf8');
  const storedHash = Buffer.from(record.otpHash, 'utf8');

  if (
    candidateHash.length !== storedHash.length ||
    !crypto.timingSafeEqual(candidateHash, storedHash)
  ) {
    record.attempts += 1;
    await record.save();
    const remaining = Math.max(0, env.OTP_MAX_ATTEMPTS - record.attempts);
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      remaining > 0
        ? `Invalid OTP. ${remaining} attempt(s) remaining.`
        : 'Invalid OTP. Maximum attempts exceeded; please request a new code.',
    );
  }

  if (options.consumeImmediately !== false) {
    await Otp.deleteMany({ email, purpose });
  }
  return record;
}

export const sendDirectEmailOtp = async (payload: { email: string }) => {
  const email = payload.email.toLowerCase().trim();
  const existing = await User.findOne({ email });

  if (existing && existing.accountStatus === 'blocked') {
    throw new ApiError(
      httpStatus.FORBIDDEN,
      'This account has been blocked. Please contact support.',
    );
  }

  const otpMeta = await createAndSendOtp({
    email,
    userId: existing?._id || null,
    name: existing?.name,
    purpose: 'register',
    enforceCooldown: true,
  });

  return {
    sent: true,
    isNewUser: !existing,
    email,
    ...otpMeta,
  };
};

export const verifyDirectEmailOtp = async (
  payload: { email: string; otp: string; name?: string; phone?: string },
  meta: SessionMeta = {},
) => {
  const email = payload.email.toLowerCase().trim();
  await verifyOtpCode(email, payload.otp, 'register');

  let user = await User.findOne({ email });

  if (user) {
    if (user.accountStatus === 'blocked') {
      throw new ApiError(
        httpStatus.FORBIDDEN,
        'This account has been blocked. Please contact support.',
      );
    }
    if (!user.isVerified) {
      user.isVerified = true;
    }
    user.lastLoginAt = new Date();
    await user.save();
  } else {
    const emailPrefix = email.split('@')[0] || 'Saturn Guest';
    const derivedName =
      payload.name?.trim() ||
      emailPrefix
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase())
        .slice(0, 60) ||
      'Saturn Guest';
    const randomPass = crypto.randomBytes(24).toString('hex');
    const passwordHash = await bcrypt.hash(randomPass, 10);

    user = await User.create({
      name: derivedName.length >= 2 ? derivedName : 'Saturn Guest',
      email,
      phone: payload.phone?.trim() || '',
      passwordHash,
      role: 'customer',
      roleCode: 0,
      isVerified: true,
      accountStatus: 'active',
      lastLoginAt: new Date(),
    });
  }

  return issueSessionTokens(user, { ...meta, rememberMe: true });
};

export const registerUser = async (payload: {
  name: string;
  email: string;
  phone: string;
  password: string;
}) => {
  const email = payload.email.toLowerCase().trim();
  const existing = await User.findOne({ email });

  if (existing && existing.isVerified) {
    throw new ApiError(httpStatus.CONFLICT, 'Email is already registered');
  }

  const passwordHash = await bcrypt.hash(payload.password, 10);
  const cleanName = payload.name.trim();
  const cleanPhone = payload.phone.trim();

  // Hold registration in Otp collection until 6-digit OTP verification succeeds.
  // No customer account is created/opened in User until OTP is verified.
  const otpMeta = await createAndSendOtp({
    email,
    userId: existing?._id || null,
    name: cleanName,
    purpose: 'register',
    pendingRegistration: {
      name: cleanName,
      phone: cleanPhone,
      passwordHash,
    },
  });

  return {
    requiresVerification: true,
    email,
    ...otpMeta,
  };
};

export const verifyRegistrationOtp = async (
  payload: { email: string; otp: string },
  meta: SessionMeta = {},
) => {
  const email = payload.email.toLowerCase().trim();
  const otpRecord = await verifyOtpCode(email, payload.otp, 'register', {
    consumeImmediately: false,
  });

  const pending = otpRecord.pendingRegistration;
  let user = await User.findOne({ email });

  if (user) {
    if (pending?.name) user.name = pending.name;
    if (pending?.phone) user.phone = pending.phone;
    if (pending?.passwordHash) user.passwordHash = pending.passwordHash;
    user.role = 'customer';
    user.roleCode = 0;
    user.isVerified = true;
    user.accountStatus = 'active';
    user.emailVerificationTokenHash = undefined;
    user.emailVerificationExpiresAt = undefined;
    user.lastLoginAt = new Date();
    await user.save();
  } else {
    if (!pending?.name || !pending?.passwordHash) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        'Registration session expired. Please submit the registration form again.',
      );
    }
    user = await User.create({
      name: pending.name,
      email,
      phone: pending.phone || '',
      passwordHash: pending.passwordHash,
      role: 'customer',
      roleCode: 0,
      isVerified: true,
      accountStatus: 'active',
      lastLoginAt: new Date(),
    });
  }

  await Otp.deleteMany({ email, purpose: 'register' });

  return issueSessionTokens(user, { ...meta, rememberMe: true });
};

export const resendOtp = async (payload: {
  email: string;
  purpose: OtpPurpose;
}) => {
  const email = payload.email.toLowerCase().trim();
  const user = await User.findOne({ email });

  if (payload.purpose === 'register') {
    if (user && user.isVerified) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        'Account is already verified. Please sign in.',
      );
    }

    const pendingOtp = await Otp.findOne({
      email,
      purpose: 'register',
    }).select('+pendingRegistration.passwordHash');

    if (!pendingOtp?.pendingRegistration && !user) {
      throw new ApiError(
        httpStatus.NOT_FOUND,
        'No pending registration found. Please register again.',
      );
    }

    const meta = await createAndSendOtp({
      email,
      userId: user?._id || null,
      name: pendingOtp?.pendingRegistration?.name || user?.name,
      purpose: 'register',
      enforceCooldown: true,
      pendingRegistration: pendingOtp?.pendingRegistration,
    });
    return { sent: true, ...meta };
  }

  if (!user) {
    return {
      sent: true,
      maskedEmail: maskEmailAddress(email),
      expiresInSeconds: env.OTP_EXPIRY_MINUTES * 60,
      resendCooldownSeconds: env.OTP_RESEND_COOLDOWN_SECONDS,
    };
  }

  const meta = await createAndSendOtp({
    email,
    userId: user._id,
    name: user.name,
    purpose: 'forgot_password',
    enforceCooldown: true,
  });

  return { sent: true, ...meta };
};

export const loginUser = async (
  payload: {
    email: string;
    password: string;
    rememberMe?: boolean;
  },
  meta: SessionMeta = {},
  options: { requireAdmin?: boolean } = {},
) => {
  const email = payload.email.toLowerCase().trim();
  const user = await User.findOne({ email }).select('+passwordHash');

  if (!user) {
    const pendingReg = await Otp.exists({ email, purpose: 'register' });
    if (pendingReg) {
      throw new ApiError(
        httpStatus.FORBIDDEN,
        'Your registration is not verified yet. Please verify the 6-digit OTP sent to your email to open your account.',
      );
    }
    throw new ApiError(httpStatus.UNAUTHORIZED, 'Invalid email or password');
  }

  if (!(await user.comparePassword(payload.password))) {
    throw new ApiError(httpStatus.UNAUTHORIZED, 'Invalid email or password');
  }

  if (user.accountStatus === 'blocked') {
    throw new ApiError(
      httpStatus.FORBIDDEN,
      'Your account has been blocked. Please contact Saturn Light support.',
    );
  }

  if (!user.isVerified && user.role === 'customer') {
    throw new ApiError(
      httpStatus.FORBIDDEN,
      'Your email is not verified yet. Please verify the 6-digit OTP sent to your email.',
    );
  }

  if (options.requireAdmin && user.role !== 'admin') {
    throw new ApiError(
      httpStatus.FORBIDDEN,
      'Admin privileges are required to sign in here',
    );
  }

  user.lastLoginAt = new Date();
  await user.save();

  return issueSessionTokens(user, {
    ...meta,
    rememberMe: payload.rememberMe,
  });
};

export const refreshSession = async (
  rawRefreshToken: string,
  _meta: SessionMeta = {},
) => {
  if (!rawRefreshToken) {
    throw new ApiError(httpStatus.UNAUTHORIZED, 'Refresh token is required');
  }

  let decoded: { sub: string; rememberMe?: boolean; type?: string };
  try {
    decoded = jwt.verify(rawRefreshToken, env.JWT_REFRESH_SECRET) as {
      sub: string;
      rememberMe?: boolean;
      type?: string;
    };
  } catch {
    throw new ApiError(
      httpStatus.UNAUTHORIZED,
      'Invalid or expired refresh token',
    );
  }

  if (decoded.type !== 'refresh') {
    throw new ApiError(httpStatus.UNAUTHORIZED, 'Invalid token type');
  }

  const user = await User.findById(decoded.sub);
  if (!user) {
    throw new ApiError(httpStatus.UNAUTHORIZED, 'Account no longer exists');
  }
  if (user.accountStatus === 'blocked') {
    throw new ApiError(httpStatus.FORBIDDEN, 'Account is blocked');
  }

  const rememberMe = Boolean(decoded.rememberMe);
  const refreshDays = rememberMe ? env.JWT_REFRESH_EXPIRATION_DAYS : 7;
  const expiresAt = new Date(Date.now() + refreshDays * 24 * 60 * 60 * 1000);
  const nextRefreshToken = signRefreshToken(user, refreshDays, rememberMe);
  const accessToken = signAccessToken(user);

  return {
    accessToken,
    refreshToken: nextRefreshToken,
    token: accessToken,
    expiresAt,
    user: serializeUser(user),
  };
};

export const logoutSession = async () => {
  // Stateless JWT auth; client & cookie clearing handles logout.
};

export const forgotPassword = async (emailInput: string) => {
  const email = emailInput.toLowerCase().trim();
  const user = await User.findOne({ email });

  if (!user) {
    return {
      sent: true,
      maskedEmail: maskEmailAddress(email),
      expiresInSeconds: env.OTP_EXPIRY_MINUTES * 60,
      resendCooldownSeconds: env.OTP_RESEND_COOLDOWN_SECONDS,
    };
  }

  const meta = await createAndSendOtp({
    email,
    userId: user._id,
    name: user.name,
    purpose: 'forgot_password',
  });

  return {
    sent: true,
    ...meta,
  };
};

export const verifyResetOtp = async (payload: {
  email: string;
  otp: string;
}) => {
  const email = payload.email.toLowerCase().trim();
  await verifyOtpCode(email, payload.otp, 'forgot_password');

  const user = await User.findOne({ email });
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User account not found');
  }

  const rawResetToken = crypto.randomBytes(24).toString('hex');
  user.passwordResetTokenHash = hashToken(rawResetToken);
  user.passwordResetExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
  await user.save();

  return {
    verified: true,
    resetToken: rawResetToken,
  };
};

export const resetPassword = async (token: string, newPassword: string) => {
  const user = await User.findOne({
    passwordResetTokenHash: hashToken(token),
    passwordResetExpiresAt: { $gt: new Date() },
  }).select('+passwordHash');

  if (!user) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'Password reset session is invalid or has expired',
    );
  }

  user.passwordHash = await bcrypt.hash(newPassword, 10);
  user.passwordResetTokenHash = undefined;
  user.passwordResetExpiresAt = undefined;
  await user.save();

  return { reset: true };
};

export const verifyEmail = async (token: string) => {
  const user = await User.findOne({
    emailVerificationTokenHash: hashToken(token),
    emailVerificationExpiresAt: { $gt: new Date() },
  });

  if (!user) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'Email verification token is invalid or has expired',
    );
  }

  user.isVerified = true;
  user.emailVerificationTokenHash = undefined;
  user.emailVerificationExpiresAt = undefined;
  await user.save();

  return serializeUser(user);
};

export const resendVerification = async (userId: string) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  }
  if (user.isVerified) {
    return { alreadyVerified: true };
  }

  const rawVerificationToken = crypto.randomBytes(24).toString('hex');
  user.emailVerificationTokenHash = hashToken(rawVerificationToken);
  user.emailVerificationExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
  await user.save();

  logger.info(
    `Resent verification token for ${user.email}: ${rawVerificationToken}`,
  );

  return {
    sent: true,
  };
};

export const changePassword = async (
  userId: string,
  currentPassword: string,
  newPassword: string,
) => {
  const user = await User.findById(userId).select('+passwordHash');
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  }

  const matches = await user.comparePassword(currentPassword);
  if (!matches) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'Current password is incorrect',
    );
  }

  user.passwordHash = await bcrypt.hash(newPassword, 10);
  await user.save();

  return { changed: true };
};

export const getUserProfile = async (userId: string) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  }
  return serializeUser(user);
};
