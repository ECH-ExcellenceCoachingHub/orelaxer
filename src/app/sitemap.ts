import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { destinations } from "@/content/destinations";
import { experiences } from "@/content/experiences";
import { articles } from "@/content/articles";

/** Bump when content changes (kept static so the sitemap prerenders). */
const LAST_UPDATED = process.env.NEXT_PUBLIC_CONTENT_UPDATED || "2026-12-09";

export default function sitemap(): MetadataRoute.Sitemap {
  const url = (path: string) => `${site.url}${path}`;
  const entry = (path: string, priority: number, changeFrequency: "weekly" | "monthly" | "yearly" = "monthly") => ({
    url: url(path),
    lastModified: LAST_UPDATED,
    changeFrequency,
    priority,
  });

  return [
    entry("/", 1, "weekly"),
    entry("/plan", 0.9),
    entry("/discover", 0.9),
    entry("/experiences", 0.9),
    entry("/accommodation", 0.8),
    entry("/transport", 0.8),
    entry("/services", 0.7),
    entry("/about", 0.6),
    entry("/contact", 0.7),
    entry("/inspiration", 0.6),
    entry("/faq", 0.6),
    ...destinations.map((d) => entry(`/discover/${d.slug}`, 0.8)),
    ...experiences.map((e) => entry(`/experiences/${e.slug}`, 0.8)),
    ...articles.map((a) => entry(`/inspiration/${a.slug}`, 0.5)),
    entry("/credits", 0.2, "yearly"),
    entry("/privacy", 0.2, "yearly"),
    entry("/terms", 0.2, "yearly"),
  ];
}
