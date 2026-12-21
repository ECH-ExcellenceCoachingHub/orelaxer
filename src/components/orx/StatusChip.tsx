import { statusMeta, type StatusKind, type StatusOf, type StatusTone } from "@orelaxer/tokens/statuses";
import { cn } from "@/lib/cn";
import { UiIcon, type UiIconName } from "./icons";
import { toneClasses } from "./tone";

/** Base chip: tone + icon + word. Use StatusChip for statuses; Tag for other markers (e.g. "Weekly"). */
export function Tag({ tone, icon, label, className }: { tone: StatusTone; icon: UiIconName; label: string; className?: string }) {
  const t = toneClasses[tone];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-label font-semibold whitespace-nowrap uppercase",
        t.surface,
        className,
      )}
    >
      <UiIcon name={icon} className={cn("size-3.5 shrink-0", t.icon)} />
      {label}
    </span>
  );
}

/**
 * Shows ONE status of ONE kind. Order, payment, delivery and booking statuses are
 * separate fields, so an order card shows up to three chips, never a merged one.
 *
 * `kindLabel` prefixes screen-reader text ("Payment: Paid") so chips side by side stay clear.
 */
export function StatusChip<K extends StatusKind>({
  kind,
  status,
  label,
  kindLabel,
  className,
}: {
  kind: K;
  status: StatusOf<K>;
  /** Translated label; defaults to the English source label. */
  label?: string;
  kindLabel?: string;
  className?: string;
}) {
  const meta = statusMeta(kind, status);
  return (
    <span className={cn("inline-flex", className)} data-status-kind={kind} data-status={meta.id}>
      {kindLabel && <span className="sr-only">{kindLabel}: </span>}
      <Tag tone={meta.tone} icon={meta.icon} label={label ?? meta.label} />
    </span>
  );
}
