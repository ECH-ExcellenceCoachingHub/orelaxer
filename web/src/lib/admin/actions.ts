"use server";

import { redirect } from "next/navigation";
import { refresh, updateTag } from "next/cache";
import { API_URL, api } from "@/lib/mall/api";
import { accessToken } from "@/lib/mall/account";
import { SLUG, adminText, slugify } from "@/lib/mall/text";
import type { AdminCategory, AdminDriver, AdminMedia, AdminProduct, AdminSettings, AdminSupplier, AdminZone, DeliveryRun, RunResult } from "@/lib/mall/types";

/**
 * Admin Server Actions. The API checks the admin role on every call; these
 * only carry the session cookie across and report the API's own message.
 */
export type FormState = { ok?: boolean; error?: string; message?: string } | null;

const t = adminText();

async function call<T>(path: string, method: "POST" | "PUT" | "PATCH" | "DELETE", body?: unknown) {
  const token = await accessToken();
  if (!token) redirect("/sign-in?next=/admin");
  const res = await api<T>(path, { method, body, token });
  if (res.status === 401) redirect("/sign-in?next=/admin");
  return res;
}

const text = (form: FormData, key: string) => String(form.get(key) ?? "").trim();
/** Whole numbers only; null when empty or not a number. */
function whole(form: FormData, key: string): number | null {
  const raw = text(form, key);
  return /^\d+$/.test(raw) ? Number(raw) : null;
}
const orNull = (v: string) => (v === "" ? null : v);

export async function saveSettings(_prev: FormState, form: FormData): Promise<FormState> {
  const recurringCutoffHours = whole(form, "recurringCutoffHours");
  const reminderHours = whole(form, "reminderHours");
  if (recurringCutoffHours === null || recurringCutoffHours < 1 || recurringCutoffHours > 336) {
    return { error: "Enter an edit deadline between 1 and 336 hours." };
  }
  if (reminderHours === null || reminderHours > 168) {
    return { error: "Enter a reminder between 0 and 168 hours." };
  }
  const res = await call<AdminSettings>("/v1/admin/settings", "PATCH", {
    weeklyBasketsEnabled: form.get("weeklyBasketsEnabled") === "on",
    recurringCutoffHours,
    reminderHours,
    supportPhone: orNull(text(form, "supportPhone")),
    supportWhatsapp: orNull(text(form, "supportWhatsapp")),
    supportEmail: orNull(text(form, "supportEmail")),
  });
  if (!res.ok) return { error: res.status === 403 ? t.forbidden : res.message };
  updateTag("settings");
  refresh();
  return { ok: true, message: t.settings.saved };
}

/** Creates a zone when `id` is null, otherwise edits it. */
export async function saveZone(id: string | null, _prev: FormState, form: FormData): Promise<FormState> {
  const name = text(form, "name");
  const feeRwf = whole(form, "feeRwf");
  const sortOrder = whole(form, "sortOrder") ?? 0;
  const deliveryDays = form
    .getAll("deliveryDays")
    .map((d) => Number(d))
    .filter((d) => Number.isInteger(d) && d >= 1 && d <= 7);
  if (name.length < 2) return { error: "Enter the zone name." };
  if (feeRwf === null) return { error: "Enter the delivery fee in whole RWF (0 for free delivery)." };

  const body = { name, feeRwf, sortOrder, deliveryDays, active: form.get("active") === "on" };
  const res = id
    ? await call<AdminZone>(`/v1/admin/delivery-zones/${encodeURIComponent(id)}`, "PATCH", body)
    : await call<AdminZone>("/v1/admin/delivery-zones", "POST", body);
  if (!res.ok) return { error: res.status === 403 ? t.forbidden : res.message };
  updateTag("catalogue"); // checkout and weekly-basket screens show zones
  if (!id) redirect("/admin/zones?added=1");
  refresh();
  return { ok: true, message: t.zones.saved };
}

const ORDER_STATUSES = ["placed", "confirmed", "procuring", "packed", "completed", "cancelled"];

