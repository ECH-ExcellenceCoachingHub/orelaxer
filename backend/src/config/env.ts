import { z } from 'zod';

const csv = z
  .string()
  .default('')
  .transform((v) =>
    v
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  );

/** A rate from 0 to 1, e.g. 0.03 for 3%. */
const fraction = z.coerce.number().min(0).max(1).optional();

function paymentProvider(env: {
  NODE_ENV: string;
  PAYMENT_PROVIDER?: 'fake' | 'itecpay';
}): 'fake' | 'itecpay' {
  return (
    env.PAYMENT_PROVIDER ?? (env.NODE_ENV === 'production' ? 'itecpay' : 'fake')
  );
}

export const envSchema = z
  .object({
    NODE_ENV: z
      .enum(['development', 'test', 'production'])
      .default('development'),
    PORT: z.coerce.number().int().positive().default(4000),
    DATABASE_URL: z.string().url(),

    /** Browser origins allowed to call the API (comma separated). */
    CORS_ORIGINS: csv,

    /** Signs access tokens. At least 32 characters. */
    JWT_ACCESS_SECRET: z.string().min(32),
    ACCESS_TOKEN_TTL_SECONDS: z.coerce.number().int().positive().default(900),
    REFRESH_TOKEN_TTL_DAYS: z.coerce.number().int().positive().default(30),

    /** Keys the HMAC of stored one-time codes. At least 32 characters. */
    OTP_PEPPER: z.string().min(32),
    OTP_TTL_SECONDS: z.coerce.number().int().positive().default(300),
    OTP_MAX_ATTEMPTS: z.coerce.number().int().positive().default(5),
    /** Minimum wait before another code can be sent to the same phone. */
    OTP_RESEND_SECONDS: z.coerce.number().int().nonnegative().default(60),

    /**
     * How customers and drivers prove their phone number. "sms": the API sends
     * its own codes through SMS_PROVIDER. "firebase": Firebase Authentication
     * sends and checks the code, and the API accepts its ID token
     * (POST /v1/auth/firebase). Needs FIREBASE_PROJECT_ID.
     */
    SIGN_IN: z.enum(['sms', 'firebase']).default('sms'),
    /** The Firebase project whose ID tokens are accepted, e.g. "orelaxer". */
    FIREBASE_PROJECT_ID: z.string().min(1).optional(),
    /**
     * Push notifications (Firebase Cloud Messaging): the Firebase service
     * account key, as its JSON or that JSON in base64. Unset: pushes are only
     * logged and kept for the app's inbox.
     */
    FIREBASE_SERVICE_ACCOUNT: z.string().min(1).optional(),

    /**
     * Where text messages go (sign-in codes when SIGN_IN=sms, delivery and
     * weekly basket messages). "console" logs them and is refused in
     * production. "none" drops them. "pindo" sends them through Pindo
     * (pindo.io): needs PINDO_API_TOKEN and PINDO_SENDER.
     */
    SMS_PROVIDER: z.enum(['console', 'none', 'pindo']).default('console'),
    /** Pindo API token (Pindo dashboard). */
    PINDO_API_TOKEN: z.string().min(1).optional(),
    /**
     * Sender ID on customers' phones, up to 11 letters, approved by Pindo
     * first (e.g. SmartMarket). "PindoTest" works for testing.
     */
    PINDO_SENDER: z.string().min(1).max(11).optional(),
    PINDO_BASE_URL: z.string().url().default('https://api.pindo.io'),

    /**
     * Who collects payments. "fake" approves in development and tests (a payer
     * phone ending in 0 is declined) and is refused in production. When not
     * set: ITEC Pay in production, fake everywhere else, so a developer's
     * machine never charges real money by accident.
     */
    PAYMENT_PROVIDER: z.enum(['fake', 'itecpay']).optional(),
    ITECPAY_BASE_URL: z.string().url().default('https://pay.itecpay.rw'),
    /** ITEC Pay key for MTN MoMo. */
    ITECPAY_API_KEY_MOBILE_MONEY: z.string().min(1).optional(),
    ITECPAY_API_KEY_AIRTEL_MONEY: z.string().min(1).optional(),
    /** Accepted for later: card payments aren't offered yet. */
    ITECPAY_API_KEY_CARD: z.string().min(1).optional(),
    /**
     * Accepted for later. Callbacks are never trusted as they arrive: the API
     * re-checks every payment with ITEC Pay before changing its status.
     */
    ITECPAY_CALLBACK_SECRET: z.string().min(1).optional(),
    /** Where ITEC Pay should send callbacks: https://<api-host>/v1/payments/itecpay/callback */
    ITECPAY_CALLBACK_URL: z.string().url().optional(),
    /** ITEC Pay's fee per method as a fraction (0.03 = 3%). Recorded for reports; customers pay the order total. */
    ITECPAY_COMMISSION_DEFAULT: fraction,
    ITECPAY_COMMISSION_MTN_MOMO: fraction,
    ITECPAY_COMMISSION_AIRTEL_MONEY: fraction,
    ITECPAY_COMMISSION_CARD: fraction,
    /**
     * File storage (S3, served through CloudFront) for product photos and
     * proof of delivery. Set all of the access key, secret, region and bucket,
     * or none.
     */
    AWS_ACCESS_KEY_ID: z.string().min(1).optional(),
    AWS_SECRET_ACCESS_KEY: z.string().min(1).optional(),
    AWS_REGION: z.string().min(1).optional(),
    S3_BUCKET_NAME: z.string().min(1).optional(),
    S3_BUCKET_URL: z.string().url().optional(),
    CLOUDFRONT_URL: z.string().url().optional(),

    /** A payment still unconfirmed after this long is marked expired. */
    PAYMENT_PENDING_MINUTES: z.coerce.number().int().positive().default(15),

    /**
     * How often the repeating-basket job runs (orders at the edit deadline,
     * reminders, ends of pauses). 0 turns it off; trigger it with
     * POST /v1/admin/recurring/run instead.
     */
    RECURRING_RUN_SECONDS: z.coerce.number().int().nonnegative().default(60),

    /** Serve the API description at /docs. On by default outside production. */
    API_DOCS: z
      .enum(['on', 'off'])
      .optional()
      .transform((v) => (v === undefined ? undefined : v === 'on')),
  })
  .superRefine((env, ctx) => {
    const provider = paymentProvider(env);
    if (env.NODE_ENV === 'production' && env.SMS_PROVIDER === 'console') {
      ctx.addIssue({
        code: 'custom',
        path: ['SMS_PROVIDER'],
        message:
          'The console SMS provider prints sign-in codes to the log and cannot run in production.',
      });
    }
    if (
      env.SMS_PROVIDER === 'pindo' &&
      (!env.PINDO_API_TOKEN || !env.PINDO_SENDER)
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['SMS_PROVIDER'],
        message:
          'SMS_PROVIDER=pindo needs PINDO_API_TOKEN and PINDO_SENDER (a sender ID Pindo has approved).',
      });
    }
    if (env.SIGN_IN === 'sms' && env.SMS_PROVIDER === 'none') {
      ctx.addIssue({
        code: 'custom',
        path: ['SMS_PROVIDER'],
        message:
          'Nobody could sign in: SIGN_IN=sms needs an SMS provider. Use SIGN_IN=firebase, or another SMS_PROVIDER.',
      });
    }
    if (env.SIGN_IN === 'firebase' && !env.FIREBASE_PROJECT_ID) {
      ctx.addIssue({
        code: 'custom',
        path: ['FIREBASE_PROJECT_ID'],
        message: 'SIGN_IN=firebase needs FIREBASE_PROJECT_ID.',
      });
    }
    if (env.NODE_ENV === 'production' && provider === 'fake') {
      ctx.addIssue({
        code: 'custom',
        path: ['PAYMENT_PROVIDER'],
        message:
          'The fake payment provider approves every payment and cannot run in production.',
      });
    }
    if (
      provider === 'itecpay' &&
      !env.ITECPAY_API_KEY_MOBILE_MONEY &&
      !env.ITECPAY_API_KEY_AIRTEL_MONEY
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['ITECPAY_API_KEY_MOBILE_MONEY'],
        message:
          'ITEC Pay needs at least one API key (ITECPAY_API_KEY_MOBILE_MONEY or ITECPAY_API_KEY_AIRTEL_MONEY).',
      });
    }
    const storage = [
      'AWS_ACCESS_KEY_ID',
      'AWS_SECRET_ACCESS_KEY',
      'AWS_REGION',
      'S3_BUCKET_NAME',
    ] as const;
    const set = storage.filter((k) => env[k]);
    if (set.length > 0 && set.length < storage.length) {
      for (const k of storage.filter((k) => !env[k])) {
        ctx.addIssue({
          code: 'custom',
          path: [k],
          message: `File storage is half set up: add ${k}, or remove the other storage settings.`,
        });
      }
    }
  })
  .transform((env) => ({ ...env, PAYMENT_PROVIDER: paymentProvider(env) }));

export type Env = z.infer<typeof envSchema>;

export function validateEnv(raw: Record<string, unknown>): Env {
  const result = envSchema.safeParse(raw);
  if (!result.success) {
    const lines = result.error.issues.map(
      (i) => `  ${i.path.join('.') || '(root)'}: ${i.message}`,
    );
    throw new Error(`Invalid environment configuration:\n${lines.join('\n')}`);
  }
  return result.data;
}
