import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Section } from "@/components/admin/fields";
import { StoreForm } from "@/components/admin/StoreForm";
import { DataTable, Skeleton, Tag } from "@/components/orx";
import { getAdminSuppliers } from "@/lib/mall/account";
import { adminText } from "@/lib/mall/text";
import type { AdminSupplier } from "@/lib/mall/types";

const t = adminText();
const s = t.stores;

export const metadata: Metadata = { title: s.title };

/** The stores that provide the goods; customers see the shown ones in the app. */
export default function StoresPage() {
  return (
    <>
      <header className="flex flex-col gap-1">
        <h1 className="text-headline font-semibold text-fg">{s.title}</h1>
        <p className="text-body-small text-fg-muted">{s.intro}</p>
      </header>
      <Suspense fallback={<Skeleton className="h-64 w-full rounded-md" />}>
        <StoresBody />
      </Suspense>
    </>
  );
}

async function StoresBody() {
  const stores = await getAdminSuppliers();
  if (!stores) return null;
  return (
    <>
      <DataTable<AdminSupplier>
        caption={s.tableCaption}
        rows={stores}
        rowKey={(r) => r.id}
        empty={s.empty}
        columns={[
          {
            key: "name",
            header: s.name,
            render: (r) => (
              <Link href={`/admin/stores/${r.id}`} className="font-semibold text-action underline-offset-4 hover:underline">
                {r.name}
              </Link>
            ),
          },
          { key: "area", header: s.area, hideBelowTablet: true, render: (r) => <span className="text-fg-muted">{r.area ?? "—"}</span> },
          { key: "products", header: s.products, align: "end", render: (r) => r.productCount },
          {
            key: "status",
            header: s.status,
            render: (r) => (r.active ? <Tag tone="success" icon="check" label={s.on} /> : <Tag tone="neutral" icon="cross" label={s.off} />),
          },
        ]}
      />
      <Section title={s.add}>
        <StoreForm store={null} t={t} />
      </Section>
    </>
  );
}
