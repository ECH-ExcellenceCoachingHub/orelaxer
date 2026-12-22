import { defaultLocale, getDictionary } from "@/i18n";

/**
 * ORELAXER: central business configuration.
 *
 * Every contact detail on the website is read from here. Values come from
 * environment variables (see `.env.example`) so they can be set per environment
 * without touching code.
 *
 * IMPORTANT: no contact detail is invented. Anything not yet supplied by the
 * business stays empty, and the interface degrades gracefully: WhatsApp buttons
 * fall back to copy-to-clipboard / email, and empty social links are hidden.
 */

const env = (value: string | undefined) => (value ?? "").trim();

/** WhatsApp number in international format, digits only, no "+" or spaces. e.g. 2507XXXXXXXX */
const whatsappNumber = env(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER).replace(/\D/g, "");

export const site = {
  name: "ORELAXER",
  legalName: env(process.env.NEXT_PUBLIC_LEGAL_NAME) || "ORELAXER",
  promise: "Your Journey. Our Responsibility.",
  tagline: "Rwanda · Journeys & Stays",
  description:
    "ORELAXER is a Rwanda-based travel and tourism company. We arrange gorilla trekking, safaris, Lake Kivu escapes, cultural experiences, accommodation and transport: one trusted host for your whole journey.",
  url: (env(process.env.NEXT_PUBLIC_SITE_URL) || "https://www.orelaxer.com").replace(/\/$/, ""),
  locale: "en",

  contact: {
    whatsappNumber,
    /** Human-readable phone, e.g. "+250 7XX XXX XXX" */
    phoneDisplay: env(process.env.NEXT_PUBLIC_PHONE_DISPLAY),
    email: env(process.env.NEXT_PUBLIC_CONTACT_EMAIL),
    addressLine: env(process.env.NEXT_PUBLIC_ADDRESS_LINE),
    city: env(process.env.NEXT_PUBLIC_ADDRESS_CITY) || "Kigali",
    country: "Rwanda",
    hours: env(process.env.NEXT_PUBLIC_OPENING_HOURS),
  },

  social: [
    { label: "Instagram", href: env(process.env.NEXT_PUBLIC_INSTAGRAM_URL) },
    { label: "Facebook", href: env(process.env.NEXT_PUBLIC_FACEBOOK_URL) },
    { label: "TikTok", href: env(process.env.NEXT_PUBLIC_TIKTOK_URL) },
    { label: "LinkedIn", href: env(process.env.NEXT_PUBLIC_LINKEDIN_URL) },
    { label: "YouTube", href: env(process.env.NEXT_PUBLIC_YOUTUBE_URL) },
  ].filter((s) => s.href.length > 0),
} as const;

export const isWhatsAppConfigured = site.contact.whatsappNumber.length >= 8;
export const isEmailConfigured = /.+@.+\..+/.test(site.contact.email);

const t = getDictionary(defaultLocale).nav;

export const mainNav = [
  { href: "/", label: t.home },
  { href: "/discover", label: t.discover },
  { href: "/experiences", label: t.experiences },
  { href: "/accommodation", label: t.accommodation },
  { href: "/transport", label: t.transport },
  { href: "/services", label: t.services },
  { href: "/about", label: t.about },
  { href: "/contact", label: t.contact },
] as const;

/** The ORELAXER Mall. Kept beside the main nav rather than in it, so the travel menu stays short. */
export const shopNav = { href: "/shop", label: getDictionary(defaultLocale).mall.nav.shop } as const;
