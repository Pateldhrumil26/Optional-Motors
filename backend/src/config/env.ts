import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  MONGO_URI: z.string().min(1).default('mongodb://127.0.0.1:27017/optional-motors'),
  JWT_SECRET: z
    .string()
    .min(16)
    .default('optional-motors-dev-jwt-secret-change-in-prod-32chars'),
  JWT_REFRESH_SECRET: z
    .string()
    .min(16)
    .default('optional-motors-dev-refresh-secret-change-in-prod-32chars'),
  JWT_ACCESS_EXPIRATION_MINUTES: z.coerce.number().int().positive().default(60),
  JWT_REFRESH_EXPIRATION_DAYS: z.coerce.number().int().positive().default(30),
  ADMIN_SEED_NAME: z.string().default('Optional Motors Admin'),
  ADMIN_SEED_EMAIL: z.string().email().default('admin@gmail.com'),
  ADMIN_SEED_PASSWORD: z.string().min(6).default('123456'),
  RAZORPAY_KEY_ID: z.string().default('rzp_test_optionalmotors'),
  RAZORPAY_KEY_SECRET: z.string().default('rzp_test_secret_optionalmotors_dev'),
  CORS_ORIGIN: z
    .string()
    .default('http://localhost:5174,http://127.0.0.1:5174')
    .transform((val) =>
      val
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    ),
  FRONTEND_URL: z.string().default('http://localhost:5174'),
  API_PREFIX: z.string().default('/api/v1'),
  SMTP_HOST: z.string().default('smtp.gmail.com'),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_USER: z.string().default(''),
  SMTP_PASS: z.string().default(''),
  SMTP_FROM: z.string().default('Optional Motors <noreply@optionalmotors.in>'),
  OTP_EXPIRY_MINUTES: z.coerce.number().int().positive().default(5),
  OTP_MAX_ATTEMPTS: z.coerce.number().int().positive().default(5),
  OTP_RESEND_COOLDOWN_SECONDS: z.coerce.number().int().positive().default(60),
  SHIPROCKET_BASE_URL: z
    .string()
    .default('https://apiv2.shiprocket.in/v1/external'),
  SHIPROCKET_EMAIL: z.string().default(''),
  SHIPROCKET_PASSWORD: z.string().default(''),
  SHIPROCKET_PICKUP_LOCATION: z.string().default('Primary'),
  SHIPROCKET_PICKUP_PINCODE: z.string().default(''),
  SHIPROCKET_WEBHOOK_SECRET: z.string().default(''),
  SHIPROCKET_TEST_MODE: z.enum(['true', 'false']).optional().default('false'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
