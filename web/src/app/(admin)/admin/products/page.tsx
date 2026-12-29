import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ProductPhotoForm } from "@/components/admin/ProductPhotoForm";
import { Button, DataTable, Price, Skeleton, Tag, UiIcon } from "@/components/orx";
import { getAdminCategories, getAdminProducts } from "@/lib/mall/account";
import { adminText, fill, pageNumber, productImage } from "@/lib/mall/text";
import type { AdminProductListItem } from "@/lib/mall/types";

const t = adminText();
const p = t.products;

export const metadata: Metadata = { title: p.title };

/** Everything on sale in the shop and the app: add, edit, photos. */
export default function ProductsPage({ searchParams }: PageProps<"/admin/products">) {
  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-headline font-semibold text-fg">{p.title}</h1>
          <p className="text-body-small text-fg-muted">{p.intro}</p>
        </div>
        <Button href="/admin/products/new" icon="plus">
          {p.add}
        </Button>
      </header>
      <Suspense fallback={<Skeleton className="h-96 w-full rounded-md" />}>
        <Products searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Products({ searchParams }: Pick<PageProps<"/admin/products">, "searchParams">) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 60) : "";
  const page = pageNumber(params.page);
  const [data, categories] = await Promise.all([getAdminProducts(q || undefined, page), getAdminCategories()]);
  if (!data || !categories) return null;
  const categoryName = new Map(categories.map((c) => [c.id, c.name]));
  const link = (n: number) => `/admin/products?${new URLSearchParams({ ...(q ? { q } : {}), ...(n > 1 ? { page: String(n) } : {}) })}`;
  const last = Math.max(1, Math.ceil(data.total / data.pageSize));

  return (
    <>
      <form action="/admin/products" role="search" className="flex flex-wrap items-end gap-2">
        <label className="flex flex-col gap-2">
          <span className="text-body-small font-semibold text-fg">{p.search}</span>
          <input
            type="search"
            name="q"
            defaultValue={q}
            className="min-h-touch w-72 max-w-full rounded-sm border border-control-border bg-card px-4 text-body text-fg focus:border-focus focus:outline-2 focus:-outline-offset-1 focus:outline-focus"
          />
        </label>
        <button
          type="submit"
          className="min-h-touch rounded-sm border-[1.5px] border-action px-5 text-button font-semibold text-action hover:bg-info-tint focus-visible:outline-2 focus-visible:outline-focus"
        >
          {p.searchButton}
        </button>
      </form>

      <DataTable<AdminProductListItem>
        caption={p.tableCaption}
        rows={data.items}
        rowKey={(r) => r.id}
        empty={p.empty}
        columns={[
          {
            key: "photo",
            header: p.photo,
            render: (r) => {
              const img = productImage(r.imageUrl, r.name);
              return img ? (
                <Image
                  src={img.src}
                  alt={img.alt}
                  width={80}
                  height={80}
                  sizes="80px"
                  className="size-20 rounded-sm border border-hairline bg-card object-contain"
                />
              ) : (
                <span className="grid size-20 place-items-center rounded-sm border border-dashed border-control-border text-center text-caption text-fg-muted">
                  {p.noPhoto}
                </span>
              );
            },
          },
          {
            key: "product",
            header: p.product,
            render: (r) => (
              <div className="flex flex-col gap-1">
                <Link href={`/admin/products/${r.id}`} className="font-semibold text-action underline-offset-4 hover:underline">
                  {r.name}
                </Link>
                <span className="text-caption text-fg-muted">
                  {r.unit}
                  {r.sizeCount > 0 && ` ${fill(p.otherSizes, { count: r.sizeCount })}`} · {categoryName.get(r.categoryId) ?? "—"}
                </span>
                <span className="flex flex-wrap gap-1">
                  {!r.active && <Tag tone="neutral" icon="cross" label={p.hidden} />}
                  <Tag tone={r.inStock ? "success" : "warning"} icon={r.inStock ? "check" : "alert"} label={r.inStock ? p.inStock : p.outOfStock} />
                </span>
              </div>
            ),
          },
          { key: "price", header: p.price, align: "end", hideBelowTablet: true, render: (r) => <Price amount={r.priceRwf} /> },
          {
            key: "upload",
            header: p.upload,
            render: (r) => <ProductPhotoForm productId={r.id} name={r.name} hasPhoto={productImage(r.imageUrl, r.name) !== undefined} />,
          },
        ]}
      />

      {last > 1 && (
        <nav aria-label={p.tableCaption} className="flex items-center gap-4">
          {page > 1 && (
            <Link href={link(page - 1)} className="inline-flex min-h-touch items-center gap-1 text-body-small font-semibold text-action hover:underline">
              <UiIcon name="chevron-left" className="size-5" />
              {p.previous}
            </Link>
          )}
          {page < last && (
            <Link href={link(page + 1)} className="inline-flex min-h-touch items-center gap-1 text-body-small font-semibold text-action hover:underline">
              {p.more}
              <UiIcon name="chevron-right" className="size-5" />
            </Link>
          )}
        </nav>
      )}
    </>
  );
}
