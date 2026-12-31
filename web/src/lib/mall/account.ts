import "server-only";
import { cookies } from "next/headers";
import { api } from "./api";
import { ACCESS_COOKIE, ENDED_COOKIE } from "./cookies";
import type { SitePhoto } from "@/lib/site-photo";
import type { AdminCategory, Announcement, AnnouncementStatus, AdminDriver, AdminProductDetail, AdminProductPage, AdminSupplier, AdminRecurringBasket, AdminSettings, AdminZone, DeliveryRun, DispatchBoard, User, WebOrder, WebOrderPage } from "./types";

/**
 * Signed-in reads (staff in /admin). Never cached: they depend on the session cookie, so
 * every page that calls them renders inside a <Suspense> boundary.
 * null means "not signed in" (no token, or the API refused it).
 */

export async function accessToken(): Promise<string | null> {
  return (await cookies()).get(ACCESS_COOKIE)?.value ?? null;
}

/** True for a minute after the API ended the session (SY-011). */
export type SignInMethod = "sms" | "firebase";

/** Which sign-in the API runs: its own SMS codes, or Firebase phone sign-in. */
export async function getSignInMethod(): Promise<SignInMethod> {
  const res = await api<{ signIn: SignInMethod }>("/v1/auth/methods");
  return res.ok && res.data.signIn === "firebase" ? "firebase" : "sms";
}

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
/* Admin reads. The API answers 403 to anyone who isn't an admin; the admin
   layout checks the role first, so these only run for admins. */
export const getAdminSettings = () => read<AdminSettings>("/v1/admin/settings");
export const getAdminZones = () => read<AdminZone[]>("/v1/admin/delivery-zones");
export function getAdminRecurring(status?: string, page = 1) {
  const qs = new URLSearchParams({ page: String(page), pageSize: "50" });
  if (status) qs.set("status", status);
  return read<AdminRecurringBasket[]>(`/v1/admin/recurring-baskets?${qs}`);
}

export const getAdminCategories = () => read<AdminCategory[]>("/v1/admin/categories");
export const getAdminSuppliers = () => read<AdminSupplier[]>("/v1/admin/suppliers");
export const getAdminAnnouncements = () => read<Announcement[]>("/v1/admin/announcements");
/** undefined when signed out; null when the product doesn't exist. */
export async function getAnnouncementStatus(productId: string): Promise<AnnouncementStatus | null | undefined> {
  const token = await accessToken();
  if (!token) return undefined;
  const res = await api<AnnouncementStatus>(`/v1/admin/products/${encodeURIComponent(productId)}/announcement`, { token });
  if (res.status === 401) return undefined;
  if (res.status === 404 || res.status === 400) return null;
  if (!res.ok) throw new Error(`Account request failed (${res.status}): announcement`);
  return res.data;
}
/** undefined when signed out; null when there is no such product. */
export async function getAdminProduct(id: string): Promise<AdminProductDetail | null | undefined> {
  const token = await accessToken();
  if (!token) return undefined;
  const res = await api<AdminProductDetail>(`/v1/admin/products/${encodeURIComponent(id)}`, { token });
  if (res.status === 401) return undefined;
  if (res.status === 404 || res.status === 400) return null;
  if (!res.ok) throw new Error(`Account request failed (${res.status}): product`);
  return res.data;
}
export function getAdminProducts(q?: string, page = 1) {
  const qs = new URLSearchParams({ page: String(page), pageSize: "50" });
  if (q) qs.set("q", q);
  return read<AdminProductPage>(`/v1/admin/products?${qs}`);
}

export const getDrivers = () => read<AdminDriver[]>("/v1/admin/drivers");
export const getFleet = () => read<DeliveryRun[]>("/v1/admin/fleet");
/** The day's board; the API picks today (Kigali) when no date is given. */
export const getDispatchBoard = (date?: string) => read<DispatchBoard>(`/v1/admin/dispatch${date ? `?date=${encodeURIComponent(date)}` : ""}`);

/** Orders sent from the website by WhatsApp or email, newest first. */
export function getAdminWebOrders(status?: string, page = 1) {
  const qs = new URLSearchParams({ page: String(page), pageSize: "25", ...(status ? { status } : {}) });
  return read<WebOrderPage>(`/v1/admin/web-orders?${qs}`);
}

/** undefined when signed out; null when there is no such order. */
export async function getAdminWebOrder(id: string): Promise<WebOrder | null | undefined> {
  const token = await accessToken();
  if (!token) return undefined;
  const res = await api<WebOrder>(`/v1/admin/web-orders/${encodeURIComponent(id)}`, { token });
  if (res.status === 401) return undefined;
  if (res.status === 404 || res.status === 400) return null;
  if (!res.ok) throw new Error(`Account request failed (${res.status}): website order`);
  return res.data;
}

/** Website photos replaced in the admin, fresh (the public list is cached). */
export async function getAdminSitePhotos(): Promise<SitePhoto[]> {
  const res = await api<SitePhoto[]>("/v1/site-photos");
  if (!res.ok) throw new Error(`Account request failed (${res.status}): website photos`);
  return res.data;
}
