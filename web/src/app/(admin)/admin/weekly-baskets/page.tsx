import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { RunRecurringButton } from "@/components/admin/RunRecurringButton";
import { DataTable, Price, Skeleton, StatusChip } from "@/components/orx";
import { getAdminRecurring } from "@/lib/mall/account";
import { adminText, fill, formatDateTime, formatDay, localPhone, pageNumber, weekdayName } from "@/lib/mall/text";
import type { AdminRecurringBasket } from "@/lib/mall/types";
import { cn } from "@/lib/cn";

const t = adminText();
const w = t.weekly;

export const metadata: Metadata = { title: w.title };

const FILTERS = [
  { id: "", label: w.all },
  { id: "active", label: "Active" },
  { id: "paused", label: "Paused" },
  { id: "cancelled", label: "Cancelled" },
] as const;

/** ADM-014 weekly baskets: next deliveries, deadlines and the last order's payment. */
export default function WeeklyBasketsAdmin({ searchParams }: PageProps<"/admin/weekly-baskets">) {
  return (
    <>
      <header className="flex flex-col gap-1">
        <h1 className="text-headline font-semibold text-fg">{w.title}</h1>
        <p className="text-body-small text-fg-muted">{w.intro}</p>
      </header>
      <RunRecurringButton label={w.run} hint={w.runHint} done={w.ran} />
      <Suspense fallback={<Skeleton className="h-64 w-full rounded-md" />}>
        <Body searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Body({ searchParams }: Pick<PageProps<"/admin/weekly-baskets">, "searchParams">) {
  const params = await searchParams;
  const status = FILTERS.find((f) => f.id === params.status)?.id ?? "";
  const page = pageNumber(params.page);
  const rows = await getAdminRecurring(status || undefined, page);
  if (!rows) return null;
  const link = (s: string, p = 1) => `/admin/weekly-baskets?${new URLSearchParams({ ...(s ? { status: s } : {}), ...(p > 1 ? { page: String(p) } : {}) })}`;

  return (
    <>
      <nav aria-label={w.filter} className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <Link
            key={f.id}
            href={link(f.id)}
            aria-current={f.id === status ? "page" : undefined}
            className={cn(
              "flex min-h-touch items-center rounded-full border px-4 text-body-small focus-visible:outline-2 focus-visible:outline-focus",
              f.id === status ? "border-action bg-info-tint font-semibold text-action" : "border-control-border bg-card text-fg hover:bg-mist-white",
            )}
          >
            {f.label}
          </Link>
        ))}
      </nav>
      <DataTable<AdminRecurringBasket>
        caption={w.tableCaption}
        rows={rows}
        rowKey={(b) => b.id}
        empty={w.empty}
        columns={[
          {
            key: "customer",
            header: w.customer,
            render: (b) => (
              <div className="flex flex-col">
                <span className="font-semibold">{b.customer.name ?? "—"}</span>
                <span className="text-caption text-fg-muted tabular-nums">{localPhone(b.customer.phone)}</span>
              </div>
            ),
          },
          {
            key: "basket",
            header: w.basket,
            render: (b) => (
              <div className="flex flex-col gap-1">
                <span>{b.name}</span>
                <StatusChip kind="recurring" status={b.status} />
              </div>
            ),
          },
          {
            key: "schedule",
            header: w.schedule,
            hideBelowTablet: true,
            render: (b) => (
              <div className="flex flex-col">
                <span>{t.frequency[b.frequency]}</span>
                <span className="text-caption text-fg-muted">
                  {weekdayName(b.deliveryDay)} · {b.zone.name}
                </span>
              </div>
            ),
          },
          {
            key: "next",
            header: w.next,
            render: (b) =>
              b.next ? (
                <div className="flex flex-col">
                  <span>{formatDay(b.next.deliveryDate)}</span>
                  <span className="text-caption text-fg-muted">{fill(w.deadline, { date: formatDateTime(b.next.cutoffAt) })}</span>
                </div>
              ) : (
                <span className="text-fg-muted">{w.none}</span>
              ),
          },
          {
            key: "estimate",
            header: w.estimate,
            align: "end",
            hideBelowTablet: true,
            render: (b) => (b.next ? <Price amount={b.next.estimate.totalRwf} /> : "—"),
          },
          {
            key: "last",
            header: w.lastOrder,
            render: (b) => {
              const last = b.past.find((d) => d.order)?.order;
              return last ? (
                <div className="flex flex-col gap-1">
                  <span className="tabular-nums">{last.number}</span>
                  <StatusChip kind="payment" status={last.paymentStatus} />
                </div>
              ) : (
                <span className="text-fg-muted">{w.none}</span>
              );
            },
          },
        ]}
      />
      <nav className="flex justify-between gap-3" aria-label={w.tableCaption}>
        {page > 1 ? (
          <Link href={link(status, page - 1)} className="text-body-small font-semibold text-action underline-offset-4 hover:underline">
            {w.previous}
          </Link>
        ) : (
          <span />
        )}
        {rows.length === 50 && (
          <Link href={link(status, page + 1)} className="text-body-small font-semibold text-action underline-offset-4 hover:underline">
            {w.more}
          </Link>
        )}
      </nav>
    </>
  );
}
