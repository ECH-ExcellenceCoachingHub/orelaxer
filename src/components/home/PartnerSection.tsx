import Link from "next/link";
import { services } from "@/content/services";
import { BrandIcon } from "@/components/ui/BrandIcon";
import { Eyebrow, ReflectionBars } from "@/components/ui/Brand";
import { Reveal } from "@/components/ui/Reveal";

export function PartnerSection() {
  return (
    <section aria-labelledby="partner-title" className="on-dark relative bg-kivu text-mist">
      <div className="pattern-chevron-blue h-16 sm:h-20" aria-hidden="true" />
      <div className="container-x section-y !pt-16 lg:!pt-24">
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Eyebrow tone="sand">One trusted travel partner</Eyebrow>
            <h2 id="partner-title" className="t-heading mt-6">Everything you need for Rwanda. One trusted partner.</h2>
            <p className="t-body mt-6 max-w-md text-mist/80">
              Most journeys involve a dozen moving parts: permits, lodges, drivers, boats, timings. With ORELAXER, they are held together by one team that knows Rwanda and answers your messages.
            </p>
            <p className="t-quote mt-8 text-sand">Your Journey. Our Responsibility.</p>
            <ReflectionBars tone="sand" className="mt-6" />
          </div>
          <ul className="grid gap-px self-start bg-mist/15 sm:grid-cols-2 lg:col-span-7">
            {services.map((s, i) => (
              <Reveal as="li" key={s.slug} delay={(i % 2) * 120} className="bg-kivu">
                <Link href={s.href} className="group flex h-full flex-col gap-4 p-7 transition-colors duration-500 hover:bg-kivu-deep sm:p-8">
                  <BrandIcon name={s.icon} size={34} className="text-sand" />
                  <h3 className="text-[1.0625rem] font-semibold">{s.name}</h3>
                  <p className="text-[0.9375rem] leading-relaxed text-mist/75">{s.summary}</p>
                  <span className="t-label mt-auto pt-2 text-sand/80 transition-transform duration-500 group-hover:translate-x-1" aria-hidden="true">→</span>
                </Link>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
