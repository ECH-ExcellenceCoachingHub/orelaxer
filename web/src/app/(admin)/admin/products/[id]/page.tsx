import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import Link from "next/link";
import { AnnouncePanel } from "@/components/admin/AnnouncePanel";
import { Section } from "@/components/admin/fields";
import { ProductGallery } from "@/components/admin/ProductGallery";
import { ProductForm } from "@/components/admin/ProductForm";
import { ProductPhotoForm } from "@/components/admin/ProductPhotoForm";
import { SizeForm } from "@/components/admin/SizeForm";
import { Banner, Button, EmptyState, Price, Skeleton, Tag } from "@/components/orx";
import { getAdminCategories, getAdminProduct, getAdminSuppliers, getAnnouncementStatus } from "@/lib/mall/account";
import { adminText, fill, productImage } from "@/lib/mall/text";
import type { AdminProduct } from "@/lib/mall/types";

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
  const [product, categories, suppliers, announcement] = await Promise.all([getAdminProduct(id), getAdminCategories(), getAdminSuppliers(), getAnnouncementStatus(id)]);
  if (product === undefined || !categories || !suppliers) return null;
  if (product === null) {
    return <EmptyState title={p.notFound} action={<Button href="/admin/products">{p.back}</Button>} />;
  }
  if (product.parentId) return <SizeBody size={product} />;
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
      <Section title={t.gallery.section}>
        <ProductGallery productId={product.id} name={product.name} media={product.media} />
      </Section>
      {announcement && (
        <Section title={t.announce.section}>
          <AnnouncePanel key={announcement.productAnnouncedAt ?? "never"} productId={product.id} name={product.name} status={announcement} />
        </Section>
      )}
      <Section title={p.details}>
        <ProductForm key={product.id} product={product} categories={categories} suppliers={suppliers} t={t} />
      </Section>
      <Section title={p.sizesSection}>
        <p className="text-body-small text-fg-muted">{p.sizesIntro}</p>
        <ul className="flex flex-col divide-y divide-hairline rounded-md border border-hairline">
          <SizeRow size={product} label={p.mainSize} />
          {product.sizes.map((s) => (
            <SizeRow key={s.id} size={s} href={`/admin/products/${s.id}`} />
          ))}
        </ul>
        <h3 className="text-title font-semibold text-fg">{p.addSize}</h3>
        <SizeForm key={product.sizes.length} mainId={product.id} size={null} t={t} />
      </Section>
    </>
  );
}

function SizeRow({ size, href, label }: { size: AdminProduct; href?: string; label?: string }) {
  return (
    <li className="flex flex-wrap items-center gap-3 px-4 py-3">
      <span className="min-w-20 font-semibold text-fg">{size.unit}</span>
      <Price amount={size.priceRwf} />
      <span className="flex flex-wrap gap-1">
        {label && <Tag tone="neutral" icon="check" label={label} />}
        {!size.active && <Tag tone="neutral" icon="cross" label={p.hidden} />}
        <Tag tone={size.inStock ? "success" : "warning"} icon={size.inStock ? "check" : "alert"} label={size.inStock ? p.inStock : p.outOfStock} />
      </span>
      {href && (
        <Link href={href} className="ms-auto inline-flex min-h-touch items-center font-semibold text-action underline-offset-4 hover:underline">
          {p.edit_}
          <span className="sr-only"> {size.unit}</span>
        </Link>
      )}
    </li>
  );
}

/** A size's own page: amount, price and stock; the rest belongs to the main product. */
async function SizeBody({ size }: { size: AdminProduct }) {
  const main = `/admin/products/${size.parentId}`;
  return (
    <>
      <h1 className="text-headline font-semibold text-fg">
        {size.name} · {size.unit}
      </h1>
      <Banner tone="info">{fill(p.sizeBanner, { name: size.name })}</Banner>
      <Button href={main} variant="secondary" icon="chevron-left" className="self-start">
        {fill(p.backToMain, { name: size.name })}
      </Button>
      <Section title={fill(p.sizeOf, { name: size.name })}>
        <SizeForm key={size.updatedAt} mainId={size.parentId!} size={size} t={t} />
      </Section>
    </>
  );
}
