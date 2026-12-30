import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { DataTable, Price, Skeleton, StatusChip } from "@/components/orx";
import { ORDER_STATUSES } from "@/design-tokens/statuses";
import { getAdminWebOrders } from "@/lib/mall/account";
import { adminText, fill, formatDateTime, localPhone, pageNumber } from "@/lib/mall/text";
import type { WebOrder } from "@/lib/mall/types";
import { cn } from "@/lib/cn";

const t = adminText();
const w = t.webOrders;

export const metadata: Metadata = { title: w.title };

const FILTERS = [{ id: "", label: w.all }, ...ORDER_STATUSES.map((s) => ({ id: s.id as string, label: s.label }))];

/** Orders sent from the website by WhatsApp or email, without an account. */
export default function WebOrdersAdmin({ searchParams }: PageProps<"/admin/web-orders">) {
  return (
    <>
      <header className="flex flex-col gap-1">
        <h1 className="text-headline font-semibold text-fg">{w.title}</h1>
        <p className="text-body-small text-fg-muted">{w.intro}</p>
      </header>
      <Suspense fallback={<Skeleton className="h-64 w-full rounded-md" />}>
        <Body searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Body({ searchParams }: Pick<PageProps<"/admin/web-orders">, "searchParams">) {
  const params = await searchParams;
  const status = FILTERS.find((f) => f.id === params.status)?.id ?? "";
  const page = pageNumber(params.page);
  const data = await getAdminWebOrders(status || undefined, page);
  if (!data) return null;
  const link = (s: string, p = 1) => `/admin/web-orders?${new URLSearchParams({ ...(s ? { status: s } : {}), ...(p > 1 ? { page: String(p) } : {}) })}`;
  const pages = Math.max(1, Math.ceil(data.total / data.pageSize));
  const pagerLink = "inline-flex min-h-touch items-center rounded-full border border-control-border px-4 text-button text-action hover:bg-info-tint";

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
      <DataTable<WebOrder>
        caption={w.tableCaption}
        rows={data.items}
        rowKey={(o) => o.id}
        empty={w.empty}
        columns={[
          {
            key: "number",
            header: w.number,
            render: (o) => (
              <div className="flex flex-col gap-1">
                <Link href={`/admin/web-orders/${o.id}`} className="font-semibold text-action underline-offset-4 hover:underline tabular-nums">
                  {o.number}
                </Link>
                <StatusChip kind="order" status={o.status} />
              </div>
            ),
          },
          {
            key: "customer",
            header: w.customer,
            render: (o) => (
              <div className="flex flex-col">
                <span className="font-semibold">{o.customerName}</span>
                <span className="text-caption text-fg-muted tabular-nums">{localPhone(o.phone)}</span>
              </div>
            ),
          },
          {
            key: "items",
            header: w.items,
            hideBelowTablet: true,
            render: (o) => (
              <div className="flex flex-col">
                <span>{fill(w.itemCount, { count: o.lines.reduce((n, l) => n + l.quantity, 0) })}</span>
                <span className="line-clamp-2 text-caption text-fg-muted">{o.lines.map((l) => `${l.quantity} × ${l.productName} (${l.unit})`).join(", ")}</span>
              </div>
            ),
          },
          {
            key: "received",
            header: w.received,
            hideBelowTablet: true,
            render: (o) => (
              <div className="flex flex-col">
                <span>{formatDateTime(o.createdAt)}</span>
                <span className="text-caption text-fg-muted">{w.channel[o.channel]}</span>
              </div>
            ),
          },
          { key: "total", header: w.total, align: "end", render: (o) => <Price amount={o.totalRwf} /> },
        ]}
      />
      {pages > 1 && (
        <nav aria-label={fill(w.page, { page, pages })} className="flex items-center justify-between gap-4">
          {page > 1 ? <Link href={link(status, page - 1)} className={pagerLink}>{w.previous}</Link> : <span />}
          <p className="text-body-small text-fg-muted">{fill(w.page, { page, pages })}</p>
          {page < pages ? <Link href={link(status, page + 1)} className={pagerLink}>{w.next}</Link> : <span />}
        </nav>
      )}
    </>
  );
}
