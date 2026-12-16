"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { easeInOut, motion, transform, useMotionTemplate, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { heroFilm } from "@/content/videos";
import { ReflectionBars } from "@/components/ui/Brand";
import { cn } from "@/lib/cn";

/**
 * Scroll-choreographed film hero.
 *
 * The section is taller than the screen and its stage is pinned, so scrolling
 * plays a short sequence instead of moving the page:
 *   1. Full-bleed film of the hills with the headline (0 – 0.25).
 *   2. The film closes into the brand arch, like a window onto the hills,
 *      while mist drifts past at a different depth (0.2 – 0.75).
 *   3. "A thousand hills" resolves inside the arch, over the film.
 * Reduced motion: no pinning, no transforms, poster frame only.
 */
/**
 * Map scroll progress through a range. A function transform keeps the value on
 * Motion's JS scroll tracking; the accelerated ScrollTimeline path misreads the
 * pinned section's range.
 */
function useRange(value: MotionValue<number>, input: number[], output: number[], ease?: (v: number) => number): MotionValue<number>;
function useRange(value: MotionValue<number>, input: number[], output: string[], ease?: (v: number) => number): MotionValue<string>;
function useRange<T extends number | string>(value: MotionValue<number>, input: number[], output: T[], ease?: (v: number) => number): MotionValue<T> {
  const map = transform(input, output, ease ? { ease } : undefined);
  return useTransform(value, (v) => map(v));
}

