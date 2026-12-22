import { defaultLocale, getDictionary } from "@/i18n";

/** Mall strings for the current locale (English until translations are approved). */
export const mallText = () => getDictionary(defaultLocale).mall;

/** Fills {placeholders}: fill("Pay {amount}", { amount: "RWF 1,000" }). */
export function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}

/** Product photos are served from /images; anything else is not shown. */
export function productImage(url: string | null, alt: string) {
  return url && url.startsWith("/images/") ? { src: url, alt } : undefined;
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
