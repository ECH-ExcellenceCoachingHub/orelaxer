import { site } from "@/config/site";
import { articles } from "@/content/articles";
import { destinations } from "@/content/destinations";
import { experiences, PERMIT_NOTE } from "@/content/experiences";
import { photo, type ImageKey } from "@/content/images";
import { services } from "@/content/services";
import { BUDGETS, stayTypes } from "@/content/stays";
import { LUGGAGE_OPTIONS, transportServices, vehicles } from "@/content/transport";
import { getSitePhotos } from "@/lib/site-photos";
import { withReplacement } from "@/lib/site-photo";
import { ARRANGEMENTS, INTERESTS, TRAVEL_STYLES } from "@/lib/whatsapp";

/**
 * The website's travel content for the ORELAXER app's Travel tab: the same
 * destinations, experiences, stays, transport and articles, with photos
 * (including any replaced in the admin) as absolute, phone-sized URLs.
 * One source of truth: change the content here and both update.
 */
export async function GET() {
  const replaced = await getSitePhotos();

  const image = (key: ImageKey) => {
    const p = withReplacement(photo(key), replaced[key]);
    const src = p.src.startsWith("http") ? p.src : `${site.url}${p.src}`;
    const sized = (w: number) => `${site.url}/_next/image?url=${encodeURIComponent(p.src)}&w=${w}&q=75`;
    return { url: sized(1080), thumb: sized(640), original: src, width: p.width, height: p.height, alt: p.alt, caption: p.caption, credit: p.credit };
  };

  const body = {
    version: 1,
    siteUrl: site.url,
    whatsappNumber: site.contact.whatsappNumber,
    email: site.contact.email,
    permitNote: PERMIT_NOTE,
    interests: INTERESTS,
    travelStyles: TRAVEL_STYLES,
    arrangements: ARRANGEMENTS,
    budgets: BUDGETS,
    luggage: LUGGAGE_OPTIONS,
    services: services.map((s) => ({ ...s, image: image(s.image) })),
    destinations: destinations.map((d) => ({ ...d, hero: image(d.hero), gallery: d.gallery.map(image) })),
    experiences: experiences.map((e) => ({ ...e, hero: image(e.hero), gallery: e.gallery.map(image) })),
    stays: stayTypes.map((s) => ({ ...s, image: image(s.image) })),
    transport: transportServices.map((t) => ({ ...t, image: image(t.image) })),
    vehicles: vehicles.map((v) => ({ ...v, image: image(v.image) })),
    articles: articles.map((a) => ({ ...a, hero: image(a.hero) })),
  };

  return Response.json(body, { headers: { "cache-control": "public, max-age=300, stale-while-revalidate=3600" } });
}
