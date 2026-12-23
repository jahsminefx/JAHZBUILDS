import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from server directory (dev fallback; Dokku/Docker injects process.env directly)
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const nodeEnv = process.env.NODE_ENV || 'development';
const rawClientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
const rawApiUrl = process.env.API_URL || (nodeEnv === 'production' ? rawClientUrl : 'http://localhost:5000');

function normalizeR2AccountId(raw = '') {
  const trimmed = String(raw).trim();
  if (!trimmed) return '';
  const withoutProtocol = trimmed.replace(/^https?:\/\//i, '');
  const host = withoutProtocol.split('/')[0];
  return host.replace(/\.[a-z0-9-]+\.r2\.cloudflarestorage\.com$/i, '').replace(/\.r2\.cloudflarestorage\.com$/i, '');
}

function normalizeR2PublicUrl(raw = '') {
  const trimmed = String(raw).trim().replace(/\/$/, '');
  if (!trimmed) return '';
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

export const env = {
  NODE_ENV: nodeEnv,
  PORT: parseInt(process.env.PORT || '5000', 10),
  TRUST_PROXY: parseInt(process.env.TRUST_PROXY || '1', 10),
  CLIENT_URL: rawClientUrl.replace(/\/$/, ''),
  API_URL: rawApiUrl.replace(/\/$/, ''),
  CORS_ORIGINS: (process.env.CORS_ORIGINS || '')
    .split(',')
    .map((origin) => origin.trim().replace(/\/$/, ''))
    .filter(Boolean),
  DATABASE_URL: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/jahzbuilds_dev?schema=public',
  REDIS_URL: process.env.REDIS_URL || (nodeEnv === 'development' ? 'redis://127.0.0.1:6379' : ''),
  JWT_SECRET: process.env.JWT_SECRET || 'dev_secret_key_change_in_production_min_32_characters',
  COOKIE_DOMAIN: process.env.COOKIE_DOMAIN || undefined,
  COOKIE_SECURE: process.env.COOKIE_SECURE === undefined ? undefined : process.env.COOKIE_SECURE === 'true',
  RUN_EMBEDDED_WORKER: process.env.RUN_EMBEDDED_WORKER === 'true',

  // Local Uploads Storage (can point to Dokku persistent storage mount in production)
  UPLOADS_DIR: process.env.UPLOADS_DIR || path.resolve(__dirname, '../../public/uploads'),

  // Media Provider ('r2' | 'cloudflare_images' | 'cloudinary' | 'local' | '' auto-detect)
  MEDIA_PROVIDER: (process.env.MEDIA_PROVIDER || '').trim().toLowerCase(),

  // Cloudflare R2 (S3-compatible object storage)
  R2_ACCOUNT_ID: normalizeR2AccountId(process.env.R2_ACCOUNT_ID),
  R2_ACCESS_KEY_ID: process.env.R2_ACCESS_KEY_ID || '',
  R2_SECRET_ACCESS_KEY: process.env.R2_SECRET_ACCESS_KEY || '',
  R2_BUCKET_NAME: process.env.R2_BUCKET_NAME || '',
  R2_PUBLIC_URL: normalizeR2PublicUrl(process.env.R2_PUBLIC_URL),

  // Cloudflare Images (optional direct CDN upload)
  CLOUDFLARE_ACCOUNT_ID: process.env.CLOUDFLARE_ACCOUNT_ID || '',
  CLOUDFLARE_IMAGES_API_TOKEN: process.env.CLOUDFLARE_IMAGES_API_TOKEN || '',
  CLOUDFLARE_IMAGES_VARIANT: process.env.CLOUDFLARE_IMAGES_VARIANT || 'public',

  // Cloudinary (legacy/optional)
  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME || '',
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY || '',
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET || '',

  // Brevo
  BREVO_API_KEY: process.env.BREVO_API_KEY || '',
  BREVO_SENDER_EMAIL: process.env.BREVO_SENDER_EMAIL || 'notifications@jahzbuilds.com',
  BREVO_SENDER_NAME: process.env.BREVO_SENDER_NAME || 'JahzBuilds',
  ADMIN_NOTIFICATION_EMAIL: process.env.ADMIN_NOTIFICATION_EMAIL || 'jahsmine@example.com',

  // Optional SEO verification
  GOOGLE_SITE_VERIFICATION: process.env.GOOGLE_SITE_VERIFICATION || ''
};

const INSECURE_JWT_DEFAULTS = new Set([
  'dev_secret_key_change_in_production_min_32_characters',
  'jahzbuilds_super_secure_jwt_secret_dev_key_at_least_32_chars'
]);

/**
 * Validate critical environment configuration on startup.
 * Fails fast in production when required secrets are missing or unsafe.
 */
export function validateEnv() {
  if (env.NODE_ENV !== 'production') {
    return;
  }

  if (!process.env.DATABASE_URL) {
    throw new Error('Production startup aborted: DATABASE_URL environment variable is required.');
  }

  const secret = process.env.JWT_SECRET || '';
  if (
    !secret ||
    secret.length < 32 ||
    secret.startsWith('dev_secret') ||
    INSECURE_JWT_DEFAULTS.has(secret)
  ) {
    throw new Error(
      'Production startup aborted: JWT_SECRET must be at least 32 characters and must not use a development default.'
    );
  }

  if (!env.BREVO_API_KEY || env.BREVO_API_KEY.includes('your_brevo')) {
    console.warn('⚠️ Notice: BREVO_API_KEY is not configured. Outbound emails will be logged to stdout.');
  }

  if (!env.REDIS_URL) {
    console.warn('⚠️ Notice: REDIS_URL is not configured. Inquiries will use direct async email fallback.');
  }

  const hasR2 = Boolean(env.R2_ACCOUNT_ID && env.R2_ACCESS_KEY_ID && env.R2_SECRET_ACCESS_KEY && env.R2_BUCKET_NAME && env.R2_PUBLIC_URL);
  const hasCfImages = Boolean(env.CLOUDFLARE_ACCOUNT_ID && env.CLOUDFLARE_IMAGES_API_TOKEN);
  const hasCloudinary = Boolean(env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET);

  if (!hasR2 && !hasCfImages && !hasCloudinary) {
    console.warn(
      `⚠️ Notice: No cloud media provider configured (R2/Cloudflare Images/Cloudinary). Uploads will be saved to ${env.UPLOADS_DIR}. Mount Dokku persistent storage at that path or set R2_* / CLOUDFLARE_* credentials.`
    );
  }
}
