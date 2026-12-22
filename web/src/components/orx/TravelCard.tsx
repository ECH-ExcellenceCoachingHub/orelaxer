import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/cn";

/**
 * Travel editorial card (destinations, experiences, car hire). Cormorant is allowed here
 * because travel is editorial; it never goes below the quote size (22px).
 */
export function TravelCard({
  href,
  eyebrow,
  title,
  summary,
  meta,
  image,
  className,
}: {
  href: string;
  eyebrow?: string;
  title: string;
  summary?: string;
  /** Short facts, e.g. ["Half day", "From Musanze"]. */
  meta?: string[];
  image: { src: string; alt: string };
  className?: string;
}) {
  return (
    <article className={cn("group relative flex flex-col overflow-hidden rounded-md border border-hairline bg-card", className)}>
      <div className="relative aspect-[4/3] overflow-hidden">
        <Image src={image.src} alt={image.alt} fill sizes="(min-width: 1024px) 400px, (min-width: 600px) 50vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        {eyebrow && <p className="text-label font-semibold text-virunga-tan-deep uppercase">{eyebrow}</p>}
        <h3 className="font-display text-quote text-fg">
          <Link href={href} className="after:absolute after:inset-0 focus-visible:outline-none after:focus-visible:outline-2 after:focus-visible:outline-focus">
            {title}
          </Link>
        </h3>
        {summary && <p className="text-body-small text-fg-muted">{summary}</p>}
        {meta && meta.length > 0 && (
          <ul className="mt-auto flex flex-wrap gap-x-3 gap-y-1 pt-2 text-caption text-fg-muted">
            {meta.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}
