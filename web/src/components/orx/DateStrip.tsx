"use client";

import { cn } from "@/lib/cn";

/**
 * Horizontal day picker. The component never decides which days deliver:
 * `days` comes from the delivery settings for the customer's zone (admin-managed),
 * including the reason a day is unavailable.
 */
export type StripDay = { date: string; available: boolean; note?: string };

export function DateStrip({
  days,
  value,
  onChange,
  label,
  locale = "en-GB",
  className,
}: {
  days: StripDay[];
  value: string | null;
  onChange: (date: string) => void;
  label: string;
  /** BCP 47 locale for day and month names. */
  locale?: string;
  className?: string;
}) {
  const fmt = (iso: string, o: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { timeZone: "Africa/Kigali", ...o }).format(new Date(`${iso}T12:00:00+02:00`));
  return (
    <div role="radiogroup" aria-label={label} className={cn("no-scrollbar flex gap-2 overflow-x-auto pb-1", className)}>
      {days.map((d) => {
        const selected = d.date === value;
        return (
          <button
            key={d.date}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={!d.available}
            onClick={() => onChange(d.date)}
            title={d.note}
            className={cn(
              "flex min-h-touch min-w-16 shrink-0 flex-col items-center rounded-md border px-3 py-2",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
              selected ? "border-action bg-action text-fg-inverse" : "border-hairline bg-card text-fg hover:border-action",
              !d.available && "cursor-not-allowed border-dashed bg-mist-white text-fg-muted line-through",
            )}
          >
            <span className="text-label font-semibold uppercase">{fmt(d.date, { weekday: "short" })}</span>
            <span className="text-subtitle font-semibold tabular-nums">{fmt(d.date, { day: "numeric" })}</span>
            <span className="text-caption">{fmt(d.date, { month: "short" })}</span>
            {d.note && <span className="sr-only">{d.note}</span>}
          </button>
        );
      })}
    </div>
  );
}