export function HeroStage({ intro, aside, filmCredit }: { intro: ReactNode; aside: ReactNode; filmCredit: string }) {
  const section = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const reduce = useReducedMotion();
  const [playing, setPlaying] = useState(false);
  const [userPaused, setUserPaused] = useState(false);

  const { scrollYProgress: p } = useScroll({ target: section, offset: ["start start", "end end"] });

  // Arch window: 0 = full bleed, 1 = closed into the arch (sizes in CSS vars below).
  const t = useRange(p, [0.2, 0.75], [0, 1], easeInOut);
  const clip = useMotionTemplate`inset(calc((100% - var(--ab) - var(--ah)) * ${t}) calc((100% - var(--aw)) / 2 * ${t}) calc(var(--ab) * ${t}) calc((100% - var(--aw)) / 2 * ${t}) round calc(var(--aw) / 2 * ${t}) calc(var(--aw) / 2 * ${t}) 0 0)`;
  const filmScale = useRange(p, [0, 1], [1.08, 1.3]);
  const filmY = useRange(p, [0, 1], ["0%", "5%"]);
  const patternOpacity = useRange(t, [0, 1], [0, 0.35]);

  const introOpacity = useRange(p, [0, 0.2], [1, 0]);
  const introY = useRange(p, [0, 0.28], [0, -140]);
  const introBlur = useRange(p, [0, 0.2], [0, 10]);
  const introFilter = useMotionTemplate`blur(${introBlur}px)`;
  const introVisibility = useTransform(introOpacity, (o) => (o < 0.02 ? "hidden" : "visible"));
  const asideOpacity = useRange(p, [0, 0.14], [1, 0]);
  const asideY = useRange(p, [0, 0.25], [0, -90]);
  const cueOpacity = useRange(p, [0, 0.08], [1, 0]);
  const cueVisibility = useTransform(cueOpacity, (o) => (o < 0.02 ? "hidden" : "visible"));

  const mistNearY = useRange(p, [0, 1], ["10%", "-55%"]);
  const mistFarY = useRange(p, [0, 1], ["0%", "-20%"]);

  const wordsOpacity = useRange(p, [0.5, 0.78], [0, 1]);
  const wordsScale = useRange(p, [0.45, 0.9], [1.25, 1]);
  const wordsSpacing = useRange(p, [0.45, 0.9], ["0.18em", "-0.01em"]);
  const captionOpacity = useRange(p, [0.7, 0.9], [0, 1]);

  // Play only when allowed and on screen; honour reduced motion and Save-Data.
  useEffect(() => {
    const v = video.current;
    const el = section.current;
    if (!v || !el) return;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (reduce || saveData || userPaused) {
      v.pause();
      return;
    }
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) v.play().catch(() => setPlaying(false));
      else v.pause();
    });
    io.observe(el);
    return () => io.disconnect();
  }, [reduce, userPaused]);

  const m = !reduce; // apply scroll styles only when motion is welcome

  return (
    <section
      ref={section}
      aria-labelledby="hero-title"
      className={cn("on-dark relative bg-ink text-mist", reduce ? "h-[100svh]" : "h-[240svh]")}
    >
      <div
        className="hero-stage sticky top-0 isolate h-[100svh] overflow-hidden"
      >
        {/* Backdrop revealed around the arch: Imigongo chevrons on Volcanic Ink */}
        <motion.div aria-hidden="true" className="pattern-chevron-ink absolute inset-0 -z-20" style={{ opacity: m ? patternOpacity : 0 }} />

        {/* The film, clipped into the arch as you scroll */}
        <motion.div className="absolute inset-0 -z-10 overflow-hidden will-change-[clip-path]" style={{ clipPath: m ? clip : undefined }}>
          <motion.div className="absolute inset-0" style={m ? { scale: filmScale, y: filmY } : undefined}>
            <video
              ref={video}
              aria-hidden="true"
              tabIndex={-1}
              muted
              loop
              playsInline
              preload="none"
              poster={heroFilm.poster}
              width={heroFilm.width}
              height={heroFilm.height}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              className="h-full w-full object-cover"
            >
              <source src={heroFilm.sources.mp4Small} type="video/mp4" media="(max-width: 767px)" />
              <source src={heroFilm.sources.mp4} type="video/mp4" />
            </video>
          </motion.div>
          {/* Grade: Kivu-blue wash, warm sand light from the horizon, film grain */}
          <div className="absolute inset-0 bg-kivu mix-blend-multiply opacity-20" />
          <div className="absolute inset-0 bg-[radial-gradient(120%_70%_at_70%_38%,rgb(230_215_191/0.55),transparent_60%)] mix-blend-soft-light" />
          <div className="hero-grain absolute inset-0 opacity-[0.09] mix-blend-overlay" />
          <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(22_40_47/0.55),rgb(22_40_47/0)_45%)]" />
          <div className="scrim-bottom absolute inset-0" />
          <div className="absolute inset-y-0 left-0 w-full bg-[linear-gradient(90deg,rgb(22_40_47/0.6),rgb(22_40_47/0)_65%)] md:w-2/3" />
        </motion.div>

        {/* Two mist veils drifting at different depths: the parallax illusion */}
        <motion.div aria-hidden="true" className="hero-mist hero-mist-far pointer-events-none absolute inset-x-[-20%] top-[30%] h-[60%]" style={m ? { y: mistFarY } : undefined} />
        <motion.div aria-hidden="true" className="hero-mist hero-mist-near pointer-events-none absolute inset-x-[-30%] top-[55%] h-[70%]" style={m ? { y: mistNearY } : undefined} />

        {/* Act 3: words inside the arch */}
        {m && (
          <div className="pointer-events-none absolute inset-0">
            <div className="hero-words">
            <motion.p
              style={{ opacity: wordsOpacity, scale: wordsScale, letterSpacing: wordsSpacing }}
              className="font-display text-center leading-[0.92] font-light whitespace-nowrap text-mist italic [text-shadow:0_2px_28px_rgb(22_40_47/0.55)]"
            >
              a thousand
              <br />
              <span className="not-italic">hills</span>
            </motion.p>
            </div>
            <motion.p style={{ opacity: captionOpacity }} className="hero-words-caption t-label absolute inset-x-0 flex items-center justify-center gap-3 px-6 text-center text-sand">
              <span className="hidden h-px w-8 shrink-0 bg-current sm:block" aria-hidden="true" />
              <span className="min-w-0 text-balance">Rwanda · Igihugu cy&rsquo;imisozi igihumbi</span>
              <span className="hidden h-px w-8 shrink-0 bg-current sm:block" aria-hidden="true" />
            </motion.p>
          </div>
        )}

        {/* Act 1: headline and featured card */}
        <div className="container-x relative flex h-full flex-col pt-[calc(var(--header-h)+1.5rem)] pb-6 md:pb-10 short:pb-5">
          {/* safe end: if content is ever taller than the screen it overflows downward, never under the header */}
          <div className="flex min-h-0 flex-1 flex-col [justify-content:safe_flex-end]">
          <div className="grid items-end gap-12 lg:grid-cols-12">
            <motion.div className="lg:col-span-8" style={m ? { opacity: introOpacity, y: introY, filter: introFilter, visibility: introVisibility } : undefined}>
              {intro}
            </motion.div>
            <motion.div className="hidden lg:col-span-4 lg:block" style={m ? { opacity: asideOpacity, y: asideY, visibility: introVisibility } : undefined}>
              {aside}
            </motion.div>
          </div>
          </div>

          <motion.div className="mt-8 flex items-center justify-between gap-6 border-t border-mist/15 pt-4 md:mt-10 short:mt-5 short:pt-3" style={m ? { opacity: cueOpacity, visibility: cueVisibility } : undefined}>
            <div className="hidden items-center gap-4 sm:flex">
              <ReflectionBars tone="sand" animated />
              <span className="t-label text-mist/60">Scroll to explore</span>
            </div>
            <div className="flex items-center gap-4">
              <p className="max-w-[46ch] text-[11px] leading-snug tracking-wide text-mist/55 sm:text-right">
                {filmCredit}. <a href="/credits" className="underline underline-offset-2 hover:text-mist">Credits</a>
              </p>
              {!reduce && (
                <button
                  type="button"
                  onClick={() => {
                    const v = video.current;
                    if (!v) return;
                    if (playing) {
                      setUserPaused(true);
                      v.pause();
                    } else {
                      setUserPaused(false);
                      v.play().catch(() => {});
                    }
                  }}
                  aria-label={playing ? "Pause background film" : "Play background film"}
                  className="grid size-9 shrink-0 place-items-center rounded-full ring-1 ring-mist/30 transition-colors hover:bg-mist/10"
                >
                  {playing ? (
                    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><rect x="2" y="1.5" width="2.5" height="9" fill="currentColor" /><rect x="7.5" y="1.5" width="2.5" height="9" fill="currentColor" /></svg>
                  ) : (
                    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1.5v9l7.5-4.5z" fill="currentColor" /></svg>
                  )}
                </button>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
