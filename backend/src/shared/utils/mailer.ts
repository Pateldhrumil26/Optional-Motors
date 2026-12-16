import nodemailer, { type Transporter } from 'nodemailer';
import httpStatus from 'http-status';
import { env } from '@/config/env';
import { logger } from '@/config/logger';
import type { OtpPurpose } from '@/modules/auth/otp.model';
import { ApiError } from '@/shared/utils/ApiError';

let transporter: Transporter | null = null;

function getTransporter(): Transporter | null {
  const user = env.SMTP_USER.trim();
  const pass = env.SMTP_PASS.replace(/\s+/g, '').trim();
  if (!user || !pass) {
    return null;
  }
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth: {
        user,
        pass,
      },
    });
  }
  return transporter;
}

export function maskEmailAddress(email: string): string {
  const [local, domain] = email.split('@');
  if (!local || !domain) return email;
  if (local.length <= 2) return `${local[0]}*@${domain}`;
  return `${local.slice(0, 2)}${'*'.repeat(Math.min(5, local.length - 2))}@${domain}`;
}

export async function sendOtpEmail(params: {
  to: string;
  name?: string;
  otp: string;
  purpose: OtpPurpose;
}): Promise<{ delivered: boolean }> {
  const mailer = getTransporter();
  if (!mailer) {
    logger.warn(
      `SMTP credentials not configured; skipped sending OTP email to ${maskEmailAddress(params.to)}`,
    );
    return { delivered: false };
  }

  const isRegister = params.purpose === 'register';
  const subject = isRegister
    ? 'Verify Your Optional Motors Account (OTP)'
    : 'Optional Motors Password Reset OTP';
  const heading = isRegister
    ? 'Verify Your Email Address'
    : 'Reset Your Password';
  const intro = isRegister
    ? 'Thank you for registering with Optional Motors. Use the 6-digit verification code below to activate your account:'
    : 'We received a request to reset your Optional Motors password. Use the 6-digit verification code below to continue:';

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; background: #14151a; color: #f8fafc; border-radius: 12px; border: 1px solid #262933;">
      <h2 style="margin: 0 0 8px; color: #ff5a1f;">OPTIONAL MOTORS</h2>
      <h3 style="margin: 0 0 14px; color: #ffffff;">${heading}</h3>
      <p style="color: #cbd5e1; line-height: 1.5;">Hi ${params.name || 'Customer'},</p>
      <p style="color: #cbd5e1; line-height: 1.5;">${intro}</p>
      <div style="margin: 22px 0; padding: 16px; text-align: center; background: #0d0e12; border: 1px solid #ff5a1f; border-radius: 10px;">
        <span style="font-size: 30px; font-weight: 800; letter-spacing: 8px; color: #ffffff;">${params.otp}</span>
      </div>
      <p style="color: #94a3b8; font-size: 13px; line-height: 1.5;">
        This OTP expires in <strong>${env.OTP_EXPIRY_MINUTES} minutes</strong>. Never share this code with anyone.
      </p>
    </div>
  `;

  const text = `${heading}\n\nYour Optional Motors OTP is: ${params.otp}\nThis code expires in ${env.OTP_EXPIRY_MINUTES} minutes.`;

  try {
    await mailer.sendMail({
      from: env.SMTP_FROM,
      to: params.to,
      subject,
      text,
      html,
    });
  } catch (err) {
    logger.error('SMTP sendMail error:', err);
    if (env.NODE_ENV !== 'production') {
      logger.warn(
        `[DEV FALLBACK] SMTP failed; ${params.purpose} OTP for ${maskEmailAddress(params.to)} is: ${params.otp}`,
      );
      return { delivered: false };
    }
    throw new ApiError(
      httpStatus.BAD_GATEWAY,
      'Failed to send OTP email. Please verify Gmail SMTP credentials.',
    );
  }

  logger.info(`Sent ${params.purpose} OTP email to ${maskEmailAddress(params.to)}`);
  return { delivered: true };
}
