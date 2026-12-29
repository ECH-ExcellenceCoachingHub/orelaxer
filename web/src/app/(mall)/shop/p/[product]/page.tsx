import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Banner, Button, EmptyState, Price, Skeleton, Tag, UiIcon } from "@/components/orx";
import { AddToBasket } from "@/components/mall/AddToBasket";
import { getBasket } from "@/lib/mall/account";
import { getCategories, getProduct } from "@/lib/mall/catalogue";
import { fill, mallText, productImage } from "@/lib/mall/text";
import { pageMetadata } from "@/lib/seo";

const t = mallText();

export async function generateMetadata({ params }: PageProps<"/shop/p/[product]">): Promise<Metadata> {
  const { product: slug } = await params;
  const product = await getProduct(slug).catch(() => null);
  return pageMetadata({
    title: product ? `${product.name} (${product.unit}) | ${t.name}` : t.name,
    description: product?.description || t.shop.metaDescription,
    path: `/shop/p/${slug}`,
  });
}

/** WEB-004 product details; SY-006 when out of stock. */
export default function ProductPage(props: PageProps<"/shop/p/[product]">) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductBody {...props} />
    </Suspense>
  );
}

async function ProductBody({ params }: PageProps<"/shop/p/[product]">) {
  const { product: slug } = await params;
  const [product, categories, basket] = await Promise.all([getProduct(slug), getCategories(), getBasket().catch(() => null)]);

  if (!product) {
    return (
      <EmptyState icon="search" title={t.product.notFound} action={<Button href="/shop" variant="secondary">{t.basket.startShopping}</Button>}>
        {t.product.notFoundHint}
      </EmptyState>
    );
  }

  const category = categories.find((c) => c.slug === product.categorySlug);
  const quantity = basket?.lines.find((l) => l.productId === product.id)?.quantity ?? 0;
  const image = productImage(product.imageUrl, product.name);

  return (
    <article className="flex flex-col gap-6">
      {category && (
        <Link href={`/shop/${category.slug}`} className="inline-flex min-h-touch items-center gap-1 self-start text-body-small font-semibold text-action hover:underline">
          <UiIcon name="chevron-left" className="size-5" />
          {fill(t.product.back, { category: category.name })}
        </Link>
      )}
      <div className="grid gap-8 md:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-md border border-hairline bg-white">
          {image ? (
            <Image src={image.src} alt={image.alt} fill priority sizes="(min-width: 768px) 45vw, 100vw" className="object-contain p-6" />
          ) : (
            <span className="absolute inset-0 grid place-items-center text-fg-muted">
              <UiIcon name="basket" className="size-16" />
            </span>
          )}
        </div>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            {!product.inStock && <Tag tone="error" icon="cross" label={t.product.outOfStock} className="self-start" />}
            <h1 className="text-headline font-semibold text-fg">{product.name}</h1>
            <p className="text-body text-fg-muted">{product.unit}</p>
          </div>
          {product.sizes && product.sizes.length > 1 && (
            <nav aria-label={t.product.size} className="flex flex-col gap-2">
              <p className="text-body-small font-semibold text-fg">{t.product.size}</p>
              <ul className="flex flex-wrap gap-2">
                {product.sizes.map((s) => {
                  const current = s.id === product.id;
                  return (
                    <li key={s.id}>
                      <Link
                        href={`/shop/p/${s.slug}`}
                        replace
                        scroll={false}
                        aria-current={current ? "page" : undefined}
                        className={
                          current
                            ? "inline-flex min-h-touch items-center rounded-full border border-action bg-action px-4 text-body-small font-semibold text-fg-inverse"
                            : "inline-flex min-h-touch items-center rounded-full border border-control-border bg-card px-4 text-body-small font-semibold text-fg hover:bg-info-tint"
                        }
                      >
                        {s.unit}
                        {!s.inStock && <span className="sr-only"> ({t.product.outOfStock})</span>}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          )}
          <Price amount={product.priceRwf} className="text-price" />
          {product.description && <p className="text-body text-fg">{product.description}</p>}
          {product.inStock ? (
            <div className="flex flex-col gap-2 sm:max-w-xs">
              {quantity > 0 && <p className="text-body-small font-semibold text-success">{t.product.inBasket}</p>}
              <AddToBasket productId={product.id} name={product.name} quantity={quantity} signedIn={basket !== null} returnTo={`/shop/p/${product.slug}`} size="full" />
              {!basket && <p className="text-caption text-fg-muted">{t.product.signInToBuy}</p>}
            </div>
          ) : (
            <Banner tone="warning">{t.product.outOfStockHint}</Banner>
          )}
        </div>
      </div>
    </article>
  );
}

function ProductSkeleton() {
  return (
    <div className="grid gap-8 md:grid-cols-2" aria-busy="true">
      <Skeleton className="aspect-square rounded-md" />
      <div className="flex flex-col gap-4">
        <Skeleton className="h-9 w-3/4" />
        <Skeleton className="h-5 w-1/4" />
        <Skeleton className="h-8 w-1/3" />
        <Skeleton className="h-12 w-full max-w-xs rounded-full" />
      </div>
    </div>
  );
}
