import Link from "next/link";
import { stayTypes } from "@/content/stays";
import { Photo, PhotoCredit } from "@/components/ui/Photo";
import { Eyebrow } from "@/components/ui/Brand";
import { Reveal } from "@/components/ui/Reveal";
import { WhatsAppLink } from "@/components/ui/WhatsAppLink";
import { EmailLink } from "@/components/ui/EmailLink";

export function StaySection() {
  return (
    <section aria-labelledby="stay-title" className="section-y relative overflow-hidden bg-sand-soft">
      <div className="container-x grid items-center gap-16 lg:grid-cols-12 lg:gap-10">
        {/* Overlapping composition: arch window + evening detail */}
        <div className="relative lg:col-span-6">
          <Reveal variant="sunrise" className="arch relative mr-10 aspect-[4/5] max-w-[34rem] bg-sand sm:mr-24">
            <Photo image="kivu-palms-view" fill sizes="(min-width:1024px) 40vw, 85vw" />
          </Reveal>
          <Reveal variant="rise" delay={200} className="absolute right-0 bottom-[-2.5rem] w-[46%] max-w-[17rem] border-[10px] border-sand-soft sm:bottom-[-3rem]">
            <div className="relative aspect-[4/5]">
              <Photo image="stay-lodge-fire" fill sizes="(min-width:1024px) 17rem, 45vw" />
            </div>
          </Reveal>
          <PhotoCredit image="kivu-palms-view" className="mt-16 text-stone sm:mt-6 sm:max-w-[60%]" />
        </div>

        <div className="lg:col-span-5 lg:col-start-8">
          <Eyebrow>Stay comfortably</Eyebrow>
          <h2 id="stay-title" className="t-heading mt-6">Rest well, wherever the day ends.</h2>
          <p className="t-body mt-6 text-stone">
            From volcano-view lodges to lakeside resorts, design-led city hotels, apartments and friendly guesthouses, we find and arrange the stay that suits your journey, your style and your budget.
          </p>
          <ul className="mt-9 border-t border-line">
            {stayTypes.map((s) => (
              <li key={s.slug} className="flex items-baseline justify-between gap-6 border-b border-line py-4">
                <span className="font-semibold">{s.name}</span>
                <span className="hidden text-right text-caption text-stone sm:block">{s.budgets.join(" · ")}</span>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-caption text-stone">
            We confirm availability and rates for your exact dates. Nothing is reserved until you approve a written quotation.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/accommodation" className="btn btn-primary">Explore accommodation</Link>
            <WhatsAppLink context={{ kind: "stay" }}>Ask about a stay</WhatsAppLink>
            <EmailLink context={{ kind: "stay" }}>Email about a stay</EmailLink>
          </div>
        </div>
      </div>
    </section>
  );
}
