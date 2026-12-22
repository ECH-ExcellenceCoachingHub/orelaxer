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

    /** Where sign-in codes go. "console" logs them and is refused in production. */
    SMS_PROVIDER: z.enum(['console']).default('console'),

    /**
     * Who collects payments. "fake" approves in development and tests (a payer
     * phone ending in 0 is declined) and is refused in production.
     */
    PAYMENT_PROVIDER: z.enum(['fake', 'itecpay']).default('fake'),
    ITECPAY_BASE_URL: z.string().url().default('https://pay.itecpay.rw'),
    ITECPAY_KEY_MTN: z.string().min(1).optional(),
    ITECPAY_KEY_AIRTEL: z.string().min(1).optional(),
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
    if (env.NODE_ENV === 'production' && env.SMS_PROVIDER === 'console') {
      ctx.addIssue({
        code: 'custom',
        path: ['SMS_PROVIDER'],
        message:
          'The console SMS provider prints sign-in codes to the log and cannot run in production.',
      });
    }
    if (env.NODE_ENV === 'production' && env.PAYMENT_PROVIDER === 'fake') {
      ctx.addIssue({
        code: 'custom',
        path: ['PAYMENT_PROVIDER'],
        message:
          'The fake payment provider approves every payment and cannot run in production.',
      });
    }
    if (
      env.PAYMENT_PROVIDER === 'itecpay' &&
      !env.ITECPAY_KEY_MTN &&
      !env.ITECPAY_KEY_AIRTEL
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['ITECPAY_KEY_MTN'],
        message:
          'ITEC Pay needs at least one API key (ITECPAY_KEY_MTN or ITECPAY_KEY_AIRTEL).',
      });
    }
  });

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