/** A website order's status and the staff's own note. */
export async function saveWebOrder(id: string, _prev: FormState, form: FormData): Promise<FormState> {
  const status = text(form, "status");
  if (!ORDER_STATUSES.includes(status)) return { error: t.webOrders.chooseStatus };
  const res = await call(`/v1/admin/web-orders/${encodeURIComponent(id)}`, "PATCH", { status, staffNote: orNull(text(form, "staffNote")) });
  if (!res.ok) return { error: res.status === 403 ? t.forbidden : res.message };
  refresh();
  return { ok: true, message: t.webOrders.saved };
}

export type RunState = { result?: RunResult; error?: string } | null;

export async function runRecurring(): Promise<RunState> {
  const res = await call<RunResult>("/v1/admin/recurring/run", "POST");
  if (!res.ok) return { error: res.status === 403 ? t.forbidden : res.message };
  refresh();
  return { result: res.data };
}

/* ── Dispatch (phase 4) ─────────────────────────────────────────────────── */

/** Result of a one-button action: nothing on success, or the API's message. */
export type ActionResult = { error?: string } | null;

const failed = (res: { status: number; message: string }): ActionResult => ({ error: res.status === 403 ? t.forbidden : res.message });

export async function addDriver(_prev: FormState, form: FormData): Promise<FormState> {
  const phone = text(form, "phone");
  const name = text(form, "name");
  if (!phone) return { error: t.drivers.phoneMissing };
  if (name.length < 2) return { error: t.drivers.nameMissing };
  const res = await call<AdminDriver>("/v1/admin/drivers", "POST", { phone, name });
  if (!res.ok) return failed(res);
  refresh();
  return { ok: true, message: t.drivers.added };
}

export async function removeDriver(id: string): Promise<ActionResult> {
  const res = await call<void>(`/v1/admin/drivers/${encodeURIComponent(id)}`, "DELETE");
  if (!res.ok) return failed(res);
  refresh();
  return null;
}

/** Plans a run: the chosen driver takes the ticked orders in list order. */
export async function createRun(date: string, _prev: FormState, form: FormData): Promise<FormState> {
  const driverId = text(form, "driverId");
  const orderIds = form.getAll("orderIds").map(String).filter(Boolean);
  if (!driverId) return { error: t.dispatch.pickDriver };
  if (orderIds.length === 0) return { error: t.dispatch.pickOrders };
  const res = await call<DeliveryRun>("/v1/admin/delivery-runs", "POST", { driverId, date, orderIds });
  if (!res.ok) return failed(res);
  refresh();
  return { ok: true, message: t.dispatch.planned };
}

/** Replaces a planned run's stops, in this order. */
export async function setRunStops(runId: string, orderIds: string[]): Promise<ActionResult> {
  const res = await call<DeliveryRun>(`/v1/admin/delivery-runs/${encodeURIComponent(runId)}/stops`, "PUT", { orderIds });
  if (!res.ok) return failed(res);
  refresh();
  return null;
}

export async function deleteRun(runId: string): Promise<ActionResult> {
  const res = await call<void>(`/v1/admin/delivery-runs/${encodeURIComponent(runId)}`, "DELETE");
  if (!res.ok) return failed(res);
  refresh();
  return null;
}

/** Kitchen progress before dispatch: confirmed, procuring, packed. */
export async function setOrderStatus(orderId: string, status: "confirmed" | "procuring" | "packed"): Promise<ActionResult> {
  const res = await call<void>(`/v1/admin/orders/${encodeURIComponent(orderId)}/status`, "PATCH", { status });
  if (!res.ok) return failed(res);
  refresh();
  return null;
}

/* ── Product photos ─────────────────────────────────────────────────────── */

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

/** Sends the chosen photo to the API, which stores it and sets it on the product. */
export async function uploadProductImage(productId: string, _prev: FormState, form: FormData): Promise<FormState> {
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: t.products.choose };
  if (file.size > MAX_PHOTO_BYTES) return { error: t.products.tooBig };

  const token = await accessToken();
  if (!token) redirect("/sign-in?next=/admin/products");
  const body = new FormData();
  body.set("file", file, file.name || "photo");
  let res: Response;
  try {
    res = await fetch(`${API_URL}/v1/admin/products/${encodeURIComponent(productId)}/image`, {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, accept: "application/json" },
      body,
      cache: "no-store",
      signal: AbortSignal.timeout(60_000),
    });
  } catch {
    return { error: t.products.unreachable };
  }
  if (res.status === 401) redirect("/sign-in?next=/admin/products");
  if (!res.ok) {
    const parsed = (await res.json().catch(() => null)) as { message?: unknown } | null;
    const message = typeof parsed?.message === "string" ? parsed.message : res.status === 413 ? t.products.tooBig : t.products.failed;
    return { error: res.status === 403 ? t.forbidden : message };
  }
  updateTag("catalogue");
  refresh();
  return { ok: true, message: t.products.saved };
}

