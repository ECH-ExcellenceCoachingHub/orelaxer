import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { UiIcon, type UiIconName } from "./icons";

/** Empty basket, no orders yet, no search results. Says what happened and what to do next. */
export function EmptyState({
  icon = "basket",
  title,
  children,
  action,
  className,
}: {
  icon?: UiIconName;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center gap-3 px-6 py-12 text-center", className)}>
      <span className="grid size-16 place-items-center rounded-full bg-warm-sand text-kivu-blue">
        <UiIcon name={icon} className="size-7" />
      </span>
      <h2 className="text-title font-semibold text-fg">{title}</h2>
      {children && <div className="max-w-sm text-body text-fg-muted">{children}</div>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
