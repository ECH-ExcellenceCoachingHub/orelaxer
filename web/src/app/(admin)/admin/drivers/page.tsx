import type { Metadata } from "next";
import { Suspense } from "react";
import { ConfirmAction } from "@/components/admin/ConfirmAction";
import { DriverForm } from "@/components/admin/DriverForm";
import { Section } from "@/components/admin/fields";
import { DataTable, Skeleton, Tag } from "@/components/orx";
import { removeDriver } from "@/lib/admin/actions";
import { getDrivers } from "@/lib/mall/account";
import { adminText, fill, localPhone } from "@/lib/mall/text";
import type { AdminDriver } from "@/lib/mall/types";

const t = adminText();
const d = t.drivers;

export const metadata: Metadata = { title: d.title };

/** ADM-031: who can use the driver app. */
export default function DriversPage() {
  return (
    <>
      <header className="flex flex-col gap-1">
        <h1 className="text-headline font-semibold text-fg">{d.title}</h1>
        <p className="text-body-small text-fg-muted">{d.intro}</p>
      </header>
      <Suspense fallback={<Skeleton className="h-48 w-full rounded-md" />}>
        <Drivers />
      </Suspense>
      <Section title={d.add}>
        <DriverForm />
      </Section>
    </>
  );
}

async function Drivers() {
  const drivers = await getDrivers();
  if (!drivers) return null;
  return (
    <DataTable<AdminDriver>
      caption={d.tableCaption}
      rows={drivers}
      rowKey={(r) => r.id}
      empty={d.empty}
      columns={[
        {
          key: "name",
          header: d.name,
          render: (r) => (
            <div className="flex flex-col">
              <span className="font-semibold">{r.name ?? "—"}</span>
              <span className="text-caption text-fg-muted tabular-nums">{localPhone(r.phone)}</span>
            </div>
          ),
        },
        {
          key: "runs",
          header: d.runsToday,
          align: "end",
          render: (r) => r.runsToday,
        },
        {
          key: "status",
          header: d.status,
          hideBelowTablet: true,
          render: (r) => <Tag tone={r.onTrip ? "info" : "neutral"} icon={r.onTrip ? "truck" : "dot"} label={r.onTrip ? d.onTrip : d.free} />,
        },
        {
          key: "remove",
          header: "",
          align: "end",
          render: (r) =>
            r.onTrip ? null : (
              <ConfirmAction
                label={d.remove}
                question={fill(d.removeConfirm, {
                  name: r.name ?? localPhone(r.phone),
                })}
                confirmLabel={d.remove}
                keepLabel={t.zones.cancel}
                action={removeDriver.bind(null, r.id)}
              />
            ),
        },
      ]}
    />
  );
}
