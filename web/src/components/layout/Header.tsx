"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { mainNav, shopNav } from "@/config/site";
import { Logo, ReflectionBars } from "@/components/ui/Brand";
import { WhatsAppGlyph } from "@/components/ui/BrandIcon";
import { cn } from "@/lib/cn";

/** Routes whose top section is light (no photo hero): header starts solid. */
const LIGHT_ROUTES = ["/plan", "/contact", "/faq", "/privacy", "/terms", "/credits", "/inspiration", "/shop", "/basket", "/sign-in"];

export function Header({ whatsappHref }: { whatsappHref: string | null }) {
  return <HeaderView whatsappHref={whatsappHref} pathname={usePathname()} />;
}

/**
 * Header without the pathname hook. Routes whose path is only known at request
 * time (Mall products, orders) render this, solid, as the Suspense fallback.
 */
export function HeaderView({ whatsappHref, pathname }: { whatsappHref: string | null; pathname: string | null }) {
  const reduce = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const firstLink = useRef<HTMLAnchorElement>(null);

  const lightTop = pathname === null || LIGHT_ROUTES.some((r) => pathname === r || pathname.startsWith(`${r}/`));
  const solid = scrolled || lightTop || open;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  // Close the menu whenever the route changes or the page is hidden by Activity.
  useLayoutEffect(() => () => setOpen(false), []);
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    firstLink.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        menuButton.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isActive = (href: string) => pathname !== null && (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/"));

  return (
    <>
      <a href="#main" className="sr-only z-[70] rounded bg-ink px-4 py-3 text-mist focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Skip to content
      </a>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[background-color,color,box-shadow] duration-500 ease-[var(--ease-calm)]",
          solid ? "bg-mist/95 text-ink shadow-[0_1px_0_var(--color-line)] backdrop-blur-md" : "bg-transparent text-mist",
          open && "bg-ink text-mist shadow-none",
        )}
      >
        {!solid && <div className="scrim-top pointer-events-none absolute inset-x-0 top-0 -z-10 h-36" aria-hidden="true" />}
        <div className="container-x flex h-[var(--header-h)] items-center justify-between gap-6 xl:gap-3 2xl:gap-6">
          <Link href="/" aria-label="ORELAXER, home" className="relative z-10 -ml-2 shrink-0">
            <Logo variant={solid && !open ? "fullcolour" : "reversed"} width={150} priority />
          </Link>

          <nav aria-label="Main" className="hidden xl:block">
            <ul className="flex items-center 2xl:gap-3">
              {mainNav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className={cn(
                      "group relative inline-flex h-10 items-center px-2 text-caption font-medium tracking-[0.02em] whitespace-nowrap transition-opacity 2xl:px-3",
                      "hover:opacity-100",
                      isActive(item.href) ? "opacity-100" : "opacity-80",
                    )}
                  >
                    {item.label}
                    <span
                      className={cn(
                        "absolute inset-x-2 bottom-1 h-px origin-left bg-current transition-transform duration-500 ease-[var(--ease-calm)] 2xl:inset-x-3",
                        isActive(item.href) ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100",
                      )}
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/shop"
              aria-current={isActive("/shop") ? "page" : undefined}
              className="hidden h-11 items-center px-3 text-caption font-semibold tracking-[0.02em] opacity-90 hover:opacity-100 sm:inline-flex"
            >
              {shopNav.label}
            </Link>
            <Link
              href="/plan"
              className={cn(
                "btn hidden min-h-11 px-5 sm:inline-flex",
                solid && !open ? "btn-primary" : "btn-outline",
              )}
            >
              Plan Your Journey
            </Link>
            <button
              ref={menuButton}
              type="button"
              className="relative z-10 grid h-11 w-11 place-items-center rounded-full xl:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((v) => !v)}
            >
              <span className="relative block h-3.5 w-6" aria-hidden="true">
                <span className={cn("absolute left-0 h-[1.5px] w-6 rounded bg-current transition-transform duration-500 ease-[var(--ease-calm)]", open ? "top-1.5 rotate-45" : "top-0")} />
                <span className={cn("absolute left-1 top-1.5 h-[1.5px] w-5 rounded bg-current transition-opacity duration-300", open && "opacity-0")} />
                <span className={cn("absolute left-2 h-[1.5px] w-4 rounded bg-current transition-all duration-500 ease-[var(--ease-calm)]", open ? "top-1.5 left-0 w-6 -rotate-45" : "top-3")} />
              </span>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            className="on-dark fixed inset-0 z-40 flex flex-col overflow-y-auto bg-ink pt-[var(--header-h)] text-mist xl:hidden"
            initial={reduce ? { opacity: 0 } : { clipPath: "inset(0 0 100% 0)" }}
            animate={reduce ? { opacity: 1 } : { clipPath: "inset(0 0 0% 0)" }}
            exit={reduce ? { opacity: 0 } : { clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.7, ease: [0.65, 0, 0.35, 1] }}
          >
            <nav aria-label="Mobile" className="container-x flex-1 py-8">
              <ul className="space-y-1">
                {[...mainNav, shopNav].map((item, i) => (
                  <motion.li
                    key={item.href}
                    initial={reduce ? false : { opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: reduce ? 0 : 0.25 + i * 0.05, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <Link
                      ref={i === 0 ? firstLink : undefined}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      aria-current={isActive(item.href) ? "page" : undefined}
                      className="flex items-baseline justify-between border-b border-mist/10 py-3.5 font-[family-name:var(--font-display)] text-headline leading-tight"
                    >
                      <span>{item.label}</span>
                      <span className="t-label text-sand/60">{String(i + 1).padStart(2, "0")}</span>
                    </Link>
                  </motion.li>
                ))}
              </ul>
              <div className="mt-10 flex flex-col gap-3 sm:flex-row">
                <Link href="/plan" onClick={() => setOpen(false)} className="btn btn-light">
                  Plan Your Journey
                </Link>
                {whatsappHref && (
                  <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
                    <WhatsAppGlyph size={18} /> WhatsApp us
                  </a>
                )}
              </div>
            </nav>
            <div className="pattern-chevron-ink h-20 shrink-0 opacity-90" aria-hidden="true" />
            <div className="container-x flex items-center justify-between py-5">
              <p className="t-label text-sand/70">Your Journey. Our Responsibility.</p>
              <ReflectionBars tone="sand" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
