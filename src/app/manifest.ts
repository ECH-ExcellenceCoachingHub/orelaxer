import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { tokens } from "@orelaxer/tokens/tokens";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${site.name}: Rwanda journeys & stays`,
    short_name: site.name,
    description: site.description,
    start_url: "/",
    display: "standalone",
    background_color: tokens.color.mistWhite,
    theme_color: tokens.color.volcanicInk,
    icons: [
      { src: "/brand/android-chrome-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/android-chrome-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
