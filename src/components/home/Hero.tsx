import Link from "next/link";
import { Photo } from "@/components/ui/Photo";
import { photo } from "@/content/images";
import { heroFilm } from "@/content/videos";
import { WhatsAppLink } from "@/components/ui/WhatsAppLink";
import { HeroStage } from "./HeroStage";

export function Hero() {
  // The film is animated from six credited photographs; name their photographers.
  const photographers = [...new Set(heroFilm.shots.map((k) => photo(k).credit).filter(Boolean))];
  const filmCredit = `${heroFilm.caption} · Film from photographs by ${photographers.join(", ")}`;
  return (
    <HeroStage
      filmCredit={filmCredit}
      intro={
        <>
          <p className="t-label anim-rise flex items-center gap-3 text-sand">
            <span className="h-px w-8 bg-current" aria-hidden="true" />
            Rwanda · Journeys &amp; Stays
          </p>
          <h1 id="hero-title" className="t-display hero-display anim-rise delay-1 mt-4 max-w-[13ch] sm:mt-6 short:mt-4">
            Rwanda, <em className="font-normal italic">beautifully</em> arranged.
          </h1>
          <p className="t-lead anim-rise delay-2 mt-4 max-w-xl text-mist/85 sm:mt-6 lg:max-w-2xl short:mt-4">
            From unforgettable wildlife encounters and peaceful lakeside escapes to cultural discoveries and comfortable stays, ORELAXER brings your Rwanda journey together.
          </p>
          <div className="anim-rise delay-3 mt-7 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:items-center short:mt-6">
            <Link href="/discover" className="btn btn-light">
              Explore Rwanda
            </Link>
            <Link href="/plan" className="btn btn-outline">
              Plan Your Journey
            </Link>
          </div>
          <div className="anim-rise delay-4 mt-6 hidden sm:block short:hidden">
            <WhatsAppLink variant="link" className="text-mist/80 hover:text-mist">
              Or message us on WhatsApp
            </WhatsAppLink>
          </div>
        </>
      }
      aside={
        /* Field-note composition: arch-framed second view */
        <aside aria-label="Featured: Volcanoes National Park">
          <Link href="/experiences/gorilla-trekking" className="group ml-auto block w-[min(100%,19rem,34svh)]">
            <div className="anim-sunrise delay-2 relative aspect-[4/5] arch ring-1 ring-mist/20">
              <Photo
                image="gorilla-female"
                fill
                sizes="(min-width:1024px) 19rem, 0px"
                quality={85}
                imgClassName="object-[52%_40%] transition-transform duration-[1600ms] ease-[var(--ease-calm)] group-hover:scale-[1.04]"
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
      }
    />
  );
}
