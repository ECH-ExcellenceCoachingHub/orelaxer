import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { destinations } from "@/content/destinations";
import { experiences } from "@/content/experiences";
import { articles } from "@/content/articles";
import { transportServices, vehicles } from "@/content/transport";
import { photo, type ImageKey } from "@/content/images";
import { CONTENT_UPDATED } from "@/lib/seo";

type Freq = "weekly" | "monthly" | "yearly";

/**
 * XML sitemap with image entries, served at /sitemap.xml and linked from robots.txt.
 * Submit it in Google Search Console and Bing Webmaster Tools after each launch.
 * Bump NEXT_PUBLIC_CONTENT_UPDATED when content changes (kept static so it prerenders).
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const url = (path: string) => `${site.url}${path === "/" ? "" : path}`;
  const images = (keys: ImageKey[]) => [...new Set(keys)].map((k) => url(photo(k).src));
  const entry = (path: string, priority: number, changeFrequency: Freq = "monthly", imageKeys: ImageKey[] = []) => ({
    url: url(path),
    lastModified: CONTENT_UPDATED,
    changeFrequency,
    priority,
    ...(imageKeys.length ? { images: images(imageKeys) } : {}),
  });

  return [
    entry("/", 1, "weekly", ["kivu-golden-canoe", ...destinations.map((d) => d.hero)]),
    entry("/experiences", 0.9, "monthly", experiences.map((e) => e.hero)),
    entry("/discover", 0.9, "monthly", destinations.map((d) => d.hero)),
    entry("/plan", 0.9, "monthly", ["burera-travellers"]),
    ...experiences.map((e) => entry(`/experiences/${e.slug}`, 0.9, "monthly", [e.hero, ...e.gallery])),
    ...destinations.map((d) => entry(`/discover/${d.slug}`, 0.8, "monthly", [d.hero, ...d.gallery])),
    entry("/accommodation", 0.8, "monthly", ["kivu-palms-view"]),
    entry("/transport", 0.8, "monthly", ["road-kivu-belt", ...vehicles.map((v) => v.image), ...transportServices.map((s) => s.image)]),
    entry("/services", 0.7, "monthly", ["kigali-city-hills"]),
    entry("/contact", 0.7),
    entry("/faq", 0.7),
    entry("/inspiration", 0.6),
    ...articles.map((a) => entry(`/inspiration/${a.slug}`, 0.6, "monthly", [a.hero])),
    entry("/about", 0.6, "monthly", ["volcanoes-ridge-view"]),
    entry("/credits", 0.2, "yearly"),
    entry("/privacy", 0.2, "yearly"),
    entry("/delete-account", 0.1, "yearly"),
    entry("/terms", 0.2, "yearly"),
  ];
}
