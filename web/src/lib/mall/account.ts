import "server-only";
import { cookies } from "next/headers";
import { api } from "./api";
import { ACCESS_COOKIE, ENDED_COOKIE } from "./cookies";
import type { Basket, Order, User } from "./types";

/**
 * Per-customer reads. Never cached: they depend on the session cookie, so
 * every page that calls them renders inside a <Suspense> boundary.
 * null means "not signed in" (no token, or the API refused it).
 */

export async function accessToken(): Promise<string | null> {
  return (await cookies()).get(ACCESS_COOKIE)?.value ?? null;
}

/** True for a minute after the API ended the session (SY-011). */
export async function sessionEnded(): Promise<boolean> {
  return (await cookies()).has(ENDED_COOKIE);
}

async function read<T>(path: string): Promise<T | null> {
  const token = await accessToken();
  if (!token) return null;
  const res = await api<T>(path, { token });
  if (res.status === 401) return null;
  if (!res.ok) throw new Error(`Account request failed (${res.status}): ${path}`);
  return res.data;
}

export const getMe = () => read<User>("/v1/me");
export const getBasket = () => read<Basket>("/v1/basket");
export const getOrders = () => read<Order[]>("/v1/orders");

/** undefined when signed out; null when the order isn't theirs or doesn't exist. */
export async function getOrder(id: string): Promise<Order | null | undefined> {
  const token = await accessToken();
  if (!token) return undefined;
  const res = await api<Order>(`/v1/orders/${encodeURIComponent(id)}`, { token });
  if (res.status === 401) return undefined;
  if (res.status === 404 || res.status === 400) return null;
  if (!res.ok) throw new Error(`Account request failed (${res.status}): order`);
  return res.data;
}
