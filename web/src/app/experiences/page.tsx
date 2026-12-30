import type { Metadata } from "next";
import Link from "next/link";
import { experiences, PERMIT_NOTE } from "@/content/experiences";
import { destinationName } from "@/content/destinations";
import { PageHero } from "@/components/ui/PageHero";
import { Photo } from "@/components/ui/Photo";
import { BrandIcon } from "@/components/ui/BrandIcon";
import { Reveal } from "@/components/ui/Reveal";
import { WhatsAppLink } from "@/components/ui/WhatsAppLink";
import { EmailLink } from "@/components/ui/EmailLink";
import { HowItWorks } from "@/components/home/HowItWorks";
import { FinalCta } from "@/components/home/FinalCta";
import { pageMetadata } from "@/lib/seo";
import { cn } from "@/lib/cn";

export const metadata: Metadata = pageMetadata({
  title: "Rwanda experiences: gorilla trekking, safaris, lakes & culture",
  description:
    "Gorilla trekking in Volcanoes National Park, safaris in Akagera, boat trips on Lake Kivu, Nyungwe's canopy walk, cultural experiences and Kigali city tours, arranged by ORELAXER.",
  path: "/experiences",
  image: "gorilla-mother-infant",
});

export default function ExperiencesPage() {
  return (
    <>
      <PageHero
        image="gorilla-mother-infant"
        eyebrow="Experiences"
        title="Explore. Feel. Experience Rwanda."
        intro="Choose the moments that move you. We take care of permits, timings, guides and transfers, so each one feels effortless."
        crumbs={[{ name: "Experiences", path: "/experiences" }]}
        position="object-[50%_40%]"
      />

      <section className="section-y">
        <div className="container-x">
          <p className="mx-auto max-w-3xl border-l-2 border-tan pl-5 text-body leading-relaxed text-stone">{PERMIT_NOTE}</p>
          <ul className="mt-16 grid gap-x-8 gap-y-20 md:grid-cols-2 lg:mt-24">
            {experiences.map((e, i) => (
              <Reveal as="li" key={e.slug} className={cn(i % 2 === 1 && "md:mt-28")}>
                <article className="group">
                  <Link href={`/experiences/${e.slug}`} className="relative block aspect-[5/4] overflow-hidden bg-sand" aria-label={e.name}>
                    <Photo image={e.hero} fill sizes="(min-width:768px) 48vw, 100vw" imgClassName="transition-transform duration-[1800ms] ease-[var(--ease-calm)] group-hover:scale-[1.04]" />
                  </Link>
                  <div className="mt-6 flex items-start gap-5">
                    <BrandIcon name={e.icon} size={34} className="mt-1 shrink-0 text-kivu" />
                    <div>
                      <p className="t-label text-teal">{e.category} · {e.where.map(destinationName).join(", ")}</p>
                      <h2 className="t-title mt-2">
                        <Link href={`/experiences/${e.slug}`} className="hover:text-kivu">{e.name}</Link>
                      </h2>
                      <p className="t-body mt-3 text-stone">{e.summary}</p>
                      <p className="mt-3 text-caption text-ink/75">{e.duration}</p>
                      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
                        <Link href={`/experiences/${e.slug}`} className="btn btn-primary min-h-11 px-5">Explore</Link>
                        <WhatsAppLink context={{ kind: "experience", name: e.name, destination: destinationName(e.where[0]) }} variant="link" className="text-kivu">
                          Booking enquiry
                        </WhatsAppLink>
                        <EmailLink context={{ kind: "experience", name: e.name, destination: destinationName(e.where[0]) }} variant="link" className="text-kivu">
                          Email enquiry
                        </EmailLink>
                      </div>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <div className="bg-sand-soft"><HowItWorks /></div>
      <FinalCta image="culture-intore-gasogi" title="Combine experiences into one journey." text="Most guests pair gorillas with a lake, a safari or a forest. Tell us your dates and we'll suggest the right flow." />
    </>
  );
}
