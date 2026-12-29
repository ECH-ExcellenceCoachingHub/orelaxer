"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { api } from "./api";
import { accessToken } from "./account";
import { ENDED_COOKIE, REFRESH_COOKIE, ACCESS_COOKIE, safeNext, sessionCookies } from "./cookies";
import type { Basket, Order, Payment, PaymentMethod, Session } from "./types";

/**
 * Mall Server Actions. Each returns a result instead of throwing, so the
 * screen can show the API's own message. `reason: "signin"` means the
 * session is missing or over and the screen should send the customer to
 * /sign-in.
 */
export type Failure = { ok: false; reason: "signin" | "error"; message: string };
type Result<T> = ({ ok: true } & T) | Failure;

const SIGN_IN: Failure = { ok: false, reason: "signin", message: "Sign in to continue." };

async function authed<T>(path: string, init: Parameters<typeof api>[1] = {}) {
  const token = await accessToken();
  if (!token) return null;
  return api<T>(path, { ...init, token });
}

function fail(res: { status: number; message: string }): Failure {
  return res.status === 401 ? SIGN_IN : { ok: false, reason: "error", message: res.message };
}

/* ── Basket ─────────────────────────────────────────────────────────────── */

export async function setBasketQuantity(productId: string, quantity: number): Promise<Result<{ basket: Basket }>> {
  const res = await authed<Basket>(`/v1/basket/items/${encodeURIComponent(productId)}`, {
    method: "PUT",
    body: { quantity },
  });
  if (!res) return SIGN_IN;
  if (!res.ok) return fail(res);
  refresh();
  return { ok: true, basket: res.data };
}

/* ── Checkout and payment ───────────────────────────────────────────────── */

export type CheckoutState = { error?: string; unavailable?: boolean; fields?: Record<string, string> } | null;

export async function placeOrder(_prev: CheckoutState, form: FormData): Promise<CheckoutState> {
  const field = (k: string) => String(form.get(k) ?? "").trim();
  const fields = { zoneId: field("zoneId"), address: field("address"), contactPhone: field("contactPhone"), note: field("note") };
  const key = field("idempotencyKey");
  if (!fields.zoneId) return { error: "Choose your delivery zone.", fields };
  if (fields.address.length < 5) return { error: "Enter your delivery address so the driver can find you.", fields };

  const res = await authed<Order>("/v1/checkout", {
    method: "POST",
    headers: key ? { "Idempotency-Key": key } : {},
    body: {
      zoneId: fields.zoneId,
      address: fields.address,
      ...(fields.contactPhone ? { contactPhone: fields.contactPhone } : {}),
      ...(fields.note ? { note: fields.note } : {}),
    },
  });
  if (!res || res.status === 401) redirect("/sign-in?next=/checkout");
  if (!res.ok) return { error: res.message, unavailable: res.status === 409, fields };
  redirect(`/orders/${res.data.id}`);
}

export type PayState = { error?: string } | null;

export async function startPayment(orderId: string, _prev: PayState, form: FormData): Promise<PayState> {
  const method = String(form.get("method") ?? "") as PaymentMethod;
  const phone = String(form.get("phone") ?? "").trim();
  if (method !== "mtn_momo" && method !== "airtel_money") return { error: "Choose MTN MoMo or Airtel Money." };
  if (!phone) return { error: "Enter the mobile money number that will pay." };

  const res = await authed<Payment>(`/v1/orders/${encodeURIComponent(orderId)}/payments`, {
    method: "POST",
    body: { method, phone },
  });
  if (!res || res.status === 401) redirect(`/sign-in?next=/orders/${orderId}`);
  if (!res.ok) return { error: res.message };
  refresh();
  return null;
}

/** Asks the provider for news on a pending payment. Re-renders the page once it settles. */
export async function checkPayment(paymentId: string): Promise<Result<{ status: Payment["status"] }>> {
  const res = await authed<Payment>(`/v1/payments/${encodeURIComponent(paymentId)}/refresh`, { method: "POST" });
  if (!res) return SIGN_IN;
  if (!res.ok) return fail(res);
  if (res.data.status !== "pending") refresh();
  return { ok: true, status: res.data.status };
}

export async function cancelOrder(orderId: string): Promise<Result<object>> {
  const res = await authed<Order>(`/v1/orders/${encodeURIComponent(orderId)}/cancel`, { method: "POST" });
  if (!res) return SIGN_IN;
  if (!res.ok) return fail(res);
  refresh();
  return { ok: true };
}

/* ── Sign-in ────────────────────────────────────────────────────────────── */

export async function requestCode(phone: string): Promise<Result<{ phone: string; resendInSeconds: number }>> {
  const res = await api<{ phone: string; expiresInSeconds: number; resendInSeconds: number }>("/v1/auth/otp/request", {
    method: "POST",
    body: { phone },
  });
  if (!res.ok) return { ok: false, reason: "error", message: res.message };
  return { ok: true, phone: res.data.phone, resendInSeconds: res.data.resendInSeconds };
}

/** On success the session cookies are set. Sends them on unless they still need to give a name. */
export async function verifyCode(phone: string, code: string, next: string): Promise<Result<{ needsName: true }>> {
  const ua = (await headers()).get("user-agent");
  const res = await api<Session>("/v1/auth/otp/verify", {
    method: "POST",
    body: { phone, code },
    headers: ua ? { "user-agent": ua } : {},
  });
  if (!res.ok) return { ok: false, reason: "error", message: res.message };

  const jar = await cookies();
  for (const c of sessionCookies(res.data)) jar.set(c);
  jar.delete(ENDED_COOKIE);
  if (res.data.needsOnboarding) return { ok: true, needsName: true };
  redirect(safeNext(next));
}

/** SIGN_IN=firebase: Firebase checked the code; swap its ID token for our session. */
export async function firebaseSignIn(idToken: string, next: string): Promise<Result<{ needsName: true }>> {
  const ua = (await headers()).get("user-agent");
  const res = await api<Session>("/v1/auth/firebase", {
    method: "POST",
    body: { idToken },
    headers: ua ? { "user-agent": ua } : {},
  });
  if (!res.ok) return { ok: false, reason: "error", message: res.message };

  const jar = await cookies();
  for (const c of sessionCookies(res.data)) jar.set(c);
  jar.delete(ENDED_COOKIE);
  if (res.data.needsOnboarding) return { ok: true, needsName: true };
  redirect(safeNext(next));
}

export async function saveName(name: string, next: string): Promise<Failure> {
  const clean = name.trim();
  if (clean.length < 2) return { ok: false, reason: "error", message: "Enter your name." };
  const res = await authed("/v1/me", { method: "PATCH", body: { name: clean } });
  if (!res) return SIGN_IN;
  if (!res.ok) return fail(res);
  redirect(safeNext(next));
}

export async function signOut(): Promise<void> {
  const jar = await cookies();
  const refreshToken = jar.get(REFRESH_COOKIE)?.value;
  if (refreshToken) await api("/v1/auth/logout", { method: "POST", body: { refreshToken } });
  jar.delete(ACCESS_COOKIE);
  jar.delete(REFRESH_COOKIE);
  redirect("/shop");
}
