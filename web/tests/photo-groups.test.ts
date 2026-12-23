import { describe, expect, it } from "vitest";
import { allPhotos, photo } from "@/content/images";
import { homePagePhotos, photoSections } from "@/content/photo-groups";
import { withReplacement, type SitePhoto } from "@/lib/site-photo";

describe("website photo sections", () => {
  it("lists every photo exactly once", () => {
    const listed = photoSections.flatMap((s) => s.keys);
    expect(new Set(listed).size).toBe(listed.length);
    expect(new Set(listed)).toEqual(new Set(allPhotos().map((p) => p.key)));
  });

  it("the home page group only names real photos", () => {
    const all = new Set(allPhotos().map((p) => p.key));
    for (const k of homePagePhotos) expect(all.has(k), k).toBe(true);
  });
});

describe("a replaced photo", () => {
  const base = photo("kivu-jetty");
  const replaced: SitePhoto = {
    key: "kivu-jetty",
    imageUrl: "https://d1.cloudfront.net/site-photos/kivu-jetty/a.jpg",
    width: 1200,
    height: 800,
    alt: null,
    caption: "Our boat at sunrise",
    credit: null,
    updatedAt: "2026-12-23T10:00:00Z",
  };

  it("shows the new file and text, keeping the website's own where none is given", () => {
    const p = withReplacement(base, replaced);
    expect(p).toMatchObject({ src: replaced.imageUrl, width: 1200, height: 800, caption: "Our boat at sunrise", alt: base.alt, credit: "ORELAXER" });
    // The original's licence no longer applies.
    expect(p.licence).toBe("");
    expect(p.source).toBe("");
  });

  it("changes nothing when the photo isn't replaced", () => {
    expect(withReplacement(base, undefined)).toBe(base);
  });
});
