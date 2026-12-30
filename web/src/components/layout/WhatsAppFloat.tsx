"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BrandIcon, WhatsAppGlyph } from "@/components/ui/BrandIcon";
import { cn } from "@/lib/cn";

/**
 * Floating WhatsApp assistant. Appears after the visitor starts scrolling,
 * never covers the hero, and hides on the planner (which has its own send flow)
 * and in the Mall.
 * Desktop shows a short label; mobile shows a clean icon. A smaller email
 * button sits above it when a company email is configured.
 */
/** Mall screens have their own bottom actions (basket, checkout, pay). */
const MALL_ROUTES = ["/shop", "/basket", "/sign-in", "/admin"];

export function WhatsAppFloat({ href, emailHref }: { href: string | null; emailHref: string | null }) {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  if (pathname === "/plan" || MALL_ROUTES.some((r) => pathname === r || pathname.startsWith(`${r}/`))) return null;

  const inner = (
    <>
      <span className="grid h-14 w-14 place-items-center rounded-full bg-kivu text-mist shadow-elevation-2 transition-colors duration-300 group-hover:bg-ink">
        <WhatsAppGlyph size={24} />
      </span>
      <span className="pointer-events-none hidden rounded-full bg-mist py-2.5 pr-5 pl-4 text-caption font-semibold text-ink shadow-elevation-1 lg:block">
        Need help planning?
      </span>
    </>
  );

  const wrap = cn(
    "fixed right-4 bottom-4 z-30 flex flex-col items-end gap-3 transition-[opacity,transform] duration-500 ease-[var(--ease-calm)] sm:right-6 sm:bottom-6",
    visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0",
  );
  const cls = "group flex flex-row-reverse items-center gap-3";

  return (
    <div className={wrap}>
      {emailHref && (
        <a href={emailHref} className="group mr-1 grid h-12 w-12 place-items-center rounded-full bg-mist text-kivu shadow-elevation-2 transition-colors duration-300 hover:bg-kivu hover:text-mist" aria-label="Email ORELAXER" tabIndex={visible ? 0 : -1}>
          <BrandIcon name="mail" size={20} />
        </a>
      )}
      {href ? (
        <a href={href} target="_blank" rel="noopener noreferrer" className={cls} aria-label="Chat with ORELAXER on WhatsApp" tabIndex={visible ? 0 : -1}>
          {inner}
        </a>
      ) : (
        <Link href="/plan" className={cls} aria-label="Plan your journey with ORELAXER" tabIndex={visible ? 0 : -1}>
          {inner}
        </Link>
      )}
    </div>
  );
}
