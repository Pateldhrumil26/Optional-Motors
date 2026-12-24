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
    ? 'Verify Your Saturn Light Account (OTP)'
    : 'Saturn Light Password Reset OTP';
  const heading = isRegister
    ? 'VERIFY YOUR EMAIL ADDRESS'
    : 'RESET YOUR PASSWORD';
  const intro = isRegister
    ? 'Thank you for registering with Saturn Light. Enter the 6-digit verification code below to activate your account:'
    : 'We received a request to reset your Saturn Light password. Enter the 6-digit verification code below to continue:';

  const otpDigitsHtml = params.otp
    .split('')
    .map(
      (digit) =>
        `<td style="padding:0 4px;"><div style="width:42px;height:48px;line-height:48px;text-align:center;background:#f6f8fb;border:1.5px solid #174399;font-size:22px;font-weight:700;color:#174399;font-family:Arial,Helvetica,sans-serif;">${digit}</div></td>`,
    )
    .join('');

  const html = `
    <div style="padding:20px 10px;background:#f6f8fb;font-family:Arial,Helvetica,sans-serif;">
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:520px;margin:0 auto;background:#ffffff;border:1px solid #dce3ee;">
        <tr>
          <td style="padding:22px 28px;text-align:center;background:#174399;border-bottom:3px solid #f88221;">
            <span style="font-size:17px;font-weight:700;letter-spacing:3px;color:#ffffff;">SATURN</span>
            <span style="font-size:17px;font-weight:700;letter-spacing:3px;color:#f88221;"> LIGHT</span>
            <div style="font-size:10px;letter-spacing:1.4px;color:#dbeafe;margin-top:4px;">Brightness For Today &amp; Tomorrow</div>
          </td>
        </tr>
        <tr>
          <td style="padding:30px 28px 14px;text-align:center;">
            <h2 style="margin:0 0 14px;font-size:19px;font-weight:600;letter-spacing:1.5px;color:#174399;line-height:1.3;">${heading}</h2>
            <p style="margin:0 0 12px;font-size:14px;color:#14223d;line-height:1.5;">Hello ${params.name || 'Client'},</p>
            <p style="margin:0 auto 24px;max-width:410px;font-size:14px;color:#49505c;line-height:1.65;">${intro}</p>
            <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto 16px;padding:12px 14px;">
              <tr>
                ${otpDigitsHtml}
              </tr>
            </table>
            <div style="margin:0 auto 18px;">
              <span style="display:inline-block;padding:9px 20px;background:#025e82;color:#ffffff;font-size:12px;font-weight:600;letter-spacing:2px;text-transform:uppercase;">
                OTP Code: ${params.otp}
              </span>
            </div>
            <p style="margin:0 0 18px;font-size:12px;color:#6c6b70;line-height:1.5;">
              This code expires in <strong style="color:#f88221;">${env.OTP_EXPIRY_MINUTES} minutes</strong>. Please do not share it with anyone.
            </p>
          </td>
        </tr>
        <tr>
          <td style="padding:16px 28px 20px;text-align:center;border-top:1px solid #dce3ee;">
            <p style="margin:0;font-size:11px;letter-spacing:1.2px;text-transform:uppercase;color:#6c6b70;">
              Saturn Light &copy; ${new Date().getFullYear()} &bull; Brightness For Today &amp; Tomorrow
            </p>
          </td>
        </tr>
      </table>
    </div>
  `;

  const text = `${heading}\n\nYour Saturn Light OTP is: ${params.otp}\nThis code expires in ${env.OTP_EXPIRY_MINUTES} minutes.`;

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
