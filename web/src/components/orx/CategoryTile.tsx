import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/cn";

/** Mall category entry. Square image on warm-sand with a short name. */
export function CategoryTile({
  href,
  name,
  image,
  className,
}: {
  href: string;
  name: string;
  image?: { src: string; alt: string };
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group flex flex-col items-center gap-2 rounded-md p-2 text-center",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
        className,
      )}
    >
      <span className="relative block aspect-square w-full overflow-hidden rounded-md bg-warm-sand">
        {image && (
          <Image src={image.src} alt="" fill sizes="(min-width: 1024px) 140px, 25vw" className="object-cover transition-transform duration-300 group-hover:scale-105" />
        )}
      </span>
      <span className="text-body-small font-semibold text-fg">{name}</span>
    </Link>
  );
}
