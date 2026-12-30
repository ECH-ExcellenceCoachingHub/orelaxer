import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { experiences, getExperience, PERMIT_NOTE } from "@/content/experiences";
import { destinationName, getDestination } from "@/content/destinations";
import { PageHero } from "@/components/ui/PageHero";
import { Photo } from "@/components/ui/Photo";
import { Gallery } from "@/components/ui/Gallery";
import { Eyebrow, ReflectionBars } from "@/components/ui/Brand";
import { BrandIcon } from "@/components/ui/BrandIcon";
import { WhatsAppLink } from "@/components/ui/WhatsAppLink";
import { EmailLink } from "@/components/ui/EmailLink";
import { FinalCta } from "@/components/home/FinalCta";
import { JsonLd, ORG_ID, absoluteUrl, pageMetadata } from "@/lib/seo";
import { photo } from "@/content/images";

/**
 * Every part of this page depends on the slug, so there is no shared App Shell
 * worth prefetching across links. Each slug is still prerendered via
 * generateStaticParams and prefetched per link in production.
 */
export const instant = false;

export function generateStaticParams() {
  return experiences.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: PageProps<"/experiences/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const e = getExperience(slug);
  if (!e) return {};
  return pageMetadata({
    title: `${e.name} in Rwanda`,
    description: `${e.summary} What to expect, how to prepare, and how ORELAXER arranges it.`,
    path: `/experiences/${e.slug}`,
    image: e.hero,
  });
}

export default async function ExperiencePage({ params }: PageProps<"/experiences/[slug]">) {
  const { slug } = await params;
  const e = getExperience(slug);
  if (!e) notFound();
  const wa = { kind: "experience" as const, name: e.name, destination: destinationName(e.where[0]) };
  const others = experiences.filter((x) => x.slug !== e.slug).slice(0, 3);

  return (
    <>
      <PageHero
        image={e.hero}
        eyebrow={`${e.category} · ${e.where.map(destinationName).join(", ")}`}
        title={e.name}
        intro={e.tagline}
        crumbs={[{ name: "Experiences", path: "/experiences" }, { name: e.name, path: `/experiences/${e.slug}` }]}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <WhatsAppLink context={wa} variant="light">Booking enquiry</WhatsAppLink>
          <EmailLink context={wa} variant="outline">Enquire by email</EmailLink>
          <Link href={`/plan?interest=${e.slug}`} className="btn btn-outline">Add to my journey</Link>
        </div>
      </PageHero>

      <section className="section-y">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Eyebrow>The experience</Eyebrow>
            <div className="mt-6 space-y-5">
              {e.description.map((p, i) => (
                <p key={i} className={i === 0 ? "t-lead" : "t-body text-stone"}>{p}</p>
              ))}
            </div>
          </div>
          <aside className="self-start border border-line bg-card p-7 lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:col-span-4 lg:col-start-9">
            <dl className="space-y-6">
              <div>
                <dt className="t-label flex items-center gap-2 text-teal"><BrandIcon name="calendar" size={18} /> Duration</dt>
                <dd className="mt-2 text-body">{e.duration}</dd>
              </div>
              <div>
                <dt className="t-label flex items-center gap-2 text-teal"><BrandIcon name="location" size={18} /> Where</dt>
                <dd className="mt-2 text-body">
                  {e.where.map((w, i) => (
                    <span key={w}>
                      {i > 0 && ", "}
                      <Link href={`/discover/${w}`} className="underline underline-offset-4 hover:text-kivu">{getDestination(w)?.name}</Link>
                    </span>
                  ))}
                </dd>
              </div>
            </dl>
            <p className="mt-6 border-t border-line pt-5 text-caption leading-relaxed text-stone">{e.note ?? PERMIT_NOTE}</p>
            <div className="mt-6 flex flex-col gap-3">
              <WhatsAppLink context={wa} variant="primary">Enquire on WhatsApp</WhatsAppLink>
              <EmailLink context={wa} variant="outline">Enquire by email</EmailLink>
              <Link href={`/plan?interest=${e.slug}`} className="btn btn-outline">Use the journey planner</Link>
            </div>
          </aside>
        </div>
      </section>

      <section className="bg-sand-soft section-y">
        <div className="container-x grid gap-14 lg:grid-cols-2">
          <div>
            <Eyebrow>What to expect</Eyebrow>
            <ul className="mt-8 space-y-5">
              {e.expect.map((x) => (
                <li key={x} className="grid grid-cols-[1.5rem_1fr] gap-3 text-body leading-relaxed">
                  <ReflectionBars className="mt-2 scale-75" />
                  <span>{x}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <Eyebrow tone="tan">How to prepare</Eyebrow>
            <ul className="mt-8 space-y-5">
              {e.prepare.map((x) => (
                <li key={x} className="grid grid-cols-[1.5rem_1fr] gap-3 text-body leading-relaxed">
                  <ReflectionBars tone="tan" className="mt-2 scale-75" />
                  <span>{x}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="container-x mt-14">
          <p className="max-w-3xl border-l-2 border-tan pl-5 text-body leading-relaxed text-stone">
            {PERMIT_NOTE} A WhatsApp enquiry is a request for assistance, not a confirmed booking.
          </p>
        </div>
      </section>

      <Gallery images={e.gallery} title={`${e.name} in pictures`} />

      <section className="border-t border-line section-y">
        <div className="container-x">
          <Eyebrow>More experiences</Eyebrow>
          <ul className="mt-10 grid gap-10 md:grid-cols-3">
            {others.map((o) => (
              <li key={o.slug}>
                <Link href={`/experiences/${o.slug}`} className="group block">
                  <div className="relative aspect-[4/3] overflow-hidden bg-sand">
                    <Photo image={o.hero} fill sizes="(min-width:768px) 31vw, 100vw" imgClassName="transition-transform duration-[1600ms] group-hover:scale-[1.04]" />
                  </div>
                  <p className="t-label mt-4 text-teal">{o.category}</p>
                  <h3 className="t-title mt-2 group-hover:text-kivu">{o.name}</h3>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <FinalCta image={e.gallery[e.gallery.length - 1]} title={`Arrange ${e.name.toLowerCase()} with us.`} />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "TouristTrip",
          name: e.name,
          description: e.summary,
          url: absoluteUrl(`/experiences/${e.slug}`),
          image: absoluteUrl(photo(e.hero).src),
          itinerary: e.where.map((w) => ({ "@type": "TouristDestination", name: destinationName(w) })),
          provider: { "@id": ORG_ID },
        }}
      />
    </>
  );
}
