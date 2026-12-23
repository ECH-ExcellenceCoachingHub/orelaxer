import type { Metadata } from "next";
import { Suspense } from "react";
import { Section } from "@/components/admin/fields";
import { CategoryForm } from "@/components/admin/CategoryForm";
import { Button, EmptyState, Skeleton } from "@/components/orx";
import { getAdminCategories } from "@/lib/mall/account";
import { adminText } from "@/lib/mall/text";

const t = adminText();
const c = t.categories;

export const metadata: Metadata = { title: c.edit };

export default function CategoryPage({ params }: PageProps<"/admin/categories/[id]">) {
  return (
    <>
      <Button href="/admin/categories" variant="tertiary" icon="chevron-left" className="self-start">
        {c.back}
      </Button>
      <Suspense fallback={<Skeleton className="h-64 w-full rounded-md" />}>
        <CategoryBody params={params} />
      </Suspense>
    </>
  );
}

async function CategoryBody({ params }: Pick<PageProps<"/admin/categories/[id]">, "params">) {
  const [{ id }, categories] = await Promise.all([params, getAdminCategories()]);
  if (!categories) return null;
  const category = categories.find((x) => x.id === id);
  if (!category) return <EmptyState title={c.notFound} action={<Button href="/admin/categories">{c.back}</Button>} />;
  return (
    <>
      <h1 className="text-headline font-semibold text-fg">{category.name}</h1>
      <Section title={c.edit}>
        <CategoryForm key={category.id} category={category} t={t} />
      </Section>
    </>
  );
}
