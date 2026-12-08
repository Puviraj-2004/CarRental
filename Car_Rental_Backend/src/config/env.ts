interface EnvRule {
  key: string;
  required: boolean;
  requiredInProd?: boolean;
  warnIfMissing?: boolean;
  description: string;
}

const rules: EnvRule[] = [
  { key: 'DATABASE_URL',    required: true, description: 'PostgreSQL connection string' },
  { key: 'JWT_SECRET',      required: true, description: 'JWT signing secret (min 32 chars)' },
  { key: 'SEED_ADMIN_EMAIL',    required: true, description: 'Admin email for seeding' },
  { key: 'SEED_ADMIN_PASSWORD', required: true, description: 'Admin password for seeding' },

  { key: 'COMPANY_NAME',    required: true, description: 'Company display name' },
  { key: 'COMPANY_EMAIL',   required: true, description: 'Company contact email' },

  { key: 'FRONTEND_URL', required: false, requiredInProd: true, description: 'Frontend origin for CORS' },
  { key: 'RESEND_API_KEY', required: false, requiredInProd: false, description: 'Resend API key for transactional email' },

  { key: 'REDIS_URL',  required: false, description: 'Redis connection URL (alternative to REDIS_HOST)' },
  { key: 'REDIS_HOST', required: false, description: 'Redis host (alternative to REDIS_URL)' },

  { key: 'STRIPE_SECRET_KEY',     required: false, requiredInProd: false, warnIfMissing: true, description: 'Stripe secret key (payments disabled if absent)' },
  { key: 'STRIPE_WEBHOOK_SECRET', required: false, requiredInProd: false, warnIfMissing: true, description: 'Stripe webhook secret (webhook disabled if absent)' },
  { key: 'R2_ACCOUNT_ID', required: false, warnIfMissing: true, description: 'Cloudflare R2 account ID (private storage disabled if absent)' },
  { key: 'R2_ACCESS_KEY_ID', required: false, warnIfMissing: true, description: 'Cloudflare R2 access key ID' },
  { key: 'R2_SECRET_ACCESS_KEY', required: false, warnIfMissing: true, description: 'Cloudflare R2 secret access key' },
  { key: 'R2_DOCUMENTS_BUCKET', required: false, warnIfMissing: true, description: 'Private R2 documents bucket' },
  { key: 'GOOGLE_DOCUMENT_AI_PROJECT_ID', required: false, warnIfMissing: true, description: 'Google Document AI EU project ID (OCR disabled if absent)' },
  { key: 'METRICS_TOKEN', required: false, requiredInProd: true, description: 'Token protecting production metrics' },
];

export function validateEnv(): void {
  const isProduction = process.env.NODE_ENV === 'production';
  const mailTransport = (process.env.MAIL_TRANSPORT || 'resend').trim().toLowerCase();
  const errors: string[] = [];
  const warnings: string[] = [];

  for (const rule of rules) {
    const value = (process.env[rule.key] || '').trim();
    const isMissing = !value;

    if (rule.key === 'RESEND_API_KEY' && mailTransport === 'smtp') continue;
    if (rule.required && isMissing) {
      errors.push(`  ✖ ${rule.key} — ${rule.description}`);
    } else if (rule.requiredInProd && isProduction && isMissing) {
      errors.push(`  ✖ ${rule.key} — ${rule.description} (required in production)`);
    } else if (rule.warnIfMissing && !isProduction && isMissing) {
      warnings.push(`  ⚠ ${rule.key} — ${rule.description}`);
    }
  }

  if (isProduction) {
    const hasRedis =
      (process.env.REDIS_URL || '').trim() ||
      (process.env.REDIS_HOST || '').trim();
    if (!hasRedis) {
      errors.push('  ✖ REDIS_URL or REDIS_HOST — required in production for rate limiting and CSRF');
    }
    if (!(process.env.FRONTEND_URL || '').trim().startsWith('https://')) {
      errors.push('  ✖ FRONTEND_URL — must use HTTPS in production');
    }
    if ((process.env.REQUIRE_PAYMENTS || '').trim().toLowerCase() === 'true') {
      if (!(process.env.STRIPE_SECRET_KEY || '').trim()) errors.push('  ✖ STRIPE_SECRET_KEY — required when REQUIRE_PAYMENTS=true');
      if (!(process.env.STRIPE_WEBHOOK_SECRET || '').trim()) errors.push('  ✖ STRIPE_WEBHOOK_SECRET — required when REQUIRE_PAYMENTS=true');
    }
  }

  const jwtSecret = (process.env.JWT_SECRET || '').trim();
  if (jwtSecret && jwtSecret.length < 32) {
    errors.push('  ✖ JWT_SECRET — must be at least 32 characters');
  }

  const taxRateRaw = (process.env.APP_TAX_RATE || '0.20').trim();
  const taxRate = Number(taxRateRaw);
  if (!Number.isFinite(taxRate) || taxRate < 0 || taxRate > 1) {
    errors.push('  ✖ APP_TAX_RATE — must be a decimal between 0 and 1, for example 0.20 for 20% VAT');
  }

  if (!['resend', 'smtp'].includes(mailTransport)) {
    errors.push('  ✖ MAIL_TRANSPORT — must be either resend or smtp');
  }
  if (mailTransport === 'smtp' && !(process.env.SMTP_HOST || '').trim()) {
    errors.push('  ✖ SMTP_HOST — required when MAIL_TRANSPORT=smtp');
  }

  if (warnings.length > 0) {
    console.warn('┌─────────────────────────────────────────────┐');
    console.warn('│  ENV WARNINGS — optional features not set   │');
    console.warn('└─────────────────────────────────────────────┘');
    warnings.forEach((w) => console.warn(w));
    console.warn('');
  }

  if (errors.length > 0) {
    console.error('┌─────────────────────────────────────────────┐');
    console.error('│  FATAL: Missing required environment vars   │');
    console.error('└─────────────────────────────────────────────┘');
    errors.forEach((e) => console.error(e));
    console.error('');
    process.exit(1);
  }

  console.log('✅ Environment variables validated');
}

