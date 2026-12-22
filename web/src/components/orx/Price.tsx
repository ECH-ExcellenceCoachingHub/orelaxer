import { formatRwf, type Rwf } from "@/lib/money";
import { cn } from "@/lib/cn";

/**
 * "RWF 12,500": price type token, tabular figures.
 * `estimate` marks Mall prices that are confirmed at procurement.
 */
export function Price({
  amount,
  was,
  unit,
  estimate,
  estimateLabel = "Estimated",
  className,
}: {
  amount: Rwf;
  /** Previous price, shown struck through. */
  was?: Rwf;
  /** e.g. "per kg", "per night". */
  unit?: string;
  estimate?: boolean;
  estimateLabel?: string;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex flex-wrap items-baseline gap-x-2 gap-y-0.5", className)}>
      {estimate && <span className="text-caption text-fg-muted">{estimateLabel}</span>}
      <span className="text-price font-semibold whitespace-nowrap text-fg tabular-nums">{formatRwf(amount)}</span>
      {was !== undefined && was > amount && (
        <s className="text-caption whitespace-nowrap text-fg-muted tabular-nums">
          <span className="sr-only">Was </span>
          {formatRwf(was)}
        </s>
      )}
      {unit && <span className="text-caption text-fg-muted">{unit}</span>}
    </span>
  );
}
