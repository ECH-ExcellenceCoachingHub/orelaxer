import type { Metadata } from "next";
import { stayTypes, BUDGETS } from "@/content/stays";
import { destinations, destinationName } from "@/content/destinations";
import { site } from "@/config/site";
import { PageHero } from "@/components/ui/PageHero";
import { Photo } from "@/components/ui/Photo";
import { Eyebrow } from "@/components/ui/Brand";
import { Reveal } from "@/components/ui/Reveal";
import { WhatsAppLink } from "@/components/ui/WhatsAppLink";
import { EmailLink } from "@/components/ui/EmailLink";
import { StayFinder, type StayCard } from "@/components/stays/StayFinder";
import { FinalCta } from "@/components/home/FinalCta";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Accommodation in Rwanda: lodges, hotels, lakeside resorts & apartments",
  description:
    "Find the right stay in Rwanda: luxury lodges near the volcanoes, boutique hotels in Kigali, lakeside resorts on Lake Kivu, safari camps in Akagera and serviced apartments. Request options from ORELAXER.",
  path: "/accommodation",
  image: "kivu-palms-view",
});

const promises = [
  { title: "Matched, not listed", text: "We recommend stays that suit your route, pace and budget rather than pushing a fixed list." },
  { title: "Honest rates", text: "Prices and availability change by season. We confirm current rates in writing before you commit." },
  { title: "Joined-up journeys", text: "Your stays line up with your transfers, permits and activities, so the days flow." },
];

export default function AccommodationPage() {
  const cards: StayCard[] = stayTypes.map((s) => ({
    slug: s.slug,
    name: s.name,
    summary: s.summary,
    suits: s.suits,
    budgets: s.budgets,
    maxGuests: s.maxGuests,
    destinations: s.destinations.map((d) => ({ slug: d, name: destinationName(d) })),
    image: <Photo image={s.image} fill sizes="(min-width:1280px) 30vw, (min-width:768px) 46vw, 100vw" />,
  }));

  return (
    <>
      <PageHero
        image="kivu-palms-view"
        eyebrow="Accommodation"
        title="Stay comfortably."
        intro="From volcano-view lodges to lakeside terraces and calm city apartments, we find the place that makes the rest of your journey feel easy."
        crumbs={[{ name: "Accommodation", path: "/accommodation" }]}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <a href="#find" className="btn btn-light">Find a stay</a>
          <WhatsAppLink context={{ kind: "stay" }} variant="outline">Ask on WhatsApp</WhatsAppLink>
          <EmailLink context={{ kind: "stay" }} variant="outline">Ask by email</EmailLink>
        </div>
      </PageHero>

      <section className="border-b border-line">
        <ul className="container-x grid gap-10 py-14 md:grid-cols-3 lg:py-16">
          {promises.map((p, i) => (
            <Reveal as="li" key={p.title} delay={i * 90}>
              <p className="font-display text-headline leading-none text-tan" aria-hidden="true">0{i + 1}</p>
              <h2 className="mt-4 text-subtitle font-semibold">{p.title}</h2>
              <p className="t-body mt-2 text-stone">{p.text}</p>
            </Reveal>
          ))}
        </ul>
      </section>

      <section id="find" className="section-y scroll-mt-[var(--header-h)]">
        <div className="container-x">
          <div className="max-w-2xl">
            <Eyebrow>Find your stay</Eyebrow>
            <h2 className="t-heading mt-6">Where would you like to wake up?</h2>
            <p className="t-body mt-5 text-stone">
              Filter the kinds of stay we arrange, then send us a request. We reply with specific properties, photos and current rates.
            </p>
          </div>
          <div className="mt-12">
            <StayFinder
              stays={cards}
              destinations={destinations.map((d) => ({ slug: d.slug, name: d.name }))}
              budgets={BUDGETS}
              whatsappNumber={site.contact.whatsappNumber}
              email={site.contact.email}
            />
          </div>
          <p className="mt-16 max-w-3xl text-caption leading-relaxed text-stone">
            Photographs illustrate the type of setting and stay; they do not represent specific partner properties. Availability and rates are confirmed per request.
          </p>
        </div>
      </section>

      <FinalCta image="stay-lodge-fire" title="Rest well. Explore further." text="Tell us your route and we'll pair each stop with somewhere you'll be glad to return to in the evening." />
    </>
  );
}