export async function removeProductImage(productId: string): Promise<ActionResult> {
  const res = await call<void>(`/v1/admin/products/${encodeURIComponent(productId)}/image`, "DELETE");
  if (!res.ok) return failed(res);
  updateTag("catalogue");
  refresh();
  return null;
}

/* ── Products ───────────────────────────────────────────────────────────── */

/** Adds a product when `id` is null, otherwise edits it. A new product opens on its own page, ready for a photo. */
export async function saveProduct(id: string | null, _prev: FormState, form: FormData): Promise<FormState> {
  const p = t.products;
  const name = text(form, "name");
  const unit = text(form, "unit");
  const priceRwf = whole(form, "priceRwf");
  const categoryId = text(form, "categoryId");
  const supplierId = text(form, "supplierId");
  const slug = text(form, "slug").toLowerCase() || slugify(name);
  if (name.length < 2) return { error: p.needName };
  if (!unit) return { error: p.needUnit };
  if (priceRwf === null || priceRwf < 1) return { error: p.needPrice };
  if (!categoryId) return { error: p.needCategory };
  if (!supplierId) return { error: p.needSupplier };
  if (slug.length < 2 || !SLUG.test(slug)) return { error: p.badSlug };

  const body = {
    name,
    slug,
    unit,
    priceRwf,
    categoryId,
    supplierId,
    description: orNull(text(form, "description")),
    nameRw: orNull(text(form, "nameRw")),
    unitRw: orNull(text(form, "unitRw")),
    descriptionRw: orNull(text(form, "descriptionRw")),
    active: form.get("active") === "on",
    inStock: form.get("inStock") === "on",
  };
  const res = id
    ? await call<AdminProduct>(`/v1/admin/products/${encodeURIComponent(id)}`, "PATCH", body)
    : await call<AdminProduct>("/v1/admin/products", "POST", body);
  if (!res.ok) return { error: res.status === 409 ? p.slugTaken : res.status === 403 ? t.forbidden : res.message };
  updateTag("catalogue");
  if (!id) redirect(`/admin/products/${res.data.id}?added=1`);
  refresh();
  return { ok: true, message: p.detailsSaved };
}

/* ── Sizes ──────────────────────────────────────────────────────────────── */

/** Adds another size (e.g. 5 L) to product `mainId` when `id` is null, otherwise edits size `id`. */
export async function saveSize(mainId: string, id: string | null, _prev: FormState, form: FormData): Promise<FormState> {
  const p = t.products;
  const unit = text(form, "unit");
  const priceRwf = whole(form, "priceRwf");
  if (!unit) return { error: p.needUnit };
  if (priceRwf === null || priceRwf < 1) return { error: p.needPrice };
  const body = {
    unit,
    unitRw: orNull(text(form, "unitRw")),
    priceRwf,
    inStock: form.get("inStock") === "on",
    ...(id ? { active: form.get("active") === "on" } : {}),
  };
  const res = id
    ? await call<AdminProduct>(`/v1/admin/products/${encodeURIComponent(id)}`, "PATCH", body)
    : await call<AdminProduct>(`/v1/admin/products/${encodeURIComponent(mainId)}/sizes`, "POST", body);
  if (!res.ok) return { error: res.status === 403 ? t.forbidden : res.message };
  updateTag("catalogue");
  refresh();
  return { ok: true, message: id ? p.sizeSaved : p.sizeAdded };
}

/* ── Categories ─────────────────────────────────────────────────────────── */

