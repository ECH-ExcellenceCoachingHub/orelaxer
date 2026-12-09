"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

export type ExperienceIndexItem = {
  slug: string;
  image: React.ReactNode;
  row: React.ReactNode;
  card: React.ReactNode;
};

/**
 * Desktop: an index list whose hovered/focused row reveals its photograph in
 * a sticky frame. Mobile: a swipeable rail of cards. Server-rendered content
 * is passed in as nodes; this component only manages which image is active.
 */
export function ExperienceIndex({ items }: { items: ExperienceIndexItem[] }) {
  const [active, setActive] = useState(0);

  return (
    <>
      <div className="hidden gap-16 lg:grid lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="sticky top-[calc(var(--header-h)+2rem)] aspect-[4/5] overflow-hidden bg-kivu">
            {items.map((it, i) => (
              <div
                key={it.slug}
                aria-hidden={i !== active}
                className={cn(
                  "absolute inset-0 transition-[opacity,clip-path] duration-[1100ms] ease-[var(--ease-tide)]",
                  i === active ? "opacity-100 [clip-path:inset(0_0_0_0)]" : "opacity-0 [clip-path:inset(100%_0_0_0)]",
                )}
              >
                {it.image}
              </div>
            ))}
          </div>
        </div>
        <ol className="lg:col-span-7">
          {items.map((it, i) => (
            <li
              key={it.slug}
              onMouseEnter={() => setActive(i)}
              onFocusCapture={() => setActive(i)}
              className={cn("border-t border-mist/15 transition-colors duration-500 last:border-b", i === active ? "text-mist" : "text-mist/55")}
            >
              {it.row}
            </li>
          ))}
        </ol>
      </div>

      <ol className="no-scrollbar -mx-[var(--gutter)] flex snap-x snap-mandatory gap-4 overflow-x-auto px-[var(--gutter)] pb-2 lg:hidden" aria-label="Experiences">
        {items.map((it) => (
          <li key={it.slug} className="w-[78vw] max-w-[22rem] shrink-0 snap-start">
            {it.card}
          </li>
        ))}
      </ol>
    </>
  );
}
