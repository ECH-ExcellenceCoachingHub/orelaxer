import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Rwf } from "@/lib/money";
import { cn } from "@/lib/cn";
import { UiIcon } from "./icons";
import { Price } from "./Price";
import { Tag } from "./StatusChip";

export type ProductCardData = {
  href: string;
  name: string;
  /** Pack size or unit, e.g. "1 kg", "500 ml". */
  size?: string;
  image?: { src: string; alt: string };
  price: Rwf;
  was?: Rwf;
  /** Price is an estimate confirmed at procurement. */
  estimate?: boolean;
  available: boolean;
  /** Can be added to a weekly basket. */
  weekly?: boolean;
};

/**
 * Mall product tile. White image surface so packaging colours read true; hairline border, no shadow.
 * `action` is the add button or a QuantityStepper, supplied by the screen (it owns basket state).
 */
export function ProductCard({
  product,
  action,
  labels = { outOfStock: "Out of stock", weekly: "Weekly" },
  className,
}: {
  product: ProductCardData;
  action?: ReactNode;
  labels?: { outOfStock: string; weekly: string };
  className?: string;
}) {
  return (
    <article className={cn("relative flex flex-col overflow-hidden rounded-md border border-hairline bg-card", className)}>
      <div className="relative aspect-square bg-white">
        {product.image ? (
          <Image
            src={product.image.src}
            alt={product.image.alt}
            fill
            sizes="(min-width: 1024px) 240px, (min-width: 600px) 30vw, 50vw"
            className={cn("object-contain p-3", !product.available && "opacity-50")}
          />
        ) : (
          // No photo yet: a quiet placeholder rather than an empty square.
          <span className="absolute inset-0 grid place-items-center bg-page text-fg-muted/40">
            <UiIcon name="basket" className="size-12" />
          </span>
        )}
        <div className="absolute top-2 left-2 flex flex-col items-start gap-1">
          {!product.available && <Tag tone="error" icon="cross" label={labels.outOfStock} />}
          {product.weekly && product.available && <Tag tone="recurring" icon="repeat" label={labels.weekly} />}
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <h3 className="text-body-small font-semibold text-fg">
          {/* Whole card is clickable via the stretched link; the action sits above it. */}
          <Link href={product.href} className="after:absolute after:inset-0 focus-visible:outline-none after:focus-visible:outline-2 after:focus-visible:outline-focus">
            {product.name}
          </Link>
        </h3>
        {product.size && <p className="text-caption text-fg-muted">{product.size}</p>}
        <div className="mt-auto flex flex-wrap items-end justify-between gap-2 pt-2">
          <Price amount={product.price} was={product.was} estimate={product.estimate} />
          {action && <div className="relative z-10">{action}</div>}
        </div>
      </div>
    </article>
  );
}
