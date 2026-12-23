import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { Section } from "@/components/admin/fields";
import { ProductForm } from "@/components/admin/ProductForm";
import { ProductPhotoForm } from "@/components/admin/ProductPhotoForm";
import { Banner, Button, EmptyState, Skeleton } from "@/components/orx";
import { getAdminCategories, getAdminProduct, getAdminSuppliers } from "@/lib/mall/account";
import { adminText, productImage } from "@/lib/mall/text";

const t = adminText();
const p = t.products;

export const metadata: Metadata = { title: p.edit };

export default function ProductPage({ params, searchParams }: PageProps<"/admin/products/[id]">) {
  return (
    <>
      <Button href="/admin/products" variant="tertiary" icon="chevron-left" className="self-start">
        {p.back}
      </Button>
      <Suspense fallback={<Skeleton className="h-96 w-full rounded-md" />}>
        <ProductBody params={params} searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function ProductBody({ params, searchParams }: PageProps<"/admin/products/[id]">) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const [product, categories, suppliers] = await Promise.all([getAdminProduct(id), getAdminCategories(), getAdminSuppliers()]);
  if (product === undefined || !categories || !suppliers) return null;
  if (product === null) {
    return <EmptyState title={p.notFound} action={<Button href="/admin/products">{p.back}</Button>} />;
  }
  const img = productImage(product.imageUrl, product.name);

  return (
    <>
      <h1 className="text-headline font-semibold text-fg">{product.name}</h1>
      {sp.added && (
        <div role="status">
          <Banner tone="success">{p.created}</Banner>
        </div>
      )}
      <Section title={p.photoSection}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          {img ? (
            <Image src={img.src} alt={img.alt} width={160} height={160} sizes="160px" className="size-40 shrink-0 rounded-sm border border-hairline bg-card object-contain" />
          ) : (
            <span className="grid size-40 shrink-0 place-items-center rounded-sm border border-dashed border-control-border text-center text-caption text-fg-muted">
              {p.noPhoto}
            </span>
          )}
          <div className="flex flex-col gap-2">
            <p className="text-body-small text-fg-muted">{p.photoHint}</p>
            <ProductPhotoForm productId={product.id} name={product.name} hasPhoto={img !== undefined} />
          </div>
        </div>
      </Section>
      <Section title={p.details}>
        <ProductForm key={product.id} product={product} categories={categories} suppliers={suppliers} t={t} />
      </Section>
    </>
  );
}
