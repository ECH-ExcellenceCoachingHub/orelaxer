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

export function organizationJsonLd() {
  const contactPoint = site.contact.whatsappNumber
    ? [{ "@type": "ContactPoint", telephone: `+${site.contact.whatsappNumber}`, contactType: "customer service", availableLanguage: ["English"] }]
    : undefined;
  return {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    name: site.name,
    slogan: site.promise,
    description: site.description,
    url: site.url,
    logo: `${site.url}/brand/android-chrome-512.png`,
    image: `${site.url}${photo("kivu-golden-canoe").src}`,
    areaServed: { "@type": "Country", name: "Rwanda" },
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

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: absoluteUrl(it.path) })),
  };
}
