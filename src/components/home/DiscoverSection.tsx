import Link from "next/link";
import { getDestination } from "@/content/destinations";
import { getExperience } from "@/content/experiences";
import { Photo } from "@/components/ui/Photo";
import { Eyebrow } from "@/components/ui/Brand";
import { Reveal } from "@/components/ui/Reveal";
import { cn } from "@/lib/cn";

/**
 * Editorial composition: varied ratios and staggered offsets on a 12-column
 * grid, so destinations read like a magazine spread rather than a card grid.
 */
const layout = [
  { slug: "volcanoes-national-park", col: "lg:col-span-7", ratio: "aspect-[4/5] sm:aspect-[5/4] lg:aspect-[4/5]", offset: "" , sizes: "(min-width:1024px) 55vw, 100vw" },
  { slug: "lake-kivu", col: "lg:col-span-4 lg:col-start-9", ratio: "aspect-[3/4]", offset: "lg:mt-56", sizes: "(min-width:1024px) 32vw, 100vw" },
  { slug: "akagera-national-park", col: "lg:col-span-5", ratio: "aspect-[4/3]", offset: "lg:mt-20", sizes: "(min-width:1024px) 40vw, 100vw" },
  { slug: "nyungwe-national-park", col: "lg:col-span-6 lg:col-start-7", ratio: "aspect-[16/10]", offset: "lg:mt-24", sizes: "(min-width:1024px) 48vw, 100vw" },
  { slug: "kigali", col: "lg:col-span-4 lg:col-start-2", ratio: "aspect-square", offset: "lg:mt-8", sizes: "(min-width:1024px) 32vw, 100vw" },
  { slug: "nyanza-royal-heritage", col: "lg:col-span-5 lg:col-start-7", ratio: "aspect-[5/4]", offset: "lg:mt-40", sizes: "(min-width:1024px) 40vw, 100vw" },
];

export function DiscoverSection() {
  return (
    <section aria-labelledby="discover-title" className="section-y relative overflow-hidden">
      <div className="container-x">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Eyebrow>Discover Rwanda</Eyebrow>
            <h2 id="discover-title" className="t-heading mt-6 max-w-[16ch]">
              A small country with an extraordinary range.
            </h2>
          </div>
          <div className="lg:col-span-4 lg:col-start-9">
            <p className="t-body text-stone">
              Volcanoes and rainforest, savannah and great lakes, a creative capital and a living royal heritage, often only a few hours apart. Here is where we can take you.
            </p>
            <Link href="/discover#map" className="btn-ghost-link mt-6 text-kivu">
              Open the destination map <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>

        <ol className="mt-16 grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:mt-24 lg:grid-cols-12 lg:gap-y-0">
          {layout.map((item, i) => {
            const d = getDestination(item.slug)!;
            const exps = d.experiences.map((s) => getExperience(s)?.name).filter(Boolean).slice(0, 3);
            return (
              <Reveal as="li" key={d.slug} className={cn(item.col, item.offset, i === 0 && "sm:col-span-2 lg:col-span-7")}>
                <article className="group">
                  <Link href={`/discover/${d.slug}`} className="block" aria-label={`Discover ${d.name}`}>
                    <Reveal variant="sunrise" className={cn("relative overflow-hidden bg-sand", item.ratio)}>
                      <Photo
                        image={d.hero}
                        fill
                        sizes={item.sizes}
                        imgClassName="transition-transform duration-[1800ms] ease-[var(--ease-calm)] group-hover:scale-[1.045]"
                      />
                    </Reveal>
                  </Link>
                  <div className="mt-6 grid grid-cols-[auto_1fr] gap-x-5">
                    <span className="t-label pt-1.5 text-tan" aria-hidden="true">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <p className="t-label text-stone">{d.region}</p>
                      <h3 className="t-title mt-2">
                        <Link href={`/discover/${d.slug}`} className="transition-colors hover:text-kivu">
                          {d.name}
                        </Link>
                      </h3>
                      <p className="t-body mt-3 max-w-md text-stone">{d.tagline} {d.summary}</p>
                      {exps.length > 0 && (
                        <p className="mt-4 text-[0.8125rem] text-ink/80">
                          <span className="font-semibold">Suggested: </span>
                          {exps.join(" · ")}
                        </p>
                      )}
                      <Link href={`/discover/${d.slug}`} className="btn-ghost-link mt-5 text-kivu">
                        Discover destination <span aria-hidden="true">→</span>
                      </Link>
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
