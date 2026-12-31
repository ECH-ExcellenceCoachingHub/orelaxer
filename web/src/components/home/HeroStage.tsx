"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { easeInOut, motion, transform, useMotionTemplate, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { heroFilm } from "@/content/videos";
import { cn } from "@/lib/cn";

/**
 * Scroll-choreographed film hero.
 *
 * The section is taller than the screen and its stage is pinned, so scrolling
 * plays a short sequence instead of moving the page:
 *   1. Full-bleed film of the hills with the headline (0 – 0.25).
 *   2. The film closes into the brand arch, like a window onto the hills (0.2 – 0.75).
 *   3. "A thousand hills" resolves inside the arch.
 * Reduced motion: no pinning, no transforms, poster frame only.
 * The film's photographers are credited on /credits, linked from the footer.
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

export function HeroStage({ children }: { children: ReactNode }) {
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

  const togglePlay = () => {
    const v = video.current;
    if (!v) return;
    setUserPaused(playing);
    if (playing) v.pause();
    else v.play().catch(() => {});
  };

  const m = !reduce; // apply scroll styles only when motion is welcome

  return (
    <section
      ref={section}
      aria-labelledby="hero-title"
      className={cn("on-dark relative bg-ink text-mist", reduce ? "h-[100svh]" : "h-[240svh]")}
    >
      <div className="hero-stage sticky top-0 isolate h-[100svh] overflow-hidden">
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
              className="h-full w-full object-cover object-[40%_100%] md:object-bottom"
            >
              <source src={heroFilm.sources.mp4Small} type="video/mp4" media="(max-width: 767px)" />
              <source src={heroFilm.sources.mp4} type="video/mp4" />
            </video>
          </motion.div>
          <div className="scrim-bottom absolute inset-0" />
          <div className="veil-ink-side-soft absolute inset-0" />
        </motion.div>

        {/* Act 3: words inside the arch */}
        {m && (
          <div className="pointer-events-none absolute inset-0">
            <div className="hero-words">
            <motion.p
              style={{ opacity: wordsOpacity, scale: wordsScale, letterSpacing: wordsSpacing }}
              className="font-display text-center leading-[0.92] font-light whitespace-nowrap text-mist italic text-shadow-ink"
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

        {/* Act 1: the headline. Safe end: content taller than the screen overflows downward, never under the header */}
        <div className="container-x relative flex h-full flex-col [justify-content:safe_flex-end] pt-[calc(var(--header-h)+1.5rem)] pb-12 md:pb-20 short:pb-10">
          <motion.div style={m ? { opacity: introOpacity, y: introY, filter: introFilter, visibility: introVisibility } : undefined}>{children}</motion.div>
        </div>

        {/* A film that plays by itself needs a pause control (WCAG 2.2.2) */}
        {m && (
          <motion.button
            type="button"
            onClick={togglePlay}
            aria-label={playing ? "Pause background film" : "Play background film"}
            style={{ opacity: introOpacity, visibility: introVisibility }}
            className="absolute right-[calc(max(0px,(100%-90rem)/2)+var(--gutter))] bottom-5 grid size-11 place-items-center rounded-full text-mist/70 transition-colors hover:bg-mist/10 hover:text-mist md:bottom-20 short:bottom-10"
          >
            <svg width="14" height="14" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
              {playing ? <path d="M2 1.5h2.5v9H2zM7.5 1.5H10v9H7.5z" /> : <path d="M3 1.5v9l7.5-4.5z" />}
            </svg>
          </motion.button>
        )}
      </div>
    </section>
  );
}
