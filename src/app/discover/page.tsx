import type { Metadata } from "next";
import Link from "next/link";
import { destinations } from "@/content/destinations";
import { PageHero } from "@/components/ui/PageHero";
import { Photo } from "@/components/ui/Photo";
import { Eyebrow, HorizonRule } from "@/components/ui/Brand";
import { BrandIcon } from "@/components/ui/BrandIcon";
import { Reveal } from "@/components/ui/Reveal";
import { RwandaMap } from "@/components/map/RwandaMap";
import { FinalCta } from "@/components/home/FinalCta";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Discover Rwanda: destinations, parks & lakes",
  description:
    "Explore Rwanda's destinations: Volcanoes National Park, Akagera, Lake Kivu, Nyungwe, Kigali, the Twin Lakes and the royal heritage of Nyanza. Seasons, highlights and how to combine them.",
  path: "/discover",
  image: "burera-islands",
});

const CATEGORIES = ["Wildlife & parks", "Lakes & leisure", "Culture & heritage", "City"] as const;

export default function DiscoverPage() {
  return (
    <>
      <PageHero
        image="burera-islands"
        eyebrow="Discover Rwanda"
        title="The land of a thousand hills."
        intro="Mountain gorillas and ancient rainforest, savannah and island-scattered lakes, a vibrant capital and a living royal heritage. Rwanda packs remarkable variety into a small, welcoming country."
        crumbs={[{ name: "Discover Rwanda", path: "/discover" }]}
      >
        <nav aria-label="Destination categories" className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <a key={c} href={`#${c.toLowerCase().replace(/[^a-z]+/g, "-")}`} className="rounded-full border border-mist/30 px-4 py-2 text-[0.8125rem] transition-colors hover:bg-mist hover:text-ink">
              {c}
            </a>
          ))}
          <a href="#map" className="rounded-full border border-mist/30 px-4 py-2 text-[0.8125rem] transition-colors hover:bg-mist hover:text-ink">
            Map
          </a>
        </nav>
      </PageHero>

      {CATEGORIES.map((cat, ci) => {
        const list = destinations.filter((d) => d.category === cat);
        if (!list.length) return null;
        return (
          <section key={cat} id={cat.toLowerCase().replace(/[^a-z]+/g, "-")} aria-labelledby={`cat-${ci}`} className={ci % 2 ? "bg-sand-soft" : ""}>
            <div className="container-x section-y">
              <Eyebrow>{`0${ci + 1}`}</Eyebrow>
              <h2 id={`cat-${ci}`} className="t-heading mt-5">{cat}</h2>
              <ul className="mt-14 space-y-20 lg:space-y-28">
                {list.map((d, i) => (
                  <Reveal as="li" key={d.slug}>
                    <article className="grid items-center gap-8 lg:grid-cols-12 lg:gap-14">
                      <Link
                        href={`/discover/${d.slug}`}
                        aria-label={`Discover ${d.name}`}
                        className={`group relative block overflow-hidden bg-sand lg:col-span-7 ${i % 2 ? "lg:order-2" : ""} ${i % 3 === 1 ? "arch-soft aspect-[5/4]" : "aspect-[16/11]"}`}
                      >
                        <Photo image={d.hero} fill sizes="(min-width:1024px) 55vw, 100vw" imgClassName="transition-transform duration-[1800ms] ease-[var(--ease-calm)] group-hover:scale-[1.04]" />
                      </Link>
                      <div className={`lg:col-span-5 ${i % 2 ? "lg:order-1" : ""}`}>
                        <p className="t-label flex items-center gap-2 text-stone">
                          <BrandIcon name="location" size={16} className="text-teal" /> {d.region}
                        </p>
                        <h3 className="t-title mt-3">{d.name}</h3>
                        <p className="t-quote mt-4 text-kivu">{d.tagline}</p>
                        <p className="t-body mt-4 text-stone">{d.summary}</p>
                        <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-line pt-5 text-[0.875rem]">
                          <div>
                            <dt className="t-label text-teal">Best time</dt>
                            <dd className="mt-1.5">{d.bestTime.headline}</dd>
                          </div>
                          <div>
                            <dt className="t-label text-teal">Suggested stay</dt>
                            <dd className="mt-1.5">{d.duration.replace(/^Guidance:\s*/, "").split(",")[0]}</dd>
                          </div>
                        </dl>
                        <Link href={`/discover/${d.slug}`} className="btn btn-primary mt-8">Discover destination</Link>
                      </div>
                    </article>
                  </Reveal>
                ))}
              </ul>
            </div>
          </section>
        );
      })}

      <section id="map" aria-labelledby="map-title" className="section-y">
        <div className="container-x">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <Eyebrow>Travel map</Eyebrow>
              <h2 id="map-title" className="t-heading mt-5">See how it all fits together.</h2>
            </div>
            <p className="t-body text-stone lg:col-span-4 lg:col-start-9">
              Rwanda is compact, but its hills make journeys slower than distances suggest. Select a destination to learn more, and we&rsquo;ll plan realistic travel times for you.
            </p>
          </div>
          <div className="mt-12">
            <RwandaMap
              points={destinations.map((d) => ({ slug: d.slug, name: d.name, region: d.region, summary: d.summary, coords: d.coords, category: d.category }))}
            />
          </div>
          <HorizonRule className="mt-20" />
        </div>
      </section>

      <FinalCta image="volcanoes-sunset" title="Not sure where to start?" text="Tell us what excites you and how long you have. We'll suggest a route that makes sense, season, pace and all." />
    </>
  );
}
