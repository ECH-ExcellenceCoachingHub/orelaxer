import { defaultLocale, getDictionary } from "@/i18n";

/** Mall strings for the current locale (English until translations are approved). */
export const mallText = () => getDictionary(defaultLocale).mall;

/** Admin dashboard strings. */
export const adminText = () => getDictionary(defaultLocale).admin;

const WEEKDAY = new Intl.DateTimeFormat("en-GB", { weekday: "long", timeZone: "UTC" });
const DAY = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
const DAY_LONG = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

/** ISO weekday (1 = Monday) → "Monday". 5 Jan 2026 was a Monday. */
export function weekdayName(day: number): string {
  return WEEKDAY.format(new Date(Date.UTC(2026, 0, 4 + day)));
}

/** "2026-12-25" → "Fri 25 Dec" (a calendar day, not a moment). */
export function formatDay(date: string, long = false): string {
  return (long ? DAY_LONG : DAY).format(new Date(`${date}T00:00:00Z`));
}

/** Fills {placeholders}: fill("Pay {amount}", { amount: "RWF 1,000" }). */
export function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}

const PRODUCT_IMAGE_BASE = (process.env.NEXT_PUBLIC_PRODUCT_IMAGE_URL ?? "").replace(/\/+$/, "");

/** Product photos come from the site's /images or from our own photo storage; anything else is not shown. */
export function productImage(url: string | null, alt: string) {
  if (!url) return undefined;
  const ours = url.startsWith("/images/") || (PRODUCT_IMAGE_BASE !== "" && url.startsWith(`${PRODUCT_IMAGE_BASE}/products/`));
  return ours ? { src: url, alt } : undefined;
}

/** A store's logo or cover from our photo storage; anything else is not shown. */
export function storeImage(url: string | null, alt: string) {
  if (!url || PRODUCT_IMAGE_BASE === "" || !url.startsWith(`${PRODUCT_IMAGE_BASE}/stores/`)) return undefined;
  return { src: url, alt };
}

/** "12.4 MB", for video sizes. */
export function formatBytes(bytes: number): string {
  return bytes >= 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/** 75 → "1:15". */
export function formatDuration(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

/** "22 Dec 2026, 14:05" in Kigali time, whatever the server's zone. */
export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Kigali",
  }).format(new Date(iso));
}

/** ?page= as a positive whole number (1 when missing or junk). */
export function pageNumber(raw: string | string[] | undefined): number {
  const n = typeof raw === "string" ? Number.parseInt(raw, 10) : 1;
  return Number.isFinite(n) && n > 0 ? Math.min(n, 1000) : 1;
}

/** +250788123456 → 0788 123 456, the way people write it. */
export function localPhone(e164: string): string {
  const d = e164.replace(/^\+250/, "0");
  return d.length === 10 ? `${d.slice(0, 4)} ${d.slice(4, 7)} ${d.slice(7)}` : e164;
}

/** "14:05" in Kigali time. */
export function formatTime(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Kigali" }).format(new Date(iso));
}

/** Opens a point in the phone's or browser's maps app; no maps key needed. */
export function mapsLink(lat: number, lng: number): string {
  return `https://www.google.com/maps/search/?api=1&query=${lat.toFixed(6)},${lng.toFixed(6)}`;
}

/** "2026-12-25" moved by whole days, as a calendar day. */
export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** A product web address from its name: "Sweet bananas (1 kg)" → "sweet-bananas-1-kg". */
export function slugify(name: string): string {
  return name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/, "");
}

/** The API's rule for web addresses. */
export const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
