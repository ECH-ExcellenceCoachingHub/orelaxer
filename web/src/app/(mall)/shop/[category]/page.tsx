import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { EmptyState } from "@/components/orx";
import { CategoryChips, Pager, ProductGrid, ShopSkeleton } from "@/components/mall/ProductGrid";
import { getBasket } from "@/lib/mall/account";
import { getCategories, getProducts } from "@/lib/mall/catalogue";
import { fill, mallText, pageNumber } from "@/lib/mall/text";
import { pageMetadata } from "@/lib/seo";

const t = mallText();

export async function generateMetadata({ params }: PageProps<"/shop/[category]">): Promise<Metadata> {
  const { category } = await params;
  const found = (await getCategories().catch(() => [])).find((c) => c.slug === category);
  return pageMetadata({
    title: found ? `${found.name} | ${t.name}` : t.name,
    description: t.shop.metaDescription,
    path: `/shop/${category}`,
  });
}

/** WEB-003 category listing. */
export default function CategoryPage(props: PageProps<"/shop/[category]">) {
  return (
    <Suspense fallback={<ShopSkeleton />}>
      <CategoryBody {...props} />
    </Suspense>
  );
}

async function CategoryBody({ params, searchParams }: PageProps<"/shop/[category]">) {
  const [{ category: slug }, sp] = await Promise.all([params, searchParams]);
  const page = pageNumber(sp.page);
  const categories = await getCategories();
  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();

  const [products, basket] = await Promise.all([getProducts({ category: slug, page }), getBasket().catch(() => null)]);
  const href = (p: number) => (p > 1 ? `/shop/${slug}?page=${p}` : `/shop/${slug}`);

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-headline font-semibold text-fg">{category.name}</h1>
        <p className="text-body text-fg-muted">{fill(t.shop.resultCount, { count: products.total })}</p>
      </header>
      <CategoryChips categories={categories} current={slug} />
      {products.items.length === 0 ? (
        <EmptyState title={t.shop.emptyCategory}>{t.shop.emptyCategoryHint}</EmptyState>
      ) : (
        <>
          <ProductGrid products={products.items} basket={basket} returnTo={href(page)} />
          <Pager page={products.page} pageSize={products.pageSize} total={products.total} href={href} />
        </>
      )}
    </div>
  );
}
