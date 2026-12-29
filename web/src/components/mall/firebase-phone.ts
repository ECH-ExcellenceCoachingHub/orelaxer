"use client";

import type { Auth, ConfirmationResult, RecaptchaVerifier } from "firebase/auth";
import { firebaseConfig } from "@/lib/firebase-config";

/** Firebase loads only when someone signs in with it. */
let authPromise: Promise<Auth> | null = null;
let verifier: RecaptchaVerifier | null = null;

function firebaseAuth(): Promise<Auth> {
  authPromise ??= (async () => {
    const [{ getApps, initializeApp }, { getAuth }] = await Promise.all([import("firebase/app"), import("firebase/auth")]);
    const auth = getAuth(getApps()[0] ?? initializeApp(firebaseConfig));
    auth.languageCode = "en";
    return auth;
  })();
  return authPromise;
}

/** Sends the SMS code. `container` stays on the page for the invisible reCAPTCHA check. */
export async function sendFirebaseCode(e164: string, container: HTMLElement): Promise<ConfirmationResult> {
  const auth = await firebaseAuth();
  const { RecaptchaVerifier, signInWithPhoneNumber } = await import("firebase/auth");
  verifier ??= new RecaptchaVerifier(auth, container, { size: "invisible" });
  try {
    return await signInWithPhoneNumber(auth, e164, verifier);
  } catch (e) {
    // A used or failed check can't be reused; the next try makes a new one.
    verifier.clear();
    verifier = null;
    throw e;
  }
}

/** Checks the code and returns Firebase's ID token for the API. Firebase's own session isn't kept. */
export async function confirmFirebaseCode(confirmation: ConfirmationResult, code: string): Promise<string> {
  const credential = await confirmation.confirm(code);
  const idToken = await credential.user.getIdToken();
  await (await firebaseAuth()).signOut();
  return idToken;
}

type Messages = { badPhone: string; wrongCode: string; codeExpired: string; tooMany: string; smsLimit: string; sendFailed: string };

/** A message for a Firebase sign-in error, without Firebase's wording. */
export function firebaseMessage(error: unknown, t: Messages): string {
  const code = typeof error === "object" && error && "code" in error ? String(error.code) : "";
  switch (code) {
    case "auth/invalid-phone-number":
    case "auth/missing-phone-number":
      return t.badPhone;
    case "auth/invalid-verification-code":
    case "auth/missing-verification-code":
      return t.wrongCode;
    case "auth/code-expired":
    case "auth/session-expired":
      return t.codeExpired;
    case "auth/too-many-requests":
      return t.tooMany;
    case "auth/quota-exceeded":
      return t.smsLimit;
    default:
      return t.sendFailed;
  }
}
