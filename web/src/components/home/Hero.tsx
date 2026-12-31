import Link from "next/link";
import { HeroStage } from "./HeroStage";

/** The film, one headline, one sentence, one main action. Keep it that way. */
export function Hero() {
  return (
    <HeroStage>
      <h1 id="hero-title" className="t-display hero-display anim-rise">
        Rwanda,
        <br />
        beautifully arranged.
      </h1>
      <p className="t-lead anim-rise delay-1 mt-5 max-w-xl text-mist/90 sm:mt-6">
        Gorilla trekking, lakeside escapes and comfortable stays, planned from start to finish by our team in Rwanda.
      </p>
      <div className="anim-rise delay-2 mt-8 flex flex-wrap items-center gap-x-8 gap-y-4 short:mt-6">
        <Link href="/discover" className="btn btn-light">
          Explore Rwanda
        </Link>
        <Link href="/plan" className="text-body font-medium underline decoration-mist/40 underline-offset-8 transition-colors hover:decoration-mist">
          Plan your journey
        </Link>
      </div>
    </HeroStage>
  );
}
