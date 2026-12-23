import type { Photo } from "@/content/images";

/** A website photo replaced in the admin, as the API returns it. */
export type SitePhoto = {
  key: string;
  imageUrl: string;
  width: number;
  height: number;
  alt: string | null;
  caption: string | null;
  credit: string | null;
  updatedAt: string;
};

/** The website's own photo, with the admin's replacement and text on top. */
export function withReplacement(base: Photo, replaced: SitePhoto | undefined): Photo {
  if (!replaced) return base;
  return {
    ...base,
    src: replaced.imageUrl,
    width: replaced.width,
    height: replaced.height,
    alt: replaced.alt ?? base.alt,
    caption: replaced.caption ?? base.caption,
    credit: replaced.credit ?? "ORELAXER",
    // The original's licence and source don't apply to the new photo.
    licence: "",
    licenceUrl: "",
    source: "",
  };
}
