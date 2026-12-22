import "server-only";

/**
 * Server-side calls to the ORELAXER API. The browser never talks to the API
 * directly: tokens live in httpOnly cookies and are added here.
 */

export const API_URL = (process.env.ORX_API_URL || "http://localhost:4000").replace(/\/$/, "");

export type ApiResult<T> =
  | { ok: true; status: number; data: T }
  | { ok: false; status: number; message: string; body: unknown };

type Options = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  token?: string;
  headers?: Record<string, string>;
};

/** status 0 means the API could not be reached. */
export async function api<T>(path: string, { method = "GET", body, token, headers = {} }: Options = {}): Promise<ApiResult<T>> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        accept: "application/json",
        ...(body !== undefined ? { "content-type": "application/json" } : {}),
        ...(token ? { authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    return { ok: false, status: 0, message: "We couldn't reach the shop. Check your connection and try again.", body: null };
  }

  if (res.status === 204) return { ok: true, status: 204, data: undefined as T };
  const parsed: unknown = await res.json().catch(() => null);
  if (res.ok) return { ok: true, status: res.status, data: parsed as T };
  return { ok: false, status: res.status, message: messageOf(parsed), body: parsed };
}

function messageOf(body: unknown): string {
  if (body && typeof body === "object" && "message" in body) {
    const m = (body as { message: unknown }).message;
    if (typeof m === "string") return m;
    if (Array.isArray(m) && typeof m[0] === "string") return m[0];
  }
  return "Something went wrong. Please try again.";
}
