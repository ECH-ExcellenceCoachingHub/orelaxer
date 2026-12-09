import type { Metadata } from "next";
import Link from "next/link";
import { services } from "@/content/services";
import { PageHero } from "@/components/ui/PageHero";
import { Photo } from "@/components/ui/Photo";
import { BrandIcon } from "@/components/ui/BrandIcon";
import { Eyebrow, HorizonRule } from "@/components/ui/Brand";
import { Reveal } from "@/components/ui/Reveal";
import { HowItWorks } from "@/components/home/HowItWorks";
import { FinalCta } from "@/components/home/FinalCta";
import { pageMetadata } from "@/lib/seo";
import { cn } from "@/lib/cn";

export const metadata: Metadata = pageMetadata({
  title: "Our services: Rwanda travel planning, stays, transport & experiences",
  description:
    "One trusted partner for your Rwanda journey: destination advice, gorilla permits and experiences, accommodation, transport, trip planning and on-trip support.",
  path: "/services",
  image: "kigali-city-hills",
});

export default function ServicesPage() {
  return (
    <>
      <PageHero
        image="kigali-city-hills"
        eyebrow="Our services"
        title="One trusted partner."
        intro="Everything you need for Rwanda, arranged by one local team: where to go, what to do, where to stay and how to get there."
        crumbs={[{ name: "Our services", path: "/services" }]}
      />

      <section className="section-y">
        <div className="container-x space-y-24 lg:space-y-32">
          {services.map((s, i) => (
            <article key={s.slug} id={s.slug} className="grid scroll-mt-[calc(var(--header-h)+2rem)] items-center gap-10 lg:grid-cols-12">
              <Reveal variant="sunrise" className={cn("relative aspect-[4/3] overflow-hidden bg-sand lg:col-span-6", i % 2 === 1 && "lg:order-2 lg:col-start-7")}>
                <Photo image={s.image} fill sizes="(min-width:1024px) 48vw, 100vw" />
              </Reveal>
              <Reveal className={cn("lg:col-span-5", i % 2 === 1 ? "lg:order-1 lg:col-start-1" : "lg:col-start-8")}>
                <div className="flex items-center gap-4">
                  <span className="font-display text-[2.5rem] leading-none text-tan" aria-hidden="true">0{i + 1}</span>
                  <BrandIcon name={s.icon} size={32} className="text-kivu" />
                </div>
                <h2 className="t-heading mt-6">{s.name}</h2>
                <p className="t-lead mt-5 text-stone">{s.summary}</p>
                <ul className="mt-7 space-y-3">
                  {s.points.map((p) => (
                    <li key={p} className="flex gap-3 text-[0.9375rem]"><span className="mt-2.5 h-px w-4 shrink-0 bg-tan" aria-hidden="true" />{p}</li>
                  ))}
                </ul>
                <Link href={s.href} className="btn btn-outline mt-9">
                  {s.href === "/plan" ? "Start planning" : `Explore ${s.name.toLowerCase()}`}
                </Link>
              </Reveal>
            </article>
          ))}
        </div>
      </section>

      <div className="container-x"><HorizonRule /></div>
      <HowItWorks />

      <section className="pattern-chevron-blue on-dark text-mist">
        <div className="container-x py-20 lg:py-28">
          <div className="max-w-3xl bg-kivu/90 py-4 pr-8">
            <Eyebrow tone="sand">Our promise</Eyebrow>
            <p className="t-quote mt-6">Your Journey. Our Responsibility.</p>
            <p className="t-body mt-6 text-mist/80">
              It means we take the details seriously: realistic timings, honest advice about what&rsquo;s possible, clear quotations, and someone to talk to before, during and after your trip.
            </p>
          </div>
        </div>
      </section>

      <FinalCta image="tea-hills-road" title="Your Rwanda journey starts here." />
    </>
  );
}
