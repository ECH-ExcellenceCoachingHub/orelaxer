import { validateEnv } from './env.js';
import { TEST_ENV } from '../testing/test-config.js';

describe('validateEnv', () => {
  it('accepts a complete configuration and applies defaults', () => {
    const env = validateEnv({
      ...TEST_ENV,
      CORS_ORIGINS: 'http://a.test, http://b.test',
    });
    expect(env.PORT).toBe(4000);
    expect(env.ACCESS_TOKEN_TTL_SECONDS).toBe(900);
    expect(env.CORS_ORIGINS).toEqual(['http://a.test', 'http://b.test']);
  });

  it('rejects short secrets', () => {
    expect(() =>
      validateEnv({ ...TEST_ENV, JWT_ACCESS_SECRET: 'short' }),
    ).toThrow(/JWT_ACCESS_SECRET/);
  });

  it('refuses to print sign-in codes to the log in production', () => {
    expect(() => validateEnv({ ...TEST_ENV, NODE_ENV: 'production' })).toThrow(
      /SMS_PROVIDER/,
    );
  });
});
