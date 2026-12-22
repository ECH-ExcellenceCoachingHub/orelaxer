/**
 * Session cookie names and options. Shared by the proxy (which refreshes
 * sessions) and by Server Actions (which sign in and out). No server-only
 * import here: the proxy bundle loads it too.
 */
import type { Tokens } from "./types";

export const ACCESS_COOKIE = "orx_at";
export const REFRESH_COOKIE = "orx_rt";
/** Set for a minute after the API ends a session, so the page can say so. */
export const ENDED_COOKIE = "orx_ended";

const base = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

/**
 * The access cookie disappears 30 s before the token itself expires, so a
 * page never renders with a token that runs out mid-request; the proxy sees
 * the missing cookie and refreshes first.
 */
export function sessionCookies(tokens: Tokens) {
  return [
    { ...base, name: ACCESS_COOKIE, value: tokens.accessToken, maxAge: Math.max(tokens.accessTokenExpiresIn - 30, 30) },
    { ...base, name: REFRESH_COOKIE, value: tokens.refreshToken, expires: new Date(tokens.refreshTokenExpiresAt) },
  ];
}

/** Only same-site paths, so `?next=` can't send someone to another site. */
export function safeNext(next: string | null | undefined, fallback = "/shop"): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  return next;
}
