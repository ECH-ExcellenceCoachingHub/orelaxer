import type { Metadata } from "next";
import { Suspense } from "react";
import { Button, EmptyState } from "@/components/orx";
import { CategoryChips, Pager, ProductGrid, ShopSkeleton } from "@/components/mall/ProductGrid";
import { getBasket } from "@/lib/mall/account";
import { getCategories, getProducts } from "@/lib/mall/catalogue";
import { fill, mallText, pageNumber } from "@/lib/mall/text";
import { pageMetadata } from "@/lib/seo";

const t = mallText();

export const metadata: Metadata = pageMetadata({
  title: `${t.name}: ${t.shop.title}`,
  description: t.shop.metaDescription,
  path: "/shop",
});

/** WEB-002 shop home, and search results (SY-005 when nothing matches). */
export default function ShopPage({ searchParams }: PageProps<"/shop">) {
  return (
    <Suspense fallback={<ShopSkeleton />}>
      <ShopBody searchParams={searchParams} />
    </Suspense>
  );
}

async function ShopBody({ searchParams }: { searchParams: PageProps<"/shop">["searchParams"] }) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 80) : "";
  const page = pageNumber(sp.page);

  const [categories, products, basket] = await Promise.all([
    getCategories(),
    getProducts({ q: q || undefined, page }),
    getBasket().catch(() => null),
  ]);
  const href = (p: number) => {
    const qs = new URLSearchParams({ ...(q ? { q } : {}), ...(p > 1 ? { page: String(p) } : {}) }).toString();
    return qs ? `/shop?${qs}` : "/shop";
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-headline font-semibold text-fg">{q ? fill(t.shop.resultsFor, { q }) : t.shop.title}</h1>
        <p className="text-body text-fg-muted">{q ? fill(t.shop.resultCount, { count: products.total }) : t.shop.intro}</p>
      </header>
      <CategoryChips categories={categories} />
      {products.items.length === 0 ? (
        q ? (
          <EmptyState icon="search" title={fill(t.shop.noResults, { q })} action={<Button href="/shop" variant="secondary">{t.shop.clearSearch}</Button>}>
            {t.shop.noResultsHint}
          </EmptyState>
        ) : (
          <EmptyState title={t.shop.emptyCategory}>{t.shop.emptyCategoryHint}</EmptyState>
        )
      ) : (
        <>
          <ProductGrid products={products.items} basket={basket} returnTo={href(page)} />
          <Pager page={products.page} pageSize={products.pageSize} total={products.total} href={href} />
        </>
      )}
    </div>
  );
}
