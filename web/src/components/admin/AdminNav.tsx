"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

type Item = { href: string; label: string };

/** Section links; the current one is marked for screen readers and by weight. */
export function AdminNav({ label, items }: { label: string; items: Item[] }) {
  const pathname = usePathname();
  const current = (href: string) => (href === "/admin" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`));
  return (
    <nav aria-label={label} className="min-w-0 lg:sticky lg:top-[calc(var(--header-h)+1.5rem)] lg:self-start">
      <ul className="flex gap-2 overflow-x-auto lg:flex-col">
        {items.map((i) => (
          <li key={i.href} className="shrink-0">
            <Link
              href={i.href}
              aria-current={current(i.href) ? "page" : undefined}
              className={cn(
                "flex min-h-touch items-center rounded-sm px-4 text-body-small focus-visible:outline-2 focus-visible:outline-focus",
                current(i.href) ? "bg-info-tint font-semibold text-action" : "text-fg hover:bg-mist-white",
              )}
            >
              {i.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
