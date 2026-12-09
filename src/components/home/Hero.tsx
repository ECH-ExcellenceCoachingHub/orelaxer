import Link from "next/link";
import { Photo, PhotoCredit } from "@/components/ui/Photo";
import { ReflectionBars } from "@/components/ui/Brand";
import { WhatsAppLink } from "@/components/ui/WhatsAppLink";

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="on-dark relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-ink text-mist">
      {/* Full-bleed photograph: evening on Lake Kivu, the sun-on-the-lake idea */}
      <div className="absolute inset-0 -z-10">
        <div className="anim-slow-zoom absolute inset-0">
          <Photo image="kivu-golden-canoe" fill priority sizes="100vw" quality={85} imgClassName="object-[60%_55%]" />
        </div>
        <div className="scrim-bottom absolute inset-0" />
        <div className="absolute inset-y-0 left-0 w-full bg-[linear-gradient(90deg,rgb(22_40_47/0.55),rgb(22_40_47/0)_60%)] md:w-2/3" />
      </div>

      <div className="container-x relative flex flex-1 flex-col justify-end pt-[calc(var(--header-h)+3rem)] pb-10 md:pb-14">
        <div className="grid items-end gap-12 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="t-label anim-rise flex items-center gap-3 text-sand">
              <span className="h-px w-8 bg-current" aria-hidden="true" />
              Rwanda · Journeys &amp; Stays
            </p>
            <h1 id="hero-title" className="t-display anim-rise delay-1 mt-6 max-w-[13ch]">
              Rwanda, <em className="font-normal italic">beautifully</em> arranged.
            </h1>
            <p className="t-lead anim-rise delay-2 mt-6 max-w-xl text-mist/85">
              From unforgettable wildlife encounters and peaceful lakeside escapes to cultural discoveries and comfortable stays, ORELAXER brings your Rwanda journey together.
            </p>
            <div className="anim-rise delay-3 mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link href="/discover" className="btn btn-light">
                Explore Rwanda
              </Link>
              <Link href="/plan" className="btn btn-outline">
                Plan Your Journey
              </Link>
            </div>
            <div className="anim-rise delay-4 mt-6">
              <WhatsAppLink variant="link" className="text-mist/80 hover:text-mist">
                Or message us on WhatsApp
              </WhatsAppLink>
            </div>
          </div>

          {/* Field-note composition: arch-framed second view, overlapping the horizon */}
          <aside aria-label="Featured: Volcanoes National Park" className="hidden lg:col-span-4 lg:block">
            <Link href="/experiences/gorilla-trekking" className="group ml-auto block w-[min(100%,19rem)]">
              <div className="anim-sunrise delay-2 relative aspect-[4/5] arch ring-1 ring-mist/20">
                <Photo
                  image="gorilla-susa-portrait"
                  fill
                  sizes="(min-width:1024px) 19rem, 0px"
                  imgClassName="transition-transform duration-[1600ms] ease-[var(--ease-calm)] group-hover:scale-[1.04]"
                />
              </div>
              <div className="anim-rise delay-4 mt-4 flex items-start justify-between gap-4">
                <div>
                  <p className="t-label text-sand/90">Volcanoes National Park</p>
                  <p className="mt-1.5 text-[0.9375rem] text-mist/85">An hour with the mountain gorillas, at first light.</p>
                </div>
                <span aria-hidden="true" className="mt-1 text-sand transition-transform duration-500 group-hover:translate-x-1">→</span>
              </div>
            </Link>
          </aside>
        </div>

        <div className="mt-12 flex items-end justify-between gap-6 border-t border-mist/15 pt-5">
          <div className="hidden items-center gap-4 sm:flex">
            <ReflectionBars tone="sand" animated />
            <span className="t-label text-mist/60">Scroll to explore</span>
          </div>
          <PhotoCredit image="kivu-golden-canoe" className="text-mist/55 sm:text-right" />
        </div>
      </div>
    </section>
  );
}
