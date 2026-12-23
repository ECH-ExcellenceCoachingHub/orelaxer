import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { photo, type ImageKey, type Photo } from "@/content/images";
import { api } from "@/lib/mall/api";
import { withReplacement, type SitePhoto } from "@/lib/site-photo";

export type { SitePhoto };

/** Where uploaded files are served from (CloudFront). Only these are shown. */
const FILES = (process.env.NEXT_PUBLIC_PRODUCT_IMAGE_URL ?? "").replace(/\/+$/, "");

/**
 * Replaced photos by key, cached for a few minutes and tagged "site-photos"
 * (the admin refreshes it on every change). If the API can't be reached the
 * website's own photos show: a page never fails over a photo.
 */
export async function getSitePhotos(): Promise<Record<string, SitePhoto>> {
  "use cache";
  cacheLife("minutes");
  cacheTag("site-photos");
  if (!FILES) return {};
  const res = await api<SitePhoto[]>("/v1/site-photos");
  if (!res.ok) return {};
  return Object.fromEntries(res.data.filter((p) => p.imageUrl.startsWith(`${FILES}/site-photos/`)).map((p) => [p.key, p]));
}

/** A photo as the website shows it now. */
export async function sitePhoto(key: ImageKey): Promise<Photo> {
  return withReplacement(photo(key), (await getSitePhotos())[key]);
}
