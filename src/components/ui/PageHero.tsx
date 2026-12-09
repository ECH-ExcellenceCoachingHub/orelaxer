import Link from "next/link";
import type { ImageKey } from "@/content/images";
import { Photo, PhotoCredit } from "./Photo";
import { JsonLd, breadcrumbJsonLd } from "@/lib/seo";

export type Crumb = { name: string; path: string };

/** Inner-page photographic hero with breadcrumbs. One serif headline per layout. */
export function PageHero({
  image,
  eyebrow,
  title,
  intro,
  crumbs,
  children,
  position = "object-center",
}: {
  image: ImageKey;
  eyebrow: string;
  title: React.ReactNode;
  intro?: string;
  crumbs: Crumb[];
  children?: React.ReactNode;
  position?: string;
}) {
  return (
    <section className="on-dark relative isolate flex min-h-[78svh] flex-col justify-end overflow-hidden bg-ink text-mist lg:min-h-[84svh]">
      <div className="absolute inset-0 -z-10">
        <div className="anim-slow-zoom absolute inset-0">
          <Photo image={image} fill priority sizes="100vw" quality={85} imgClassName={position} />
        </div>
        <div className="scrim-bottom absolute inset-0" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(22_40_47/0.5),rgb(22_40_47/0)_65%)]" />
      </div>
      <div className="container-x pt-[calc(var(--header-h)+4rem)] pb-10 lg:pb-14">
        <Breadcrumbs crumbs={crumbs} />
        <p className="t-label anim-rise mt-8 flex items-center gap-3 text-sand">
          <span className="h-px w-8 bg-current" aria-hidden="true" />
          {eyebrow}
        </p>
        <h1 className="t-display anim-rise delay-1 mt-5 max-w-[16ch]">{title}</h1>
        {intro && <p className="t-lead anim-rise delay-2 mt-6 max-w-2xl text-mist/85">{intro}</p>}
        {children && <div className="anim-rise delay-3 mt-9">{children}</div>}
        <div className="mt-12 border-t border-mist/15 pt-4">
          <PhotoCredit image={image} className="text-mist/55" />
        </div>
      </div>
    </section>
  );
}

export function Breadcrumbs({ crumbs, tone = "dark" }: { crumbs: Crumb[]; tone?: "dark" | "light" }) {
  const all = [{ name: "Home", path: "/" }, ...crumbs];
  return (
    <>
      <nav aria-label="Breadcrumb" className="anim-rise">
        <ol className={`flex flex-wrap items-center gap-2 text-[0.8125rem] ${tone === "dark" ? "text-mist/70" : "text-stone"}`}>
          {all.map((c, i) => (
            <li key={c.path} className="flex items-center gap-2">
              {i > 0 && <span aria-hidden="true">/</span>}
              {i === all.length - 1 ? (
                <span aria-current="page" className={tone === "dark" ? "text-mist" : "text-ink"}>{c.name}</span>
              ) : (
                <Link href={c.path} className="underline-offset-4 hover:underline">{c.name}</Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd data={breadcrumbJsonLd(all)} />
    </>
  );
}

/** Light header for utility pages (plan, contact, faq, legal). */
export function SimpleHero({ eyebrow, title, intro, crumbs }: { eyebrow: string; title: string; intro?: string; crumbs: Crumb[] }) {
  return (
    <section className="pattern-chevron-sand border-b border-line pt-[var(--header-h)]">
      <div className="container-x py-14 lg:py-20">
        <div className="max-w-3xl bg-mist/90 py-2 pr-6">
          <Breadcrumbs crumbs={crumbs} tone="light" />
          <p className="t-label mt-8 flex items-center gap-3 text-teal">
            <span className="h-px w-8 bg-current" aria-hidden="true" />
            {eyebrow}
          </p>
          <h1 className="t-heading mt-5">{title}</h1>
          {intro && <p className="t-lead mt-5 max-w-2xl text-stone">{intro}</p>}
        </div>
      </div>
    </section>
  );
}