/** Adds a category when `id` is null, otherwise edits it. */
export async function saveCategory(id: string | null, _prev: FormState, form: FormData): Promise<FormState> {
  const c = t.categories;
  const name = text(form, "name");
  const slug = text(form, "slug").toLowerCase() || slugify(name);
  const sortOrder = whole(form, "sortOrder") ?? 0;
  if (name.length < 2) return { error: c.needName };
  if (slug.length < 2 || !SLUG.test(slug)) return { error: c.badSlug };
  const body = { name, nameRw: orNull(text(form, "nameRw")), slug, sortOrder, active: form.get("active") === "on" };
  const res = id
    ? await call<AdminCategory>(`/v1/admin/categories/${encodeURIComponent(id)}`, "PATCH", body)
    : await call<AdminCategory>("/v1/admin/categories", "POST", body);
  if (!res.ok) return { error: res.status === 409 ? c.slugTaken : res.status === 403 ? t.forbidden : res.message };
  updateTag("catalogue");
  if (!id) redirect("/admin/categories?added=1");
  refresh();
  return { ok: true, message: c.saved };
}

/* ── Website photos ─────────────────────────────────────────────────────── */

/** A new photo (optional once one is set) and its caption, description and credit. */
export async function saveSitePhoto(key: string, _prev: FormState, form: FormData): Promise<FormState> {
  const p = t.photos;
  const file = form.get("file");
  const hasFile = file instanceof File && file.size > 0;
  if (hasFile && file.size > MAX_PHOTO_BYTES) return { error: p.tooBig };

  const token = await accessToken();
  if (!token) redirect(`/sign-in?next=/admin/photos/${key}`);
  const body = new FormData();
  if (hasFile) body.set("file", file, file.name || "photo");
  for (const field of ["caption", "alt", "credit"]) body.set(field, text(form, field));
  let res: Response;
  try {
    res = await fetch(`${API_URL}/v1/admin/site-photos/${encodeURIComponent(key)}`, {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, accept: "application/json" },
      body,
      cache: "no-store",
      signal: AbortSignal.timeout(60_000),
    });
  } catch {
    return { error: t.products.unreachable };
  }
  if (res.status === 401) redirect(`/sign-in?next=/admin/photos/${key}`);
  if (!res.ok) {
    const parsed = (await res.json().catch(() => null)) as { message?: unknown } | null;
    const message = typeof parsed?.message === "string" ? parsed.message : res.status === 413 ? p.tooBig : p.failed;
    return { error: res.status === 403 ? t.forbidden : message };
  }
  updateTag("site-photos");
  refresh();
  return { ok: true, message: p.saved };
}

/** Puts the website's own photo and text back. */
export async function restoreSitePhoto(key: string): Promise<ActionResult> {
  const res = await call<void>(`/v1/admin/site-photos/${encodeURIComponent(key)}`, "DELETE");
  if (!res.ok && res.status !== 404) return failed(res);
  updateTag("site-photos");
  refresh();
  return null;
}

/* ── Stores ─────────────────────────────────────────────────────────────── */

/** Adds a store when `id` is null, otherwise edits it. A new store opens on its own page, ready for its logo. */
export async function saveStore(id: string | null, _prev: FormState, form: FormData): Promise<FormState> {
  const s = t.stores;
  const name = text(form, "name");
  const slug = text(form, "slug").toLowerCase();
  if (name.length < 2) return { error: s.needName };
  if (slug && (slug.length < 2 || !SLUG.test(slug))) return { error: s.badSlug };
  const body = {
    name,
    ...(slug ? { slug } : {}),
    phone: text(form, "phone") || undefined,
    area: orNull(text(form, "area")),
    description: orNull(text(form, "description")),
    descriptionRw: orNull(text(form, "descriptionRw")),
    active: form.get("active") === "on",
  };
  const res = id
    ? await call<AdminSupplier>(`/v1/admin/suppliers/${encodeURIComponent(id)}`, "PATCH", body)
    : await call<AdminSupplier>("/v1/admin/suppliers", "POST", body);
  if (!res.ok) return { error: res.status === 409 ? s.slugTaken : res.status === 403 ? t.forbidden : res.message };
  updateTag("catalogue");
  if (!id) redirect(`/admin/stores/${res.data.id}?added=1`);
  refresh();
  return { ok: true, message: s.saved };
}

