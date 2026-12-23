import Image from "next/image";
import type { ImageKey, Photo as PhotoData } from "@/content/images";
import { cn } from "@/lib/cn";
import { sitePhoto } from "@/lib/site-photos";

/** "Jane Doe · CC BY-SA 4.0", or just the name when there is no licence. */
export const creditLine = (p: PhotoData) => (p.licence ? `${p.credit} · ${p.licence}` : p.credit);

type PhotoProps = {
  image: ImageKey;
  sizes: string;
  className?: string;
  imgClassName?: string;
  /** Fill the parent (parent must be positioned with a size). */
  fill?: boolean;
  /** Above-the-fold LCP image. */
  priority?: boolean;
  /** Show caption + photographer credit beneath (figure). */
  caption?: boolean | "overlay";
  quality?: 60 | 75 | 85;
  /** Override alt text (e.g. when decorative within a link that has a label). */
  alt?: string;
};

/**
 * Brand photograph. Optimised via next/image (AVIF/WebP, responsive srcset,
 * lazy by default). Credits are always available: either shown as a caption
 * or listed on /credits. A photo replaced in the admin shows instead.
 */
export async function Photo({ image, sizes, className, imgClassName, fill, priority, caption, quality = 75, alt }: PhotoProps) {
  const p = await sitePhoto(image);
  const img = (
    <Image
      src={p.src}
      alt={alt ?? p.alt}
      sizes={sizes}
      quality={quality}
      {...(fill ? { fill: true } : { width: p.width, height: p.height })}
      {...(priority ? { preload: true, loading: "eager" as const, fetchPriority: "high" as const } : {})}
      className={cn("object-cover", fill ? "" : "h-auto w-full", imgClassName)}
    />
  );

  if (!caption) {
    return fill ? img : <div className={className}>{img}</div>;
  }

  if (caption === "overlay") {
    return (
      <figure className={cn("relative", className)}>
        {img}
        <figcaption className="pointer-events-none absolute right-3 bottom-3 max-w-[80%] text-right text-caption leading-tight tracking-wide text-mist/80 text-shadow-ink-sm">
          {p.caption} · Photo: {p.credit}
        </figcaption>
      </figure>
    );
  }

  return (
    <figure className={className}>
      <div className={cn(fill && "relative h-full w-full")}>{img}</div>
      <figcaption className="t-caption mt-3 flex flex-wrap justify-between gap-x-4 gap-y-1 text-stone">
        <span>{p.caption}</span>
        <span className="opacity-80">Photo: {creditLine(p)}</span>
      </figcaption>
    </figure>
  );
}

export async function PhotoCredit({ image, className }: { image: ImageKey; className?: string }) {
  const p = await sitePhoto(image);
  return (
    <p className={cn("text-caption leading-snug tracking-wide", className)}>
      {p.caption} · Photo: {p.credit}
      {p.licence ? ` (${p.licence})` : ""}
    </p>
  );
}
