import type { Metadata } from "next";
import { Suspense } from "react";
import { Section } from "@/components/admin/fields";
import { ZoneForm } from "@/components/admin/ZoneForm";
import { Button, EmptyState, Skeleton } from "@/components/orx";
import { getAdminZones } from "@/lib/mall/account";
import { adminText, weekdayName } from "@/lib/mall/text";

const t = adminText();
const WEEK = [1, 2, 3, 4, 5, 6, 7].map((value) => ({ value, label: weekdayName(value) }));

export const metadata: Metadata = { title: t.zones.edit };

export default function ZonePage({ params }: PageProps<"/admin/zones/[id]">) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full rounded-md" />}>
      <ZoneBody params={params} />
    </Suspense>
  );
}

async function ZoneBody({ params }: Pick<PageProps<"/admin/zones/[id]">, "params">) {
  const [{ id }, zones] = await Promise.all([params, getAdminZones()]);
  if (!zones) return null;
  const zone = zones.find((z) => z.id === id);
  if (!zone) {
    return <EmptyState title={t.zones.notFound} action={<Button href="/admin/zones">{t.zones.back}</Button>} />;
  }
  return (
    <>
      <Button href="/admin/zones" variant="tertiary" icon="chevron-left" className="self-start">
        {t.zones.back}
      </Button>
      <h1 className="text-headline font-semibold text-fg">{zone.name}</h1>
      <Section title={t.zones.edit}>
        <ZoneForm key={zone.id} zone={zone} days={WEEK} t={t} />
      </Section>
    </>
  );
}
