"use client";

import { cn } from "@/lib/cn";
import { UiIcon } from "./icons";

/**
 * Pill-shaped − n + control (radius-full is reserved for this and status chips).
 * Each button is a 48px target. Reaching `min` disables −; callers decide whether
 * min = 0 means "remove".
 */
export function QuantityStepper({
  value,
  onChange,
  min = 0,
  max = 99,
  itemName,
  labels = { decrease: "Decrease quantity of", increase: "Increase quantity of", quantity: "Quantity of" },
  className,
}: {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  /** Product name, used in the accessible labels. */
  itemName: string;
  labels?: { decrease: string; increase: string; quantity: string };
  className?: string;
}) {
  const set = (n: number) => onChange(Math.min(max, Math.max(min, n)));
  const btn =
    "grid size-touch place-items-center rounded-full text-action transition-colors hover:bg-info-tint " +
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:opacity-35";
  return (
    <div
      role="group"
      aria-label={`${labels.quantity} ${itemName}`}
      className={cn("inline-flex items-center rounded-full border border-control-border bg-card", className)}
    >
      <button type="button" className={btn} onClick={() => set(value - 1)} disabled={value <= min} aria-label={`${labels.decrease} ${itemName}`}>
        <UiIcon name="minus" className="size-5" />
      </button>
      <output aria-live="polite" className="min-w-8 text-center text-body font-semibold tabular-nums">
        {value}
      </output>
      <button type="button" className={btn} onClick={() => set(value + 1)} disabled={value >= max} aria-label={`${labels.increase} ${itemName}`}>
        <UiIcon name="plus" className="size-5" />
      </button>
    </div>
  );
}
