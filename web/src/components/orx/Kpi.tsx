import { cn } from "@/lib/cn";
import { UiIcon } from "./icons";

/** Dashboard figure. The trend is described in words, not only by colour or arrow. */
export function Kpi({
  label,
  value,
  trend,
  hint,
  className,
}: {
  label: string;
  value: string;
  trend?: { direction: "up" | "down" | "flat"; text: string; good: boolean };
  hint?: string;
  className?: string;
}) {
  return (
    <div className={cn("rounded-md border border-hairline bg-card p-4", className)}>
      <p className="text-label font-semibold text-fg-muted uppercase">{label}</p>
      <p className="mt-2 text-title font-semibold text-fg tabular-nums">{value}</p>
      {trend && (
        <p className={cn("mt-1 inline-flex items-center gap-1 text-caption", trend.good ? "text-success" : trend.direction === "flat" ? "text-fg-muted" : "text-error")}>
          {trend.direction !== "flat" && (
            <UiIcon name="chevron-right" className={cn("size-3.5", trend.direction === "up" ? "-rotate-90" : "rotate-90")} />
          )}
          {trend.text}
        </p>
      )}
      {hint && <p className="mt-1 text-caption text-fg-muted">{hint}</p>}
    </div>
  );
}
