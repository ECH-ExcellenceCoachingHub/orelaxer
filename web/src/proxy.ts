import { NextResponse, type NextRequest } from "next/server";
import { ACCESS_COOKIE, ENDED_COOKIE, REFRESH_COOKIE, sessionCookies } from "@/lib/mall/cookies";
import type { Tokens } from "@/lib/mall/types";

const API_URL = (process.env.ORX_API_URL || "http://localhost:4000").replace(/\/$/, "");

/**
 * Keeps a Mall session alive. When the short-lived access cookie has gone but
 * the refresh cookie is still there, swap it for a new pair before the page
 * renders, and hand the new cookies both to this render and to the browser.
 *
 * 401 means the session is over: forget the refresh cookie.
 * 409 means another request (a prefetch, a second tab) refreshed a moment
 * ago and the browser already has the newer pair: change nothing.
 */
export async function proxy(request: NextRequest) {
  const access = request.cookies.get(ACCESS_COOKIE)?.value;
  const refresh = request.cookies.get(REFRESH_COOKIE)?.value;
  if (access || !refresh) return NextResponse.next();

  let res: Response;
  try {
    res = await fetch(`${API_URL}/v1/auth/refresh`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(request.headers.get("user-agent") ? { "user-agent": request.headers.get("user-agent")! } : {}),
      },
      body: JSON.stringify({ refreshToken: refresh }),
      cache: "no-store",
      signal: AbortSignal.timeout(8_000),
    });
  } catch {
    return NextResponse.next(); // API down: render signed out, keep the cookie for next time.
  }

  if (res.ok) {
    const cookies = sessionCookies((await res.json()) as Tokens);
    for (const c of cookies) request.cookies.set(c.name, c.value);
    const response = NextResponse.next({ request: { headers: request.headers } });
    for (const c of cookies) response.cookies.set(c);
    return response;
  }

  if (res.status === 401) {
    request.cookies.delete(REFRESH_COOKIE);
    request.cookies.set(ENDED_COOKIE, "1");
    const response = NextResponse.next({ request: { headers: request.headers } });
    response.cookies.delete(REFRESH_COOKIE);
    response.cookies.set({ name: ENDED_COOKIE, value: "1", maxAge: 60, path: "/", httpOnly: true, sameSite: "lax" });
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/shop/:path*", "/basket", "/checkout/:path*", "/orders/:path*", "/sign-in", "/weekly-basket/:path*", "/admin/:path*"],
};
