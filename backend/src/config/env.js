import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load root .env (if present) and backend/.env (Hostinger injects process.env directly)
dotenv.config();
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

/**
 * Normalizes Hostinger local DB host to 127.0.0.1 to avoid IPv6/socket issues.
 */
function normalizeDbHost(host) {
  if (!host || host.trim().toLowerCase() === 'localhost') {
    return '127.0.0.1';
  }
  return host.trim();
}

/**
 * Validates required environment configuration without exposing secrets.
 */
export function validateEnv(source = process.env) {
  const errors = [];
  const warnings = [];
  const port = Number(source.PORT || 5000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    errors.push('PORT must be a valid TCP port between 1 and 65535.');
  }

  let clientUrl = source.CLIENT_URL || 'http://localhost:5173';
  try {
    new URL(clientUrl);
  } catch {
    warnings.push('CLIENT_URL is invalid; falling back to http://localhost:5173.');
    clientUrl = 'http://localhost:5173';
  }

  const hasDatabaseUrl = Boolean(source.DATABASE_URL && source.DATABASE_URL.trim());
  const hasManualDb = Boolean(source.DB_USER && source.DB_NAME);

  if (source.NODE_ENV === 'production' && !hasDatabaseUrl && !hasManualDb) {
    warnings.push('Production DB credentials are not set yet (set DATABASE_URL or DB_USER + DB_NAME).');
  }

  const hasStrongJwt = Boolean(source.JWT_SECRET && source.JWT_SECRET.length >= 32);
  if (source.NODE_ENV === 'production' && !hasStrongJwt) {
    warnings.push('JWT_SECRET is missing or shorter than 32 chars; using an ephemeral secret until configured.');
  }

  if (errors.length > 0) {
    throw new Error(`Environment validation failed: ${errors.join(' ')}`);
  }

  if (warnings.length > 0 && source === process.env) {
    for (const warning of warnings) {
      console.warn(`[ENV WARNING] ${warning}`);
    }
  }

  const nodeEnv = source.NODE_ENV || 'development';
  const isProd = nodeEnv === 'production';

  return {
    nodeEnv,
    isProd,
    port,
    clientUrl,
    jwt: {
      secret:
        source.JWT_SECRET ||
        (isProd ? crypto.randomBytes(48).toString('hex') : 'dev-only-zenin-jwt-secret-change-in-production'),
      expiresIn: source.JWT_EXPIRES_IN || '7d',
    },
    cookie: {
      authCookieName: 'zenin_token',
      csrfCookieName: 'zenin_csrf',
      secure: isProd,
      sameSite: isProd ? 'strict' : 'lax',
      maxAgeMs: 7 * 24 * 60 * 60 * 1000,
    },
    bcryptRounds: Number(source.BCRYPT_ROUNDS) || 12,
    razorpay: {
      keyId: source.RAZORPAY_KEY_ID || '',
      keySecret: source.RAZORPAY_KEY_SECRET || '',
      webhookSecret: source.RAZORPAY_WEBHOOK_SECRET || '',
    },
    shiprocket: {
      email: source.SHIPROCKET_EMAIL || '',
      password: source.SHIPROCKET_PASSWORD || '',
      webhookToken: source.SHIPROCKET_WEBHOOK_TOKEN || '',
      pickupPincode: source.SHIPROCKET_PICKUP_PINCODE || '500001',
      baseUrl: source.SHIPROCKET_BASE_URL || 'https://apiv2.shiprocket.in',
    },
    cloudinary: {
      cloudName: source.CLOUDINARY_CLOUD_NAME || '',
      apiKey: source.CLOUDINARY_API_KEY || '',
      apiSecret: source.CLOUDINARY_API_SECRET || '',
    },
    smtp: {
      host: source.SMTP_HOST || '',
      port: Number(source.SMTP_PORT) || 465,
      secure: String(source.SMTP_SECURE || 'true') === 'true',
      user: source.SMTP_USER || '',
      pass: source.SMTP_PASS || '',
      from: source.SMTP_FROM || 'Zenin Pharmaceuticals <support@zeninpharma.com>',
    },
    whatsapp: {
      apiVersion: source.WHATSAPP_API_VERSION || 'v21.0',
      phoneNumberId: source.WHATSAPP_PHONE_NUMBER_ID || '',
      accessToken: source.WHATSAPP_ACCESS_TOKEN || '',
      businessNumber: source.WHATSAPP_BUSINESS_NUMBER || '919000000000',
    },
    enableCronJobs: String(source.ENABLE_CRON_JOBS || 'false') === 'true',
    db: {
      databaseUrl: source.DATABASE_URL ? source.DATABASE_URL.trim() : '',
      host: normalizeDbHost(source.DB_HOST),
      port: Number(source.DB_PORT) || 3306,
      database: source.DB_NAME || 'zenin_pharma',
      user: source.DB_USER || '',
      password: source.DB_PASSWORD || '',
      connectionLimit: Number(source.DB_CONNECTION_LIMIT) || 10,
    },
  };
}

const env = validateEnv(process.env);

export default env;
