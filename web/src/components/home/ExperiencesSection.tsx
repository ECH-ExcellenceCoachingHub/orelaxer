import Link from "next/link";
import { experiences } from "@/content/experiences";
import { Photo } from "@/components/ui/Photo";
import { Eyebrow } from "@/components/ui/Brand";
import { WhatsAppLink } from "@/components/ui/WhatsAppLink";
import { EmailLink } from "@/components/ui/EmailLink";
import { BrandIcon } from "@/components/ui/BrandIcon";
import { destinationName } from "@/content/destinations";
import { ExperienceIndex } from "./ExperienceIndex";

export function ExperiencesSection() {
  const items = experiences.map((e, i) => {
    const where = e.where.map(destinationName).join(" · ");
    const wa = { kind: "experience" as const, name: e.name, destination: destinationName(e.where[0]) };
    return {
      slug: e.slug,
      image: (
        <>
          <Photo image={e.hero} fill sizes="(min-width:1024px) 40vw, 0px" />
          <div className="scrim-bottom absolute inset-0" />
          <p className="absolute bottom-5 left-5 t-label text-mist/85">{where}</p>
        </>
      ),
      row: (
        <div className="grid grid-cols-[3rem_1fr_auto] items-start gap-x-6 py-7">
          <span className="t-label pt-3 text-sand/70">{String(i + 1).padStart(2, "0")}</span>
          <div>
            <p className="t-label text-teal">{e.category}</p>
            <h3 className="t-title mt-2">
              <Link href={`/experiences/${e.slug}`} className="outline-offset-4 hover:text-sand">
                {e.name}
              </Link>
            </h3>
            <p className="mt-2 max-w-lg text-body leading-relaxed text-mist/70">{e.tagline}</p>
          </div>
          <div className="flex flex-col items-end gap-3 pt-2">
            <Link href={`/experiences/${e.slug}`} className="btn-ghost-link text-sand">
              Details <span aria-hidden="true">→</span>
            </Link>
            <WhatsAppLink context={wa} variant="link" className="text-mist/70 hover:text-mist">
              Enquire
            </WhatsAppLink>
            <EmailLink context={wa} variant="link" className="text-mist/70 hover:text-mist">
              Email
            </EmailLink>
          </div>
        </div>
      ),
      card: (
        <article className="flex h-full flex-col">
          <Link href={`/experiences/${e.slug}`} className="relative block aspect-[4/5] overflow-hidden bg-kivu">
            <Photo image={e.hero} fill sizes="(max-width:1023px) 78vw, 0px" />
            <div className="scrim-bottom absolute inset-0" />
            <BrandIcon name={e.icon} size={28} className="absolute top-4 left-4 text-mist" />
            <div className="absolute inset-x-5 bottom-5">
              <p className="t-label text-sand">{e.category}</p>
              <h3 className="t-title mt-1.5 text-mist">{e.name}</h3>
            </div>
          </Link>
          <p className="mt-4 text-body leading-relaxed text-mist/75">{e.tagline}</p>
          <div className="mt-4 flex items-center gap-5">
            <Link href={`/experiences/${e.slug}`} className="btn-ghost-link text-sand">
              Details
            </Link>
            <WhatsAppLink context={wa} variant="link" className="text-mist/75">
              Enquire
            </WhatsAppLink>
            <EmailLink context={wa} variant="link" className="text-mist/75">
              Email
            </EmailLink>
          </div>
        </article>
      ),
    };
  });

  return (
    <section aria-labelledby="experiences-title" className="on-dark section-y relative bg-ink text-mist">
      <div className="container-x">
        <div className="mb-14 grid gap-8 lg:mb-20 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-6">
            <Eyebrow tone="sand">Experiences</Eyebrow>
            <h2 id="experiences-title" className="t-heading mt-6 max-w-[14ch]">
              Moments that stay with you.
            </h2>
          </div>
          <div className="lg:col-span-5 lg:col-start-8">
            <p className="t-body text-mist/70">
              Gorilla trekking at dawn, a game drive in golden light, an evening on the lake. Choose what moves you; we take care of permits, timings and transfers.
            </p>
            <Link href="/experiences" className="btn btn-outline mt-7">
              All experiences
            </Link>
          </div>
        </div>
        <ExperienceIndex items={items} />
      </div>
    </section>
  );
}
