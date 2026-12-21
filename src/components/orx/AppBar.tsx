import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { UiIcon } from "./icons";

/** Screen header for app-style views (Mall, account, admin, supplier, driver web). */
export function AppBar({
  title,
  backHref,
  backLabel = "Back",
  actions,
  sticky = true,
  className,
}: {
  title: string;
  backHref?: string;
  backLabel?: string;
  actions?: ReactNode;
  sticky?: boolean;
  className?: string;
}) {
  return (
    <header
      className={cn(
        "z-20 flex min-h-14 items-center gap-2 bg-page px-2 tablet:px-4",
        sticky && "sticky top-0 shadow-elevation-1",
        className,
      )}
    >
      {backHref && (
        <Link
          href={backHref}
          className="grid size-touch place-items-center rounded-sm text-fg hover:bg-warm-sand focus-visible:outline-2 focus-visible:outline-focus"
        >
          <UiIcon name="chevron-left" className="size-6" title={backLabel} />
        </Link>
      )}
      <h1 className={cn("min-w-0 flex-1 truncate text-title font-semibold text-fg", !backHref && "px-2")}>{title}</h1>
      {actions && <div className="flex items-center gap-1">{actions}</div>}
    </header>
  );
}
