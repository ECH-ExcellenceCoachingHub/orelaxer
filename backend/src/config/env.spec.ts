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

  it('signs in with Firebase in production without an SMS company', () => {
    const env = validateEnv({
      ...TEST_ENV,
      NODE_ENV: 'production',
      SIGN_IN: 'firebase',
      FIREBASE_PROJECT_ID: 'orelaxer',
      SMS_PROVIDER: 'none',
      PAYMENT_PROVIDER: 'itecpay',
      ITECPAY_API_KEY_MOBILE_MONEY: 'k',
    });
    expect(env.SIGN_IN).toBe('firebase');
  });

  it('needs the Firebase project for Firebase sign-in', () => {
    expect(() => validateEnv({ ...TEST_ENV, SIGN_IN: 'firebase' })).toThrow(
      /FIREBASE_PROJECT_ID/,
    );
  });

  it('refuses SMS sign-in with no SMS provider', () => {
    expect(() => validateEnv({ ...TEST_ENV, SMS_PROVIDER: 'none' })).toThrow(
      /SMS_PROVIDER/,
    );
  });

  it('uses fake payments outside production unless told otherwise', () => {
    expect(
      validateEnv({ ...TEST_ENV, NODE_ENV: 'development' }).PAYMENT_PROVIDER,
    ).toBe('fake');
    expect(
      validateEnv({
        ...TEST_ENV,
        PAYMENT_PROVIDER: 'itecpay',
        ITECPAY_API_KEY_MOBILE_MONEY: 'k',
      }).PAYMENT_PROVIDER,
    ).toBe('itecpay');
  });

  it('defaults to ITEC Pay in production and needs a key for it', () => {
    expect(() => validateEnv({ ...TEST_ENV, NODE_ENV: 'production' })).toThrow(
      /ITECPAY_API_KEY_MOBILE_MONEY/,
    );
  });

  it('reads the ITEC Pay keys and commission rates', () => {
    const env = validateEnv({
      ...TEST_ENV,
      PAYMENT_PROVIDER: 'itecpay',
      ITECPAY_API_KEY_MOBILE_MONEY: 'mtn',
      ITECPAY_API_KEY_AIRTEL_MONEY: 'airtel',
      ITECPAY_COMMISSION_MTN_MOMO: '0.03',
      ITECPAY_COMMISSION_CARD: '0.035',
    });
    expect(env.ITECPAY_API_KEY_AIRTEL_MONEY).toBe('airtel');
    expect(env.ITECPAY_COMMISSION_MTN_MOMO).toBe(0.03);
    expect(env.ITECPAY_COMMISSION_CARD).toBe(0.035);
    expect(() =>
      validateEnv({ ...TEST_ENV, ITECPAY_COMMISSION_DEFAULT: '3' }),
    ).toThrow(/ITECPAY_COMMISSION_DEFAULT/);
  });

  it('refuses half-configured file storage', () => {
    expect(() =>
      validateEnv({
        ...TEST_ENV,
        AWS_ACCESS_KEY_ID: 'AKIA',
        AWS_REGION: 'eu-north-1',
      }),
    ).toThrow(/AWS_SECRET_ACCESS_KEY[\s\S]*S3_BUCKET_NAME/);
    const env = validateEnv({
      ...TEST_ENV,
      AWS_ACCESS_KEY_ID: 'AKIA',
      AWS_SECRET_ACCESS_KEY: 'secret',
      AWS_REGION: 'eu-north-1',
      S3_BUCKET_NAME: 'bucket',
      CLOUDFRONT_URL: 'https://d1.cloudfront.net',
    });
    expect(env.S3_BUCKET_NAME).toBe('bucket');
  });

  it('sends texts through Pindo in production once it has a token and sender', () => {
    expect(() =>
      validateEnv({
        ...TEST_ENV,
        NODE_ENV: 'production',
        SMS_PROVIDER: 'pindo',
      }),
    ).toThrow(/PINDO_API_TOKEN/);
    const env = validateEnv({
      ...TEST_ENV,
      NODE_ENV: 'production',
      SMS_PROVIDER: 'pindo',
      PINDO_API_TOKEN: 'token',
      PINDO_SENDER: 'SmartMarket',
      PAYMENT_PROVIDER: 'itecpay',
      ITECPAY_API_KEY_MOBILE_MONEY: 'k',
    });
    expect(env.PINDO_BASE_URL).toBe('https://api.pindo.io');
  });
});
