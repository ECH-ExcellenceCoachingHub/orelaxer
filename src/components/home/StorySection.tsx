import { Photo, PhotoCredit } from "@/components/ui/Photo";
import { ReflectionBars } from "@/components/ui/Brand";
import { Reveal } from "@/components/ui/Reveal";

/**
 * The brand story in one spread: exploration by day (light), relaxation by
 * evening (dark), the sun above the horizon and its reflection on the lake.
 */
export function StorySection() {
  return (
    <section aria-labelledby="story-title" className="relative grid lg:grid-cols-2">
      <h2 id="story-title" className="sr-only">Explore by day. Relax by evening.</h2>

      <div className="relative bg-mist">
        <div className="container-x lg:!pr-12 lg:!pl-[max(var(--gutter),calc((100vw-90rem)/2+var(--gutter)))] section-y">
          <p className="t-label text-teal">By day</p>
          <p aria-hidden="true" className="t-display mt-5">Explore by day.</p>
          <p className="t-body mt-6 max-w-md text-stone">
            Follow trackers into the bamboo, scan the savannah for elephants, walk among the treetops in Nyungwe. Rwanda rewards early starts and curious minds.
          </p>
          <Reveal variant="sunrise" className="relative mt-12 aspect-[4/3] overflow-hidden lg:mt-16">
            <Photo image="volcanoes-bamboo-ranger" fill sizes="(min-width:1024px) 45vw, 100vw" />
          </Reveal>
          <PhotoCredit image="volcanoes-bamboo-ranger" className="mt-3 text-stone" />
        </div>
      </div>

      <div className="on-dark relative bg-ink text-mist">
        <div className="container-x lg:!pr-[max(var(--gutter),calc((100vw-90rem)/2+var(--gutter)))] lg:!pl-12 section-y">
          <p className="t-label text-sand">By evening</p>
          <p aria-hidden="true" className="t-display mt-5">
            Relax by <em className="font-normal italic">evening.</em>
          </p>
          <p className="t-body mt-6 max-w-md text-mist/75">
            Return to a terrace above the lake, a fire under the stars, a comfortable room where everything has been taken care of. Then do it all again tomorrow.
          </p>
          <Reveal variant="sunrise" delay={150} className="relative mt-12 aspect-[4/3] overflow-hidden lg:mt-16">
            <Photo image="kivu-terrace-view" fill sizes="(min-width:1024px) 45vw, 100vw" />
          </Reveal>
          <div className="mt-3 flex items-center justify-between gap-4">
            <PhotoCredit image="kivu-terrace-view" className="text-mist/55" />
            <ReflectionBars tone="sand" />
          </div>
        </div>
      </div>
    </section>
  );
}
