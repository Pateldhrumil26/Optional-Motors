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

  const otpDigitsHtml = params.otp
    .split('')
    .map(
      (digit) =>
        `<td style="padding:0 4px;"><div style="width:42px;height:48px;line-height:48px;text-align:center;background:#262932;border:1px solid #3a3f4d;border-radius:8px;font-size:24px;font-weight:800;color:#ffffff;font-family:Arial,Helvetica,sans-serif;">${digit}</div></td>`,
    )
    .join('');

  const html = `
    <div style="padding:16px 8px;font-family:Arial,Helvetica,sans-serif;">
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:520px;margin:0 auto;background:#181a20;border:1px solid #2b2f3a;border-radius:16px;overflow:hidden;">
        <tr>
          <td style="padding:26px 28px 18px;text-align:center;border-bottom:1px solid #272b36;">
            <span style="display:inline-block;vertical-align:middle;width:26px;height:26px;line-height:26px;border-radius:50%;background:#ff5a1f;color:#181a20;font-weight:900;font-size:14px;margin-right:8px;">O</span>
            <span style="vertical-align:middle;font-size:18px;font-weight:800;letter-spacing:1.2px;color:#ff5a1f;">OPTIONAL MOTORS</span>
          </td>
        </tr>
        <tr>
          <td style="padding:28px 28px 10px;text-align:center;">
            <h2 style="margin:0 0 14px;font-size:24px;font-weight:800;color:#ffffff;line-height:1.25;">${heading}</h2>
            <p style="margin:0 0 12px;font-size:15px;color:#e2e8f0;line-height:1.5;">Hi ${params.name || 'Customer'},</p>
            <p style="margin:0 auto 24px;max-width:410px;font-size:14px;color:#cbd5e1;line-height:1.6;">${intro}</p>
            <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto 14px;background:#121318;border:1.5px solid #ff5a1f;border-radius:12px;padding:16px 18px;">
              <tr>
                ${otpDigitsHtml}
              </tr>
            </table>
            <div style="margin:0 auto 18px;">
              <span style="display:inline-block;padding:8px 18px;border-radius:999px;background:#ff5a1f;color:#ffffff;font-size:13px;font-weight:700;letter-spacing:0.4px;user-select:all;-webkit-user-select:all;">
                OTP Code: ${params.otp}
              </span>
            </div>
            <p style="margin:0 0 18px;font-size:13px;color:#fb923c;line-height:1.5;">
              &#9201; This OTP expires in <strong style="color:#fdba74;">${env.OTP_EXPIRY_MINUTES} minutes</strong>. Never share this code with anyone.
            </p>
          </td>
        </tr>
        <tr>
          <td style="padding:16px 28px 22px;text-align:center;border-top:1px solid #272b36;">
            <p style="margin:0;font-size:12px;color:#94a3b8;">
              Optional Motors &copy; ${new Date().getFullYear()} &bull; Security Notification
            </p>
          </td>
        </tr>
      </table>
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
