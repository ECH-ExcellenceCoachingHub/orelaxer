import type { Metadata } from "next";
import { Suspense } from "react";
import { Section } from "@/components/admin/fields";
import { ProductForm } from "@/components/admin/ProductForm";
import { Banner, Button, Skeleton } from "@/components/orx";
import { getAdminCategories, getAdminSuppliers } from "@/lib/mall/account";
import { adminText } from "@/lib/mall/text";

const t = adminText();

export const metadata: Metadata = { title: t.products.add };

export default function NewProductPage() {
  return (
    <>
      <Button href="/admin/products" variant="tertiary" icon="chevron-left" className="self-start">
        {t.products.back}
      </Button>
      <header className="flex flex-col gap-1">
        <h1 className="text-headline font-semibold text-fg">{t.products.add}</h1>
        <p className="text-body-small text-fg-muted">{t.products.addIntro}</p>
      </header>
      <Suspense fallback={<Skeleton className="h-96 w-full rounded-md" />}>
        <NewProduct />
      </Suspense>
    </>
  );
}

async function NewProduct() {
  const [categories, suppliers] = await Promise.all([getAdminCategories(), getAdminSuppliers()]);
  if (!categories || !suppliers) return null;
  if (suppliers.length === 0) return <Banner tone="warning">{t.products.noSuppliers}</Banner>;
  return (
    <Section title={t.products.details}>
      <ProductForm product={null} categories={categories} suppliers={suppliers} t={t} />
    </Section>
  );
}
