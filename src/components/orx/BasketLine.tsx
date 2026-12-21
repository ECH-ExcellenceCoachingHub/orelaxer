"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { formatRwf, type Rwf } from "@/lib/money";
import { cn } from "@/lib/cn";
import { UiIcon } from "./icons";
import { Price } from "./Price";
import { Tag } from "./StatusChip";

/** One line in the basket, checkout summary or weekly basket. The screen supplies the stepper and remove handler. */
export function BasketLine({
  name,
  size,
  image,
  unitPrice,
  quantity,
  stepper,
  onRemove,
  weekly,
  estimate,
  labels = { remove: "Remove", weekly: "Weekly", each: "each" },
  className,
}: {
  name: string;
  size?: string;
  image?: { src: string; alt: string };
  unitPrice: Rwf;
  quantity: number;
  stepper?: ReactNode;
  onRemove?: () => void;
  weekly?: boolean;
  estimate?: boolean;
  labels?: { remove: string; weekly: string; each: string };
  className?: string;
}) {
  return (
    <div className={cn("flex gap-3 border-b border-hairline py-3", className)}>
      <div className="relative size-16 shrink-0 overflow-hidden rounded-sm border border-hairline bg-white">
        {image && <Image src={image.src} alt="" fill sizes="64px" className="object-contain p-1" />}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-body-small font-semibold text-fg">{name}</p>
            {size && <p className="text-caption text-fg-muted">{size}</p>}
          </div>
          <Price amount={unitPrice * quantity} estimate={estimate} className="shrink-0 justify-end" />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {weekly && <Tag tone="recurring" icon="repeat" label={labels.weekly} />}
            {quantity > 1 && (
              <span className="text-caption text-fg-muted tabular-nums">
                {formatRwf(unitPrice)} {labels.each}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1">
            {onRemove && (
              <button
                type="button"
                onClick={onRemove}
                className="grid size-touch place-items-center rounded-sm text-fg-muted hover:bg-error-tint hover:text-error focus-visible:outline-2 focus-visible:outline-focus"
              >
                <UiIcon name="trash" className="size-5" title={`${labels.remove} ${name}`} />
              </button>
            )}
            {stepper}
          </div>
        </div>
      </div>
    </div>
  );
}