export const env = {
  nodeEnv:     (process.env.NODE_ENV || 'development') as 'development' | 'production' | 'test',
  port:        parseInt(process.env.PORT || '4000', 10),
  frontendUrl: (process.env.FRONTEND_URL || 'http://localhost:3000').trim(),
  backendUrl:  (process.env.BACKEND_URL  || 'http://localhost:4000').trim(),
  logLevel:    process.env.LOG_LEVEL || 'debug',
  metricsToken: (process.env.METRICS_TOKEN || '').trim(),

  appTimezone: (process.env.APP_TIMEZONE || 'Europe/Paris').trim(),
  appLocale:   (process.env.APP_LOCALE   || 'fr-FR').trim(),
  appCurrency: (process.env.APP_CURRENCY || 'EUR').trim(),
  appTaxRate:  parseFloat(process.env.APP_TAX_RATE || '0.20'),

  companyName:    (process.env.COMPANY_NAME    || '').trim(),
  companyEmail:   (process.env.COMPANY_EMAIL   || '').trim(),

  databaseUrl: process.env.DATABASE_URL || '',
  seedAdminEmail:    (process.env.SEED_ADMIN_EMAIL    || '').trim(),
  seedAdminPassword: (process.env.SEED_ADMIN_PASSWORD || '').trim(),

  jwtSecret: (process.env.JWT_SECRET || '').trim(),

  redisUrl:      (process.env.REDIS_URL      || '').trim(),
  redisHost:     (process.env.REDIS_HOST     || '').trim(),
  redisPort:     parseInt(process.env.REDIS_PORT     || '6379', 10),
  redisPassword: (process.env.REDIS_PASSWORD || '').trim(),

  r2AccountId:        (process.env.R2_ACCOUNT_ID || '').trim(),
  r2AccessKeyId:      (process.env.R2_ACCESS_KEY_ID || '').trim(),
  r2SecretAccessKey:  (process.env.R2_SECRET_ACCESS_KEY || '').trim(),
  r2DocumentsBucket:  (process.env.R2_DOCUMENTS_BUCKET || '').trim(),
  r2PublicBucket:     (process.env.R2_PUBLIC_BUCKET || '').trim(),
  r2PublicBaseUrl:    (process.env.R2_PUBLIC_BASE_URL || '').replace(/\/$/, '').trim(),
  r2SignedUrlTtlSeconds: parseInt(process.env.R2_SIGNED_URL_TTL_SECONDS || '300', 10),

  stripeSecretKey:     (process.env.STRIPE_SECRET_KEY     || '').trim(),
  stripeWebhookSecret: (process.env.STRIPE_WEBHOOK_SECRET || '').trim(),

  resendApiKey: (process.env.RESEND_API_KEY || '').trim(),
  resendFrom:   (process.env.RESEND_FROM || 'onboarding@resend.dev').trim(),
  mailTransport: (process.env.MAIL_TRANSPORT || 'resend').trim().toLowerCase() as 'resend' | 'smtp',
  smtpHost:      (process.env.SMTP_HOST || '').trim(),
  smtpPort:      parseInt(process.env.SMTP_PORT || '587', 10),
  smtpSecure:    (process.env.SMTP_SECURE || 'false').trim().toLowerCase() === 'true',
  mailFrom:      (process.env.MAIL_FROM || process.env.RESEND_FROM || 'onboarding@resend.dev').trim(),

  googleDocumentAiProjectId: (process.env.GOOGLE_DOCUMENT_AI_PROJECT_ID || '').trim(),
  googleDocumentAiLocation: (process.env.GOOGLE_DOCUMENT_AI_LOCATION || 'eu').trim(),
  googleDocumentAiProcessorId: (process.env.GOOGLE_DOCUMENT_AI_PROCESSOR_ID || '').trim(),
  googleDocumentAiServiceAccountBase64: (process.env.GOOGLE_DOCUMENT_AI_SERVICE_ACCOUNT_JSON_BASE64 || '').trim(),
    // Booking timing
  reservationHoldMinutes:         parseInt(process.env.RESERVATION_HOLD_MINUTES          || '60',   10),
  paymentExpiryHours:             parseInt(process.env.PAYMENT_EXPIRY_HOURS              || '24',   10),
  cancellationWindowHours:        parseInt(process.env.CANCELLATION_WINDOW_HOURS         || '24',   10),

  // Refund policy
  fullRefundMinHours:             parseInt(process.env.FULL_REFUND_MIN_HOURS             || '72',   10),
  partialRefundMinHours:          parseInt(process.env.PARTIAL_REFUND_MIN_HOURS          || '24',   10),
  partialRefundPct:               parseFloat(process.env.PARTIAL_REFUND_PCT              || '0.80'),

} as const;

export type Env = typeof env;
