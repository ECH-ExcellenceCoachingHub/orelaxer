import { Logger, UnauthorizedException } from '@nestjs/common';
import { getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { AppConfig } from '../config/app-config.service.js';

export const FIREBASE_SIGN_IN_FAILED =
  'That sign-in has expired or could not be checked. Request a new code.';

/** A sign-in must have happened this recently for its token to start a session. */
export const FRESH_SIGN_IN_SECONDS = 10 * 60;

/** The parts of a Firebase ID token this API relies on. */
export interface FirebaseClaims {
  phone_number?: string;
  auth_time: number;
  firebase: { sign_in_provider: string };
}

type VerifyIdToken = (idToken: string) => Promise<FirebaseClaims>;

/**
 * Checks a Firebase ID token from phone sign-in (signature, project, expiry,
 * via firebase-admin) and returns the verified phone number in E.164.
 * Only the project id is needed: no service account key.
 */
export class FirebaseTokenVerifier {
  private readonly verifyIdToken: VerifyIdToken;
  private readonly logger = new Logger('PhoneSignIn');

  constructor(config: AppConfig, verifyIdToken?: VerifyIdToken) {
    this.verifyIdToken = verifyIdToken ?? firebaseVerifier(config);
  }

  async phoneOf(idToken: string, now = Date.now()): Promise<string> {
    let claims: FirebaseClaims;
    try {
      claims = await this.verifyIdToken(idToken);
    } catch (e) {
      const reason = e instanceof Error ? e.message : String(e);
      this.logger.warn(
        `firebase token not accepted: ${reason.replace(/\s+/g, ' ').slice(0, 200)}`,
      );
      throw new UnauthorizedException(FIREBASE_SIGN_IN_FAILED);
    }
    const fresh = now / 1000 - claims.auth_time <= FRESH_SIGN_IN_SECONDS;
    if (
      claims.firebase?.sign_in_provider !== 'phone' ||
      !claims.phone_number ||
      !fresh
    ) {
      this.logger.warn(
        `firebase token not accepted: provider=${claims.firebase?.sign_in_provider} phone=${claims.phone_number ? 'yes' : 'no'} fresh=${fresh}`,
      );
      throw new UnauthorizedException(FIREBASE_SIGN_IN_FAILED);
    }
    return claims.phone_number;
  }
}

function firebaseVerifier(config: AppConfig): VerifyIdToken {
  const projectId = config.get('FIREBASE_PROJECT_ID');
  if (!projectId) {
    return () => Promise.reject(new Error('FIREBASE_PROJECT_ID is not set'));
  }
  const name = `orelaxer-${projectId}`;
  const app =
    getApps().find((a) => a.name === name) ??
    initializeApp({ projectId }, name);
  const auth = getAuth(app);
  return (idToken) => auth.verifyIdToken(idToken);
}
