import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { destinations, getDestination } from "@/content/destinations";
import { getExperience } from "@/content/experiences";
import { PageHero } from "@/components/ui/PageHero";
import { Photo } from "@/components/ui/Photo";
import { Gallery } from "@/components/ui/Gallery";
import { Eyebrow, ReflectionBars } from "@/components/ui/Brand";
import { BrandIcon } from "@/components/ui/BrandIcon";
import { Reveal } from "@/components/ui/Reveal";
import { WhatsAppLink } from "@/components/ui/WhatsAppLink";
import { EmailLink } from "@/components/ui/EmailLink";
import { FinalCta } from "@/components/home/FinalCta";
import { JsonLd, ORG_ID, absoluteUrl, pageMetadata } from "@/lib/seo";
import { photo } from "@/content/images";
import { sitePhoto } from "@/lib/site-photos";

/**
 * Every part of this page depends on the slug, so there is no shared App Shell
 * worth prefetching across links. Each slug is still prerendered via
 * generateStaticParams and prefetched per link in production.
 */
export const instant = false;

export function generateStaticParams() {
  return destinations.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: PageProps<"/discover/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const d = getDestination(slug);
  if (!d) return {};
  return pageMetadata({
    title: `${d.name}${/rwanda/i.test(d.name) ? "" : ", Rwanda"}: travel guide & tours`,
    description: `${d.summary} Best time to visit, highlights, activities and how ORELAXER can arrange your visit.`,
    path: `/discover/${d.slug}`,
    image: d.hero,
  });
}

