import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/ui/PageHero";
import { Photo } from "@/components/ui/Photo";
import { Eyebrow, ReflectionBars } from "@/components/ui/Brand";
import { Reveal } from "@/components/ui/Reveal";
import { FinalCta } from "@/components/home/FinalCta";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "About ORELAXER: a one-stop travel company based in Rwanda",
  description:
    "ORELAXER is a one-stop travel and tourism company based in Rwanda. We take care of the complexity so you can explore with excitement and relax with confidence.",
  path: "/about",
  image: "volcanoes-ridge-view",
});

/* Personality from the ORELAXER Brand Guidelines v1, p.04 */
const values = [
  { name: "Relaxing", text: "Unhurried days, sensible pacing, and evenings that are truly yours." },
  { name: "Trustworthy", text: "Clear, accurate information. If something isn't possible, we say so." },
  { name: "Welcoming", text: "Murakaza neza. You'll be looked after like a guest, not a booking." },
  { name: "Adventurous", text: "Gorillas, savannah, forest canopies and lake islands, all within reach." },
  { name: "Authentic", text: "Real Rwanda, real people, and respect for the places we visit." },
  { name: "Professional", text: "Permits, timings, vehicles and stays handled precisely." },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        image="volcanoes-ridge-view"
        eyebrow="About ORELAXER"
        title="Rwanda is more than a destination."
        intro="ORELAXER is a one-stop travel and tourism company based in Rwanda. We take care of the complexity so our guests can explore with excitement and relax with confidence."
        crumbs={[{ name: "About", path: "/about" }]}
      />

      <section className="section-y">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <Eyebrow>Our story</Eyebrow>
            <p className="t-quote mt-8 text-kivu">
              &ldquo;From the magical encounter with mountain gorillas to unforgettable wildlife safaris, from peaceful lakeside escapes to vibrant cultural experiences, Rwanda invites you to explore, feel, and experience more than you ever imagined.&rdquo;
            </p>
          </div>
          <div className="space-y-5 lg:col-span-5 lg:col-start-8 lg:pt-16">
            <p className="t-lead">
              We connect visitors with mountain gorillas and savannah wildlife, lakeside escapes and living culture, and we arrange the stays, transport and support that make it effortless.
            </p>
            <p className="t-body text-stone">
              Every ORELAXER journey moves between two feelings: exploration by day, relaxation by evening. Our approach holds both. Full, rewarding days in the parks and hills, followed by evenings of rest somewhere beautiful.
            </p>
            <p className="t-body text-stone">
              For international travellers who want the whole of Rwanda without the complexity, we are one host for everything: one conversation, one plan, one team responsible for the details.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-ink on-dark text-mist">
        <div className="container-x grid items-center gap-14 py-20 lg:grid-cols-12 lg:py-28">
          <Reveal variant="sunrise" className="relative mx-auto aspect-square w-full max-w-md lg:col-span-5">
            <div className="grid h-full place-items-center rounded-full border border-mist/15">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/logo/ORELAXER_Icon_reversed.svg" alt="" width={220} height={220} className="w-1/2" />
            </div>
          </Reveal>
          <div className="lg:col-span-6 lg:col-start-7">
            <Eyebrow tone="sand">Sun on the lake</Eyebrow>
            <h2 className="t-heading mt-6">Explore and relax, held in a single letter.</h2>
            <p className="t-body mt-6 text-mist/80">
              The O of ORELAXER is drawn as a sun on the horizon. Above the line, a solid arc: discovery, the day&rsquo;s adventure, the rising light over the Virunga volcanoes. Below it, three tapering bars: the sun&rsquo;s reflection on Lake Kivu, for rest, calm and hospitality.
            </p>
            <p className="t-body mt-5 text-mist/80">
              Across this website you&rsquo;ll see the same ideas: horizon lines, reflection bars, arch-framed photographs and the chevrons and diamonds of Imigongo, the cow-dung relief art of eastern Rwanda.
            </p>
          </div>
        </div>
      </section>

      <section className="section-y">
        <div className="container-x">
          <div className="max-w-2xl">
            <Eyebrow>What guides us</Eyebrow>
            <h2 className="t-heading mt-6">Your Journey. Our Responsibility.</h2>
          </div>
          <ul className="mt-14 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {values.map((v, i) => (
              <Reveal as="li" key={v.name} delay={(i % 3) * 80} className="border-t border-line pt-6">
                <ReflectionBars tone={i % 2 ? "tan" : "teal"} />
                <h3 className="t-title mt-5">{v.name}</h3>
                <p className="t-body mt-3 text-stone">{v.text}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-sand-soft section-y">
        <div className="container-x grid items-center gap-12 lg:grid-cols-12">
          <div className="arch relative aspect-[4/5] overflow-hidden bg-sand lg:col-span-5">
            <Photo image="burera-travellers" fill sizes="(min-width:1024px) 40vw, 100vw" />
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <Eyebrow tone="tan">Travelling responsibly</Eyebrow>
            <h2 className="t-heading mt-6">Respect for the places that welcome us.</h2>
            <div className="mt-6 space-y-5">
              <p className="t-body text-stone">
                Rwanda&rsquo;s conservation success depends on visitors following the rules: permits, group sizes, distance from wildlife and time limits in the parks. We make sure you know them before you go, so encounters stay safe and respectful.
              </p>
              <p className="t-body text-stone">
                We&rsquo;ll always tell you honestly what&rsquo;s realistic in the time you have, and plan journeys that leave room to enjoy each place rather than rush through it.
              </p>
            </div>
            <div className="mt-9 flex flex-wrap gap-4">
              <Link href="/services" className="btn btn-primary">Our services</Link>
              <Link href="/contact" className="btn btn-outline">Talk to us</Link>
            </div>
          </div>
        </div>
      </section>

      <FinalCta image="kivu-golden-canoe" title="Murakaza neza. Welcome to Rwanda." />
    </>
  );
}
