import { UnauthorizedException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { testConfig } from '../testing/test-config.js';
import {
  type FirebaseClaims,
  FirebaseTokenVerifier,
} from './firebase-token.verifier.js';

const NOW = Date.UTC(2026, 11, 29, 8, 0, 0);
const claims = (over: Partial<FirebaseClaims> = {}): FirebaseClaims => ({
  phone_number: '+250788123456',
  auth_time: NOW / 1000 - 30,
  firebase: { sign_in_provider: 'phone' },
  ...over,
});
const verifier = (result: FirebaseClaims | Error) =>
  new FirebaseTokenVerifier(testConfig(), () =>
    result instanceof Error ? Promise.reject(result) : Promise.resolve(result),
  );

describe('FirebaseTokenVerifier', () => {
  it('returns the phone number of a fresh phone sign-in', async () => {
    await expect(verifier(claims()).phoneOf('t', NOW)).resolves.toBe(
      '+250788123456',
    );
  });

  it.each([
    ['a token Firebase rejects', new Error('bad signature')],
    [
      'another sign-in method',
      claims({ firebase: { sign_in_provider: 'google.com' } }),
    ],
    ['no phone number', claims({ phone_number: undefined })],
    ['an old sign-in', claims({ auth_time: NOW / 1000 - 11 * 60 })],
  ])('refuses %s', async (_label, result) => {
    await expect(verifier(result).phoneOf('t', NOW)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });
});
