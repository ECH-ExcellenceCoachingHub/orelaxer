import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { api } from "./api";
import type { Category, DeliveryZone, Product, ProductPage, PublicSettings } from "./types";

/**
 * Public catalogue reads, cached for a few minutes and tagged "catalogue".
 * A failed call throws, so nothing broken is cached; the Mall error boundary
 * shows the "shop unavailable" state.
 */
async function read<T>(path: string): Promise<T> {
  const res = await api<T>(path);
  if (!res.ok) throw new Error(`Catalogue request failed (${res.status}): ${path}`);
  return res.data;
}

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalogue");
  return read<Category[]>("/v1/categories");
}

export async function getProducts(params: { category?: string; q?: string; page?: number; pageSize?: number }): Promise<ProductPage> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalogue");
  const qs = new URLSearchParams();
  if (params.category) qs.set("category", params.category);
  if (params.q) qs.set("q", params.q);
  qs.set("page", String(params.page ?? 1));
  qs.set("pageSize", String(params.pageSize ?? 24));
  return read<ProductPage>(`/v1/products?${qs}`);
}

/** null when there is no such product (or it was withdrawn). */
export async function getProduct(slug: string): Promise<Product | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalogue");
  const res = await api<Product>(`/v1/products/${encodeURIComponent(slug)}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Catalogue request failed (${res.status}): product ${slug}`);
  return res.data;
}

/** Zones and their fees are set by an admin; never hard-code them. */
export async function getDeliveryZones(): Promise<DeliveryZone[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalogue");
  return read<DeliveryZone[]>("/v1/delivery-zones");
}

/** Feature switches, deadlines and contacts set by an admin. */
export async function getSettings(): Promise<PublicSettings> {
  "use cache";
  cacheLife("minutes");
  cacheTag("settings");
  return read<PublicSettings>("/v1/settings");
}
