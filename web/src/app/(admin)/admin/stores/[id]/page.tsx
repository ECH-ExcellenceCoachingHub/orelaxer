import type { Metadata } from "next";
import { Suspense } from "react";
import { Section } from "@/components/admin/fields";
import { StoreForm } from "@/components/admin/StoreForm";
import { StoreImageForm } from "@/components/admin/StoreImageForm";
import { Banner, Button, EmptyState, Skeleton } from "@/components/orx";
import { getAdminSuppliers } from "@/lib/mall/account";
import { adminText } from "@/lib/mall/text";

const t = adminText();
const s = t.stores;

export const metadata: Metadata = { title: s.edit };

export default function StorePage({ params, searchParams }: PageProps<"/admin/stores/[id]">) {
  return (
    <>
      <Button href="/admin/stores" variant="tertiary" icon="chevron-left" className="self-start">
        {s.back}
      </Button>
      <Suspense fallback={<Skeleton className="h-96 w-full rounded-md" />}>
        <StoreBody params={params} searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function StoreBody({ params, searchParams }: PageProps<"/admin/stores/[id]">) {
  const [{ id }, sp, stores] = await Promise.all([params, searchParams, getAdminSuppliers()]);
  if (!stores) return null;
  const store = stores.find((x) => x.id === id);
  if (!store) return <EmptyState title={s.notFound} action={<Button href="/admin/stores">{s.back}</Button>} />;
  return (
    <>
      <h1 className="text-headline font-semibold text-fg">{store.name}</h1>
      {sp.added && (
        <div role="status">
          <Banner tone="success">{s.created}</Banner>
        </div>
      )}
      <Section title={s.imagesSection}>
        <div className="grid gap-8 md:grid-cols-[auto_1fr]">
          <StoreImageForm storeId={store.id} storeName={store.name} image="logo" url={store.logoUrl} />
          <StoreImageForm storeId={store.id} storeName={store.name} image="cover" url={store.coverUrl} />
        </div>
      </Section>
      <Section title={s.edit}>
        <StoreForm key={store.id} store={store} t={t} />
      </Section>
    </>
  );
}
