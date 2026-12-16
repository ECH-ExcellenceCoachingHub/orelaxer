import type { Metadata } from "next";
import { site } from "@/config/site";
import { photo, type ImageKey } from "@/content/images";

/** Consistent per-page metadata: unique title, description, canonical URL, Open Graph and Twitter. */
export function pageMetadata({
  title,
  description,
  path,
  image = "kivu-golden-canoe",
  type = "website",
}: {
  title: string;
  description: string;
  path: string;
  image?: ImageKey;
  type?: "website" | "article";
}): Metadata {
  const p = photo(image);
  const url = path === "/" ? "/" : path;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type,
      url,
      title: `${title} | ${site.name}`,
      description,
      siteName: site.name,
      locale: "en_GB",
      images: [{ url: p.src, width: p.width, height: p.height, alt: p.alt }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${site.name}`,
      description,
      images: [p.src],
    },
  };
}

export const absoluteUrl = (path: string) => `${site.url}${path === "/" ? "" : path}`;

/** JSON-LD helper (rendered as a <script type="application/ld+json">). */
export function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  return (
    <script
      type="application/ld+json"
      // Escaping "<" prevents breaking out of the script element.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

/** Stable schema.org ids so other JSON-LD blocks can point at the business and the site. */
export const ORG_ID = `${site.url}/#organization`;
export const WEBSITE_ID = `${site.url}/#website`;

/** Date the content was last reviewed (also used by the sitemap). Static so pages prerender. */
export const CONTENT_UPDATED = process.env.NEXT_PUBLIC_CONTENT_UPDATED || "2026-12-09";

export function organizationJsonLd() {
  const telephone = site.contact.whatsappNumber ? `+${site.contact.whatsappNumber}` : undefined;
  const contactPoint = telephone
    ? [{ "@type": "ContactPoint", telephone, contactType: "customer service", availableLanguage: ["English"], areaServed: "Worldwide" }]
    : undefined;
  return {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    "@id": ORG_ID,
    name: site.name,
    slogan: site.promise,
    description: site.description,
    url: site.url,
    logo: `${site.url}/brand/android-chrome-512.png`,
    image: `${site.url}${photo("kivu-golden-canoe").src}`,
    areaServed: { "@type": "Country", name: "Rwanda" },
    knowsAbout: [
      "Gorilla trekking in Volcanoes National Park",
      "Akagera National Park safaris",
      "Nyungwe National Park chimpanzee and canopy walks",
      "Lake Kivu holidays",
      "Rwanda cultural tours",
      "Kigali city tours",
      "Rwanda accommodation",
      "Kigali International Airport transfers",
    ],
    ...(telephone ? { telephone } : {}),
    address: {
      "@type": "PostalAddress",
      ...(site.contact.addressLine ? { streetAddress: site.contact.addressLine } : {}),
      addressLocality: site.contact.city,
      addressCountry: "RW",
    },
    ...(site.contact.email ? { email: site.contact.email } : {}),
    ...(contactPoint ? { contactPoint } : {}),
    ...(site.social.length ? { sameAs: site.social.map((s) => s.href) } : {}),
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: site.name,
    alternateName: "ORELAXER Rwanda",
    url: site.url,
    description: site.description,
    inLanguage: "en",
    publisher: { "@id": ORG_ID },
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: absoluteUrl(it.path) })),
  };
}
