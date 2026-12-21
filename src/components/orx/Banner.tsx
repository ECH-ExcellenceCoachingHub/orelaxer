import type { ReactNode } from "react";
import type { StatusTone } from "@orelaxer/tokens/statuses";
import { cn } from "@/lib/cn";
import { UiIcon, type UiIconName } from "./icons";
import { toneClasses } from "./tone";

type BannerTone = Exclude<StatusTone, "neutral">;

const ICON: Record<BannerTone, UiIconName> = {
  info: "info",
  success: "check",
  warning: "clock",
  error: "alert",
  recurring: "repeat",
};

/** Inline notice: cut-off reminders, payment results, form summaries. Errors are announced immediately. */
export function Banner({
  tone = "info",
  title,
  children,
  action,
  className,
}: {
  tone?: BannerTone;
  title?: string;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  const t = toneClasses[tone];
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn("flex gap-3 rounded-md border-l-4 p-4", t.surface, t.border, className)}
    >
      <UiIcon name={ICON[tone]} className={cn("mt-0.5 size-5 shrink-0", t.icon)} />
      <div className="min-w-0 flex-1">
        {title && <p className="text-body font-semibold">{title}</p>}
        {children && <div className="text-body-small">{children}</div>}
        {action && <div className="mt-3">{action}</div>}
      </div>
    </div>
  );
}
