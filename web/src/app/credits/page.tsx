import type { Metadata } from "next";
import Image from "next/image";
import { allPhotos, photo } from "@/content/images";
import { heroFilm } from "@/content/videos";
import { SimpleHero } from "@/components/ui/PageHero";
import { pageMetadata } from "@/lib/seo";
import { getSitePhotos } from "@/lib/site-photos";

export const metadata: Metadata = pageMetadata({
  title: "Image credits & licences",
  description: "Credits and licences for the photographs used on the ORELAXER website.",
  path: "/credits",
});

export default async function CreditsPage() {
  // Open-licensed photos only; ORELAXER's own vehicle photos have no source to credit.
  // Photos replaced in the admin are no longer shown, so they drop off this list.
  const replaced = await getSitePhotos();
  const photos = allPhotos().filter((p) => p.source && !replaced[p.key]);
  return (
    <>
      <SimpleHero
        eyebrow="Credits"
        title="The photographers behind these pages."
        intro="Every photograph on this site was taken in Rwanda and is used under an open licence. Thank you to the photographers who share their work."
        crumbs={[{ name: "Image credits", path: "/credits" }]}
      />
      <section className="section-y">
        <div className="container-x">
          <div className="max-w-3xl space-y-4 text-body leading-relaxed text-stone">
            <p>
              Images are sourced from Wikimedia Commons under CC0, CC BY or CC BY-SA licences. We resized each one and applied a light, consistent colour grade (slight warmth and softened shadows). Where the licence is CC BY-SA, the adapted version is shared under the same licence.
            </p>
            <p>Brand patterns, icons and the logo are original ORELAXER artwork. Typefaces: Cormorant Garamond and Manrope, both under the SIL Open Font License 1.1.</p>
          </div>
          <div className="mt-14 max-w-3xl text-body leading-relaxed text-stone">
            <h2 className="t-label text-ink">Homepage film</h2>
            <p className="mt-4">
              The background film on the homepage is animated from six of the photographs below (slow camera moves, dissolves and a light colour grade):{" "}
              {heroFilm.shots.map((k, i) => {
                const p = photo(k);
                return (
                  <span key={k}>
                    {p.caption} by {p.credit} ({p.licence}){i < heroFilm.shots.length - 1 ? "; " : "."}
                  </span>
                );
              })}{" "}
              Where a photograph is CC BY-SA, the film is shared under the same licence.
            </p>
          </div>
          <h2 className="t-label mt-14 text-ink">Photographs</h2>
          <ul className="mt-6 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {photos.map((p) => (
              <li key={p.key} className="text-caption leading-relaxed">
                <div className="relative aspect-[4/3] overflow-hidden bg-sand">
                  <Image src={p.src} alt={p.alt} fill sizes="(min-width:1280px) 22vw, (min-width:640px) 45vw, 100vw" quality={60} className="object-cover" />
                </div>
                <p className="mt-3 font-semibold text-ink">{p.caption}</p>
                <p className="text-stone">
                  {p.credit ? <>Photo: {p.credit}. </> : null}
                  {p.licenceUrl ? <a href={p.licenceUrl} target="_blank" rel="noopener noreferrer license" className="underline underline-offset-2">{p.licence}</a> : p.licence}
                  {" · "}
                  <a href={p.source} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">Source</a>
                  {" · Resized and colour graded"}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
