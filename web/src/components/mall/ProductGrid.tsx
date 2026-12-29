import Link from "next/link";
import { Button, ProductCard, ProductCardSkeleton, Skeleton } from "@/components/orx";
import type { Basket, Product } from "@/lib/mall/types";
import { fill, mallText, productImage } from "@/lib/mall/text";
import { cn } from "@/lib/cn";
import { AddToBasket } from "./AddToBasket";

const GRID = "grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5";

export function ProductGrid({
  products,
  basket,
  returnTo,
}: {
  products: Product[];
  /** null when signed out. */
  basket: Basket | null;
  returnTo: string;
}) {
  const t = mallText();
  const inBasket = new Map(basket?.lines.map((l) => [l.productId, l.quantity]) ?? []);
  return (
    <ul className={GRID}>
      {products.map((p) => {
        // Several sizes: the card lists them and the choice is made on the product page.
        const sizes = p.sizes ?? [];
        const choose = sizes.length > 1;
        const available = choose ? sizes.some((s) => s.inStock) : p.inStock;
        return (
          <li key={p.id} className="flex">
            <ProductCard
              className="flex-1"
              labels={{ outOfStock: t.product.outOfStock, weekly: t.product.weekly }}
              product={{
                href: `/shop/p/${p.slug}`,
                name: p.name,
                size: choose ? sizes.map((s) => s.unit).join(" · ") : p.unit,
                image: productImage(p.imageUrl, p.name),
                price: choose ? Math.min(...sizes.map((s) => s.priceRwf)) : p.priceRwf,
                available,
              }}
              action={
                !available ? undefined : choose ? (
                  <Button href={`/shop/p/${p.slug}`} variant="secondary" aria-label={fill(t.product.chooseSizeOf, { name: p.name })}>
                    {t.product.chooseSize}
                  </Button>
                ) : (
                  <AddToBasket productId={p.id} name={p.name} quantity={inBasket.get(p.id) ?? 0} signedIn={basket !== null} returnTo={returnTo} />
                )
              }
            />
          </li>
        );
      })}
    </ul>
  );
}

export function ProductGridSkeleton({ count = 10 }: { count?: number }) {
  return (
    <ul className={GRID} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <li key={i}>
          <ProductCardSkeleton />
        </li>
      ))}
    </ul>
  );
}

/** Previous / next links that keep the other query parameters. */
export function Pager({ page, pageSize, total, href }: { page: number; pageSize: number; total: number; href: (page: number) => string }) {
  const t = mallText().shop;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1) return null;
  const link = "inline-flex min-h-touch items-center rounded-full border border-control-border px-4 text-button text-action hover:bg-info-tint";
  return (
    <nav aria-label={fill(t.page, { page, pages })} className="mt-8 flex items-center justify-between gap-4">
      {page > 1 ? (
        <Link href={href(page - 1)} className={link} rel="prev">
          {t.previous}
        </Link>
      ) : (
        <span />
      )}
      <p className="text-body-small text-fg-muted">{fill(t.page, { page, pages })}</p>
      {page < pages ? (
        <Link href={href(page + 1)} className={link} rel="next">
          {t.next}
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}

/** Horizontal category links; the current one is marked. */
export function CategoryChips({ categories, current }: { categories: { slug: string; name: string }[]; current?: string }) {
  const t = mallText().nav;
  const chip = (active: boolean) =>
    cn(
      "inline-flex min-h-touch shrink-0 items-center rounded-full border px-4 text-body-small font-semibold whitespace-nowrap",
      active ? "border-action bg-action text-fg-inverse" : "border-control-border bg-card text-fg hover:bg-info-tint",
    );
  return (
    <nav aria-label={t.categories} className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <ul className="flex gap-2 pb-1">
        <li>
          <Link href="/shop" className={chip(!current)} aria-current={!current ? "page" : undefined}>
            {t.allProducts}
          </Link>
        </li>
        {categories.map((c) => (
          <li key={c.slug}>
            <Link href={`/shop/${c.slug}`} className={chip(current === c.slug)} aria-current={current === c.slug ? "page" : undefined}>
              {c.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Loading state for the shop and category pages. */
export function ShopSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-9 w-2/3 max-w-md" />
        <Skeleton className="h-5 w-full max-w-xl" />
      </div>
      <div className="flex gap-2">
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-11 w-28 rounded-full" />
        ))}
      </div>
      <ProductGridSkeleton />
    </div>
  );
}