export default async function DestinationPage({ params }: PageProps<"/discover/[slug]">) {
  const { slug } = await params;
  const d = getDestination(slug);
  if (!d) notFound();
  const firstShot = await sitePhoto(d.gallery[0]);

  const exps = d.experiences.map(getExperience).filter((e) => !!e);
  const related = destinations.filter((x) => x.slug !== d.slug).sort((a, b) => Number(b.category === d.category) - Number(a.category === d.category)).slice(0, 3);

  return (
    <>
      <PageHero
        image={d.hero}
        eyebrow={d.region}
        title={d.name}
        intro={d.tagline}
        crumbs={[{ name: "Discover Rwanda", path: "/discover" }, { name: d.shortName, path: `/discover/${d.slug}` }]}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link href={`/plan?destination=${d.slug}`} className="btn btn-light">Plan a visit</Link>
          <WhatsAppLink context={{ kind: "destination", name: d.name }} variant="outline">Ask on WhatsApp</WhatsAppLink>
          <EmailLink context={{ kind: "destination", name: d.name }} variant="outline">Ask by email</EmailLink>
        </div>
      </PageHero>

      {/* Introduction + key facts */}
      <section className="section-y">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Eyebrow>Introduction</Eyebrow>
            <div className="mt-6 space-y-5">
              {d.intro.map((p, i) => (
                <p key={i} className={i === 0 ? "t-lead" : "t-body text-stone"}>{p}</p>
              ))}
            </div>
          </div>
          <aside className="lg:col-span-4 lg:col-start-9" aria-label="Key facts">
            <dl className="divide-y divide-line border-y border-line">
              <Fact icon="calendar" term="Best time to visit" detail={<><span className="font-semibold">{d.bestTime.headline}.</span> {d.bestTime.text}</>} />
              <Fact icon="planning" term="Suggested duration" detail={d.duration} />
              <Fact icon="transport" term="Getting there" detail={d.gettingThere} />
            </dl>
          </aside>
        </div>
      </section>

      {/* Why visit */}
      <section className="on-dark bg-kivu text-mist">
        <div className="pattern-chevron-blue h-12" aria-hidden="true" />
        <div className="container-x section-y !pt-16 grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Eyebrow tone="sand">Why visit</Eyebrow>
            <h2 className="t-heading mt-5">Reasons to go.</h2>
          </div>
          <ol className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:col-span-8">
            {d.whyVisit.map((w, i) => (
              <Reveal as="li" key={i} delay={(i % 2) * 120} className="border-t border-mist/20 pt-5">
                <span className="t-label text-sand/80">{String(i + 1).padStart(2, "0")}</span>
                <p className="mt-3 text-subtitle leading-relaxed">{w}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Attractions */}
      <section className="section-y">
        <div className="container-x grid items-start gap-14 lg:grid-cols-12">
          <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:col-span-5">
            <Reveal variant="sunrise" className="arch relative aspect-[4/5] bg-sand">
              <Photo image={d.gallery[0]} fill sizes="(min-width:1024px) 38vw, 100vw" />
            </Reveal>
            <p className="t-caption mt-3 text-stone">{firstShot.caption} · Photo: {firstShot.credit}</p>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <Eyebrow>Main attractions</Eyebrow>
            <h2 className="t-heading mt-5">What not to miss.</h2>
            <ul className="mt-10 divide-y divide-line border-y border-line">
              {d.attractions.map((a) => (
                <li key={a.name} className="py-6">
                  <h3 className="text-subtitle font-semibold">{a.name}</h3>
                  <p className="t-body mt-2 text-stone">{a.text}</p>
                </li>
              ))}
            </ul>
            <h3 className="t-label mt-12 text-teal">Activities</h3>
            <ul className="mt-5 flex flex-wrap gap-2">
              {d.activities.map((a) => (
                <li key={a} className="rounded-full border border-line bg-card px-4 py-2 text-body-small">{a}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Experiences here */}
      {exps.length > 0 && (
        <section className="bg-sand-soft section-y">
          <div className="container-x">
            <Eyebrow>Experiences here</Eyebrow>
            <ul className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
              {exps.map((e) => (
                <li key={e.slug}>
                  <Link href={`/experiences/${e.slug}`} className="group block">
                    <div className="relative aspect-[4/5] overflow-hidden bg-sand">
                      <Photo image={e.hero} fill sizes="(min-width:1024px) 22vw, (min-width:768px) 45vw, 100vw" imgClassName="transition-transform duration-[1600ms] group-hover:scale-[1.04]" />
                    </div>
                    <p className="t-label mt-4 text-teal">{e.category}</p>
                    <h3 className="mt-2 text-subtitle font-semibold group-hover:text-kivu">{e.name}</h3>
                    <p className="mt-1.5 text-body text-stone">{e.tagline}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <Gallery images={d.gallery.slice(1)} title={`${d.shortName} in pictures`} />

      {/* Related */}
      <section className="border-t border-line section-y">
        <div className="container-x">
          <div className="flex items-end justify-between gap-6">
            <div>
              <Eyebrow>Related destinations</Eyebrow>
              <h2 className="t-heading mt-5">Combine it with…</h2>
            </div>
            <ReflectionBars className="hidden sm:inline-flex" />
          </div>
          <ul className="mt-12 grid gap-10 md:grid-cols-3">
            {related.map((r) => (
              <li key={r.slug}>
                <Link href={`/discover/${r.slug}`} className="group block">
                  <div className="relative aspect-[4/3] overflow-hidden bg-sand">
                    <Photo image={r.hero} fill sizes="(min-width:768px) 31vw, 100vw" imgClassName="transition-transform duration-[1600ms] group-hover:scale-[1.04]" />
                  </div>
                  <p className="t-label mt-4 text-stone">{r.region}</p>
                  <h3 className="t-title mt-2 group-hover:text-kivu">{r.name}</h3>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <FinalCta image={d.gallery[d.gallery.length - 1]} title={`Plan your visit to ${d.shortName}.`} text="Share your dates and travel style; we'll suggest how long to stay, where to sleep and what to combine it with." />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "TouristDestination",
          name: d.name,
          description: d.summary,
          url: absoluteUrl(`/discover/${d.slug}`),
          image: absoluteUrl(photo(d.hero).src),
          geo: { "@type": "GeoCoordinates", latitude: d.coords[0], longitude: d.coords[1] },
          containedInPlace: { "@type": "Country", name: "Rwanda" },
          touristType: d.activities,
          provider: { "@id": ORG_ID },
        }}
      />
    </>
  );
}

function Fact({ icon, term, detail }: { icon: "calendar" | "planning" | "transport"; term: string; detail: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[2rem_1fr] gap-x-4 py-6">
      <BrandIcon name={icon} size={26} className="mt-0.5 text-kivu" />
      <div>
        <dt className="t-label text-teal">{term}</dt>
        <dd className="mt-2 text-body leading-relaxed text-ink/85">{detail}</dd>
      </div>
    </div>
  );
}
