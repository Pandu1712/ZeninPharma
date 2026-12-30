import dotenv from 'dotenv';

dotenv.config();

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
  const port = Number(source.PORT || 5000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    errors.push('PORT must be a valid TCP port between 1 and 65535.');
  }

  const clientUrl = source.CLIENT_URL || 'http://localhost:5173';
  try {
    new URL(clientUrl);
  } catch {
    errors.push('CLIENT_URL must be a valid URL.');
  }

  const hasDatabaseUrl = Boolean(source.DATABASE_URL && source.DATABASE_URL.trim());
  const hasManualDb = Boolean(source.DB_USER && source.DB_NAME);

  if (source.NODE_ENV === 'production' && !hasDatabaseUrl && !hasManualDb) {
    errors.push('Production requires either DATABASE_URL or DB_USER + DB_NAME.');
  }

  if (source.NODE_ENV === 'production' && (!source.JWT_SECRET || source.JWT_SECRET.length < 32)) {
    errors.push('Production requires a strong JWT_SECRET (at least 32 characters).');
  }

  if (errors.length > 0) {
    throw new Error(`Environment validation failed: ${errors.join(' ')}`);
  }

  const nodeEnv = source.NODE_ENV || 'development';
  const isProd = nodeEnv === 'production';

  return {
    nodeEnv,
    isProd,
    port,
    clientUrl,
    jwt: {
      secret: source.JWT_SECRET || 'dev-only-zenin-jwt-secret-change-in-production',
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
