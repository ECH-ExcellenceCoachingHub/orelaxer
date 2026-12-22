import type { AppConfig } from '../config/app-config.service.js';
import { validateEnv, type Env } from '../config/env.js';

export const TEST_ENV = {
  NODE_ENV: 'test',
  DATABASE_URL: 'postgresql://test:test@localhost:5432/orelaxer_test',
  JWT_ACCESS_SECRET: 'test-access-secret-at-least-32-characters!!',
  OTP_PEPPER: 'test-otp-pepper-at-least-32-characters-long!!',
  OTP_RESEND_SECONDS: '0',
  RECURRING_RUN_SECONDS: '0',
} as const;

/** A real AppConfig shape backed by validated test values. */
export function testConfig(
  overrides: Partial<Record<keyof Env, string>> = {},
): AppConfig {
  const env = validateEnv({ ...TEST_ENV, ...overrides });
  return {
    get: <K extends keyof Env>(key: K) => env[key],
    isProduction: env.NODE_ENV === 'production',
  } as AppConfig;
}
