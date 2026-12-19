import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  MONGODB_URI: z.string().min(1, 'MONGODB_URI is required'),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  JWT_EXPIRES_IN: z.string().default('8h'),
  CLIENT_ORIGINS: z.string().default('http://localhost:5173'),
  COOKIE_SECURE: z.string().default('false'),
  INBOUND_EMAIL_SECRET: z.string().min(24, 'INBOUND_EMAIL_SECRET must be at least 24 characters'),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_SECURE: z.string().default('false'),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  MAIL_FROM: z.string().default('Nexus Tickety <support@example.com>'),
  MANAGER_ALERT_EMAIL: z.string().default(''),
  BOOTSTRAP_ADMIN_NAME: z.string().default('Nexus Admin'),
  BOOTSTRAP_ADMIN_EMAIL: z.string().default(''),
  BOOTSTRAP_ADMIN_PASSWORD: z.string().default('')
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  throw new Error(`Invalid environment configuration: ${parsed.error.issues.map((issue) => issue.message).join('; ')}`);
}

export const env = {
  ...parsed.data,
  isProduction: parsed.data.NODE_ENV === 'production',
  origins: parsed.data.CLIENT_ORIGINS.split(',').map((origin) => origin.trim()).filter(Boolean),
  cookieSecure: parsed.data.COOKIE_SECURE === 'true',
  smtpSecure: parsed.data.SMTP_SECURE === 'true'
};

if (Boolean(env.BOOTSTRAP_ADMIN_EMAIL) !== Boolean(env.BOOTSTRAP_ADMIN_PASSWORD)) {
  throw new Error('Set both BOOTSTRAP_ADMIN_EMAIL and BOOTSTRAP_ADMIN_PASSWORD, or leave both empty');
}
if (env.BOOTSTRAP_ADMIN_EMAIL && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(env.BOOTSTRAP_ADMIN_EMAIL)) {
  throw new Error('BOOTSTRAP_ADMIN_EMAIL must be a valid email address');
}
if (env.MANAGER_ALERT_EMAIL && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(env.MANAGER_ALERT_EMAIL)) {
  throw new Error('MANAGER_ALERT_EMAIL must be a valid email address');
}
if (env.BOOTSTRAP_ADMIN_PASSWORD && env.BOOTSTRAP_ADMIN_PASSWORD.length < 12) {
  throw new Error('BOOTSTRAP_ADMIN_PASSWORD must be at least 12 characters');
}
