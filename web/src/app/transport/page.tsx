import type { Metadata } from "next";
import Link from "next/link";
import { transportServices, vehicles, LUGGAGE_OPTIONS } from "@/content/transport";
import { site } from "@/config/site";
import { PageHero } from "@/components/ui/PageHero";
import { Photo } from "@/components/ui/Photo";
import { BrandIcon } from "@/components/ui/BrandIcon";
import { Eyebrow, ReflectionBars } from "@/components/ui/Brand";
import { Reveal } from "@/components/ui/Reveal";
import { WhatsAppLink } from "@/components/ui/WhatsAppLink";
import { EmailLink } from "@/components/ui/EmailLink";
import { Suspense } from "react";
import { TransportForm, TransportFormFromParams } from "@/components/transport/TransportForm";
import { pageMetadata } from "@/lib/seo";
import { cn } from "@/lib/cn";

export const metadata: Metadata = pageMetadata({
  title: "Transport in Rwanda: airport transfers, car hire & chauffeurs",
  description:
    "Kigali airport pickup and drop-off, private car hire, chauffeur services, safari vehicles and intercity transfers across Rwanda. Request transport from ORELAXER on WhatsApp.",
  path: "/transport",
  image: "road-kivu-belt",
});

const routes = [
  { from: "Kigali", to: "Musanze · Volcanoes", time: "about 2–2.5 hours" },
  { from: "Kigali", to: "Rubavu · Lake Kivu", time: "about 3–3.5 hours" },
  { from: "Kigali", to: "Akagera (south gate)", time: "about 2.5 hours" },
  { from: "Kigali", to: "Nyungwe", time: "about 5–6 hours" },
  { from: "Musanze", to: "Rubavu", time: "about 1.5 hours" },
];

export default function TransportPage() {
  const formProps = {
    services: transportServices.map((s) => s.name),
    luggage: LUGGAGE_OPTIONS,
    whatsappNumber: site.contact.whatsappNumber,
    email: site.contact.email,
  };
  return (
    <>
      <PageHero
        image="road-kivu-belt"
        eyebrow="Transport"
        title="Travel with ease."
        intro="Reliable, comfortable transport from the moment you land, on winding hill roads, park tracks and lakeside drives."
        crumbs={[{ name: "Transport", path: "/transport" }]}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <a href="#request" className="btn btn-light">Request transport</a>
          <WhatsAppLink context={{ kind: "transport" }} variant="outline">Ask on WhatsApp</WhatsAppLink>
          <EmailLink context={{ kind: "transport" }} variant="outline">Ask by email</EmailLink>
        </div>
      </PageHero>

      <section className="section-y">
        <div className="container-x">
          <div className="max-w-2xl">
            <Eyebrow>Services</Eyebrow>
            <h2 className="t-heading mt-6">The road is part of the story.</h2>
          </div>
          <ul className="mt-14 grid gap-px border border-line bg-line md:grid-cols-2 xl:grid-cols-3">
            {transportServices.map((s, i) => (
              <Reveal as="li" key={s.slug} delay={(i % 3) * 80} className="flex flex-col bg-mist">
                <div className="relative aspect-[16/10] overflow-hidden bg-sand">
                  <Photo image={s.image} fill sizes="(min-width:1280px) 32vw, (min-width:768px) 48vw, 100vw" />
                </div>
                <div className="flex flex-1 flex-col p-7">
                  <div className="flex items-center gap-3">
                    <BrandIcon name={s.icon} size={26} className="text-kivu" />
                    <h3 className="text-subtitle font-semibold">{s.name}</h3>
                  </div>
                  <p className="t-body mt-4 text-stone">{s.summary}</p>
                  <ul className="mt-5 space-y-2 text-body-small">
                    {s.details.map((d) => (
                      <li key={d} className="flex gap-3"><span className="mt-2 h-px w-3 shrink-0 bg-tan" aria-hidden="true" />{d}</li>
                    ))}
                  </ul>
                  <div className="mt-auto pt-6">
                    <Link href={`/transport?service=${encodeURIComponent(s.name)}#request`} className="btn-ghost-link text-kivu">
                      Request {s.name.toLowerCase()} <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-sand-soft section-y" aria-labelledby="vehicles-heading">
        <div className="container-x">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-6">
              <Eyebrow>Our vehicles</Eyebrow>
              <h2 id="vehicles-heading" className="t-heading mt-6">Clean, comfortable and ready for the road.</h2>
            </div>
            <p className="t-body text-stone lg:col-span-5 lg:col-start-8">
              A look at the vehicles we drive our guests in, from an elegant SUV for your big day to a spacious minibus for the whole group. We confirm the exact vehicle with your quote.
            </p>
          </div>
          <ul className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-12">
            {vehicles.map((v, i) => (
              <Reveal
                as="li"
                key={v.image}
                delay={i * 80}
                className={cn("flex flex-col", i === 2 ? "md:col-span-2 lg:col-span-6" : "lg:col-span-3")}
              >
                <div className={cn("relative overflow-hidden bg-sand", i === 2 ? "aspect-[5/3] lg:aspect-[25/16]" : "aspect-[3/4]")}>
                  <Photo
                    image={v.image}
                    fill
                    sizes={i === 2 ? "(min-width:1024px) 48vw, 100vw" : "(min-width:1024px) 24vw, (min-width:768px) 48vw, 100vw"}
                    quality={85}
                    imgClassName="transition-transform duration-700 ease-out hover:scale-[1.03]"
                  />
                </div>
                <div className="pt-5">
                  <h3 className="text-subtitle font-semibold">{v.name}</h3>
                  <p className="t-body mt-2 text-stone">{v.use}</p>
                  <Link href={`/transport?service=${encodeURIComponent(v.service)}#request`} className="btn-ghost-link mt-4 inline-flex text-kivu">
                    Request this vehicle <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-ink text-mist on-dark section-y">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Eyebrow tone="sand">Road times</Eyebrow>
            <h2 className="t-heading mt-6">Distances feel short. Hills make them scenic.</h2>
            <p className="t-body mt-5 text-mist/75">
              Rwanda is compact, but roads wind through the hills. These are typical driving times without long stops; weather, traffic and road works can change them. We plan your days around them.
            </p>
          </div>
          <ol className="lg:col-span-6 lg:col-start-7">
            {routes.map((r) => (
              <li key={r.to} className="grid grid-cols-[1fr_auto] items-baseline gap-4 border-b border-mist/15 py-5">
                <span className="text-body">
                  {r.from} <span className="text-sand" aria-hidden="true">→</span><span className="sr-only">to</span> {r.to}
                </span>
                <span className="font-display text-quote italic text-sand">{r.time}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="request" className={cn("section-y scroll-mt-[var(--header-h)]")}>
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Eyebrow>Request transport</Eyebrow>
            <h2 className="t-heading mt-6">Where and when?</h2>
            <p className="t-body mt-5 text-stone">
              Share the essentials and we&rsquo;ll confirm a suitable vehicle, driver and price. Your request opens in WhatsApp for you to review and send. Nothing is booked automatically.
            </p>
            <ReflectionBars className="mt-10" />
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <Suspense fallback={<TransportForm {...formProps} />}>
              <TransportFormFromParams {...formProps} />
            </Suspense>
          </div>
        </div>
      </section>
    </>
  );
}
