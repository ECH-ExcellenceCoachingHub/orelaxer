import Image from "next/image";
import Link from "next/link";
import type { Rwf } from "@/lib/money";
import { cn } from "@/lib/cn";
import { Price } from "./Price";
import { Tag } from "./StatusChip";

/**
 * A place to stay. Two sources, shown honestly:
 *  - "partner": an ORELAXER partner hotel with an agreed rate, bookable through a quote;
 *  - "places":  a listing from Google Places, information only, availability on request.
 * Never show a cached price as live: places listings have no price.
 */
export type StayCardData =
  | { source: "partner"; href: string; name: string; area: string; image?: { src: string; alt: string }; fromPerNight: Rwf }
  | { source: "places"; href: string; name: string; area: string; image?: { src: string; alt: string }; rating?: number };

export function StayCard({
  stay,
  labels = { partner: "ORELAXER partner", onRequest: "On request", perNight: "per night", from: "From", rating: "Google rating" },
  className,
}: {
  stay: StayCardData;
  labels?: { partner: string; onRequest: string; perNight: string; from: string; rating: string };
  className?: string;
}) {
  return (
    <article className={cn("relative flex gap-3 overflow-hidden rounded-md border border-hairline bg-card p-3", className)}>
      <div className="relative aspect-square w-24 shrink-0 overflow-hidden rounded-sm bg-warm-sand tablet:w-32">
        {stay.image && <Image src={stay.image.src} alt={stay.image.alt} fill sizes="128px" className="object-cover" />}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        {stay.source === "partner" && <Tag tone="info" icon="check" label={labels.partner} className="self-start" />}
        <h3 className="text-subtitle font-semibold text-fg">
          <Link href={stay.href} className="after:absolute after:inset-0 focus-visible:outline-none after:focus-visible:outline-2 after:focus-visible:outline-focus">
            {stay.name}
          </Link>
        </h3>
        <p className="text-caption text-fg-muted">{stay.area}</p>
        <div className="mt-auto pt-1">
          {stay.source === "partner" ? (
            <Price amount={stay.fromPerNight} unit={labels.perNight} estimateLabel={labels.from} estimate />
          ) : (
            <p className="flex flex-wrap items-baseline gap-x-3 text-body-small text-fg">
              <span className="font-semibold">{labels.onRequest}</span>
              {stay.rating !== undefined && (
                <span className="text-caption text-fg-muted">
                  {labels.rating} {stay.rating.toFixed(1)}
                </span>
              )}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
