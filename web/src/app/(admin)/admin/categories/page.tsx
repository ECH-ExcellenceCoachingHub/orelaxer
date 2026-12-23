import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Section } from "@/components/admin/fields";
import { CategoryForm } from "@/components/admin/CategoryForm";
import { Banner, DataTable, Skeleton, Tag } from "@/components/orx";
import { getAdminCategories } from "@/lib/mall/account";
import { adminText } from "@/lib/mall/text";
import type { AdminCategory } from "@/lib/mall/types";

const t = adminText();
const c = t.categories;

export const metadata: Metadata = { title: c.title };

/** The shop's departments. */
export default function CategoriesPage({ searchParams }: PageProps<"/admin/categories">) {
  return (
    <>
      <header className="flex flex-col gap-1">
        <h1 className="text-headline font-semibold text-fg">{c.title}</h1>
        <p className="text-body-small text-fg-muted">{c.intro}</p>
      </header>
      <Suspense fallback={<Skeleton className="h-64 w-full rounded-md" />}>
        <CategoriesBody searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function CategoriesBody({ searchParams }: Pick<PageProps<"/admin/categories">, "searchParams">) {
  const [categories, params] = await Promise.all([getAdminCategories(), searchParams]);
  if (!categories) return null;
  return (
    <>
      {params.added && (
        <div role="status">
          <Banner tone="success">{c.created}</Banner>
        </div>
      )}
      <DataTable<AdminCategory>
        caption={c.tableCaption}
        rows={categories}
        rowKey={(r) => r.id}
        empty={c.empty}
        columns={[
          {
            key: "name",
            header: c.name,
            render: (r) => (
              <Link href={`/admin/categories/${r.id}`} className="font-semibold text-action underline-offset-4 hover:underline">
                {r.name}
              </Link>
            ),
          },
          { key: "slug", header: c.slug, hideBelowTablet: true, render: (r) => <span className="text-fg-muted">{r.slug}</span> },
          { key: "order", header: c.sortOrder, align: "end", hideBelowTablet: true, render: (r) => r.sortOrder },
          {
            key: "status",
            header: c.status,
            render: (r) => (r.active ? <Tag tone="success" icon="check" label={c.on} /> : <Tag tone="neutral" icon="cross" label={c.off} />),
          },
        ]}
      />
      <Section title={c.add}>
        <CategoryForm category={null} t={t} />
      </Section>
    </>
  );
}