/** Posts one photo as multipart form data; the API checks its type and size. */
async function sendPhoto(path: string, form: FormData, back: string): Promise<FormState> {
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: t.products.choose };
  if (file.size > MAX_PHOTO_BYTES) return { error: t.products.tooBig };
  const token = await accessToken();
  if (!token) redirect(`/sign-in?next=${back}`);
  const body = new FormData();
  body.set("file", file, file.name || "photo");
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, accept: "application/json" },
      body,
      cache: "no-store",
      signal: AbortSignal.timeout(60_000),
    });
  } catch {
    return { error: t.products.unreachable };
  }
  if (res.status === 401) redirect(`/sign-in?next=${back}`);
  if (!res.ok) {
    const parsed = (await res.json().catch(() => null)) as { message?: unknown } | null;
    const message = typeof parsed?.message === "string" ? parsed.message : res.status === 413 ? t.products.tooBig : t.products.failed;
    return { error: res.status === 403 ? t.forbidden : message };
  }
  updateTag("catalogue");
  refresh();
  return { ok: true };
}

export async function uploadStoreImage(storeId: string, image: "logo" | "cover", _prev: FormState, form: FormData): Promise<FormState> {
  const res = await sendPhoto(`/v1/admin/suppliers/${encodeURIComponent(storeId)}/${image}`, form, "/admin/stores");
  return res?.ok ? { ok: true, message: t.products.saved } : res;
}

export async function removeStoreImage(storeId: string, image: "logo" | "cover"): Promise<ActionResult> {
  const res = await call<AdminSupplier>(`/v1/admin/suppliers/${encodeURIComponent(storeId)}/${image}`, "DELETE");
  if (!res.ok) return failed(res);
  updateTag("catalogue");
  refresh();
  return null;
}

/* ── Product gallery (extra photos and one video) ───────────────────────── */

const media = (productId: string, rest = "") => `/v1/admin/products/${encodeURIComponent(productId)}/media${rest}`;

export async function addGalleryPhoto(productId: string, _prev: FormState, form: FormData): Promise<FormState> {
  const res = await sendPhoto(media(productId, "/photos"), form, "/admin/products");
  return res?.ok ? { ok: true, message: t.gallery.added } : res;
}

export type VideoUpload = { uploadUrl: string; key: string; contentType: string };

/** Step 1 of a video: a short-lived link the browser uploads the file to, straight to storage. */
export async function requestVideoUpload(productId: string, bytes: number): Promise<{ upload?: VideoUpload; error?: string }> {
  const res = await call<VideoUpload>(media(productId, "/video-upload"), "POST", { contentType: "video/mp4", bytes });
  if (!res.ok) return { error: res.status === 409 ? t.gallery.oneVideo : res.status === 403 ? t.forbidden : res.message };
  return { upload: res.data };
}

/** Step 2: once the upload finished, add the video to the gallery. */
export async function addVideo(productId: string, key: string, durationSec: number): Promise<ActionResult> {
  const res = await call<AdminMedia[]>(media(productId, "/videos"), "POST", { key, durationSec });
  if (!res.ok) return failed(res);
  updateTag("catalogue");
  refresh();
  return null;
}

export async function reorderMedia(productId: string, ids: string[]): Promise<ActionResult> {
  const res = await call<AdminMedia[]>(media(productId, "/order"), "PUT", { ids });
  if (!res.ok) return failed(res);
  updateTag("catalogue");
  refresh();
  return null;
}

export async function removeMedia(productId: string, mediaId: string): Promise<ActionResult> {
  const res = await call<AdminMedia[]>(media(productId, `/${encodeURIComponent(mediaId)}`), "DELETE");
  if (!res.ok) return failed(res);
  updateTag("catalogue");
  refresh();
  return null;
}

/* ── New-product notifications ──────────────────────────────────────────── */

export async function announceProduct(productId: string, _prev: FormState, form: FormData): Promise<FormState> {
  const title = text(form, "title");
  const body = text(form, "body");
  if (title.length < 3 || title.length > 65) return { error: t.announce.titleHint };
  if (body.length < 3 || body.length > 180) return { error: t.announce.bodyHint };
  const res = await call(`/v1/admin/products/${encodeURIComponent(productId)}/announcement`, "POST", {
    title,
    body,
    titleRw: orNull(text(form, "titleRw")),
    bodyRw: orNull(text(form, "bodyRw")),
    confirmRepeat: form.get("confirmRepeat") === "on",
  });
  if (!res.ok) return { error: res.status === 403 ? t.forbidden : res.message };
  refresh();
  return { ok: true, message: t.announce.sent };
}
