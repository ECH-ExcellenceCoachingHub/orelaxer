"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

type Variant = "rise" | "fade" | "sunrise";

/**
 * Scroll reveal. Three calm motions drawn from the brand:
 *  - rise:    text lifts gently into place
 *  - fade:    simple opacity
 *  - sunrise: images unmask upward from a horizon line (the sun-O idea)
 * Content is visible without JS and for reduced-motion users.
 */
export function Reveal({
  children,
  variant = "rise",
  delay = 0,
  className,
  as: Tag = "div",
}: {
  children: React.ReactNode;
  variant?: Variant;
  delay?: number;
  className?: string;
  as?: "div" | "section" | "li" | "figure" | "span";
}) {
  const ref = useRef<HTMLElement>(null);
  const [state, setState] = useState<"idle" | "hidden" | "shown">("idle");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = el.getBoundingClientRect();
    // Already in view on mount: don't hide it (avoids flashes above the fold).
    if (rect.top < window.innerHeight * 0.92) return;
    setState("hidden");
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setState("shown");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const styles: Record<Variant, { hidden: string; shown: string }> = {
    rise: { hidden: "opacity-0 translate-y-6", shown: "opacity-100 translate-y-0" },
    fade: { hidden: "opacity-0", shown: "opacity-100" },
    // The clip goes on the children, not the observed element: a fully clipped
    // target never reports as intersecting, so it would never reveal.
    sunrise: { hidden: "[&>*]:[clip-path:inset(100%_0_0_0)]", shown: "[&>*]:[clip-path:inset(0_0_0_0)]" },
  };

  return (
    <Tag
      ref={ref as never}
      className={cn(
        state !== "idle" &&
          (variant === "sunrise"
            ? "[&>*]:transition-[clip-path] [&>*]:duration-[1400ms] [&>*]:ease-[var(--ease-tide)] [&>*]:[transition-delay:var(--reveal-delay,0ms)]"
            : "transition-[opacity,transform] duration-[1100ms] ease-[var(--ease-calm)]"),
        state === "hidden" && styles[variant].hidden,
        state === "shown" && styles[variant].shown,
        className,
      )}
      style={
        state !== "idle" && delay
          ? ({ transitionDelay: `${delay}ms`, "--reveal-delay": `${delay}ms` } as React.CSSProperties)
          : undefined
      }
    >
      {children}
    </Tag>
  );
}
