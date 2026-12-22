import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Section } from "@/components/admin/fields";
import { ZoneForm } from "@/components/admin/ZoneForm";
import { Banner, DataTable, Price, Skeleton, Tag } from "@/components/orx";
import { getAdminZones } from "@/lib/mall/account";
import { adminText, weekdayName } from "@/lib/mall/text";
import type { AdminZone } from "@/lib/mall/types";

const t = adminText();

export const metadata: Metadata = { title: t.zones.title };

const WEEK = [1, 2, 3, 4, 5, 6, 7].map((value) => ({ value, label: weekdayName(value) }));

/** ADM-027 delivery zones: fees and delivery days. */
export default function ZonesPage({ searchParams }: PageProps<"/admin/zones">) {
  return (
    <>
      <header className="flex flex-col gap-1">
        <h1 className="text-headline font-semibold text-fg">{t.zones.title}</h1>
        <p className="text-body-small text-fg-muted">{t.zones.intro}</p>
      </header>
      <Suspense fallback={<Skeleton className="h-64 w-full rounded-md" />}>
        <ZonesBody searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function ZonesBody({ searchParams }: Pick<PageProps<"/admin/zones">, "searchParams">) {
  const [zones, params] = await Promise.all([getAdminZones(), searchParams]);
  if (!zones) return null;
  return (
    <>
      {params.added && (
        <div role="status">
          <Banner tone="success">{t.zones.created}</Banner>
        </div>
      )}
      <DataTable<AdminZone>
        caption={t.zones.tableCaption}
        rows={zones}
        rowKey={(z) => z.id}
        empty={t.zones.empty}
        columns={[
          {
            key: "name",
            header: t.zones.name,
            render: (z) => (
              <Link href={`/admin/zones/${z.id}`} className="font-semibold text-action underline-offset-4 hover:underline">
                {z.name}
              </Link>
            ),
          },
          { key: "fee", header: t.zones.fee, align: "end", render: (z) => <Price amount={z.feeRwf} /> },
          {
            key: "days",
            header: t.zones.days,
            render: (z) => (z.deliveryDays.length ? z.deliveryDays.map((d) => weekdayName(d).slice(0, 3)).join(", ") : <span className="text-fg-muted">{t.zones.noDays}</span>),
          },
          {
            key: "status",
            header: t.zones.status,
            hideBelowTablet: true,
            render: (z) => (z.active ? <Tag tone="success" icon="check" label={t.zones.on} /> : <Tag tone="neutral" icon="cross" label={t.zones.off} />),
          },
        ]}
      />
      <Section title={t.zones.add}>
        <ZoneForm zone={null} days={WEEK} t={t} />
      </Section>
    </>
  );
}
