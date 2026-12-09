import Link from "next/link";
import { transportServices } from "@/content/transport";
import { Photo, PhotoCredit } from "@/components/ui/Photo";
import { Eyebrow } from "@/components/ui/Brand";
import { BrandIcon } from "@/components/ui/BrandIcon";
import { Reveal } from "@/components/ui/Reveal";

export function TransportSection() {
  return (
    <section aria-labelledby="transport-title" className="section-y">
      <div className="container-x">
        <div className="on-dark relative isolate overflow-hidden bg-ink text-mist">
          <Reveal variant="sunrise" className="absolute inset-0 -z-10">
            <Photo image="road-kivu-belt-aerial" fill sizes="(min-width:1440px) 1340px, 100vw" />
          </Reveal>
          <div className="scrim-bottom absolute inset-0 -z-10" />
          <div className="flex min-h-[28rem] flex-col justify-end p-6 sm:min-h-[34rem] sm:p-10 lg:min-h-[38rem] lg:p-14">
            <Eyebrow tone="sand">Travel with ease</Eyebrow>
            <h2 id="transport-title" className="t-heading mt-5 max-w-[15ch]">The road is part of the story.</h2>
            <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <p className="t-body max-w-lg text-mist/80">
                Met at the airport, driven by people who know every bend of the road, with your luggage moved from stay to stay. Transport arranged around your plans, not the other way round.
              </p>
              <PhotoCredit image="road-kivu-belt-aerial" className="shrink-0 text-mist/60" />
            </div>
          </div>
        </div>

        <ul className="mt-14 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:mt-20 lg:grid-cols-3">
          {transportServices.map((t, i) => (
            <Reveal as="li" key={t.slug} delay={(i % 3) * 120}>
              <BrandIcon name={t.icon} size={34} className="text-kivu" />
              <h3 className="mt-5 text-[1.0625rem] font-semibold">{t.name}</h3>
              <p className="t-body mt-2 text-stone">{t.summary}</p>
            </Reveal>
          ))}
        </ul>
        <div className="mt-14 flex flex-col gap-3 sm:flex-row">
          <Link href="/transport#request" className="btn btn-primary">Request transport</Link>
          <Link href="/transport" className="btn btn-outline">Transport services</Link>
        </div>
      </div>
    </section>
  );
}
