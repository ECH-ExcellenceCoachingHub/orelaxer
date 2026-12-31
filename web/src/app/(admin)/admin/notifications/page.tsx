import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Banner, DataTable, Skeleton } from "@/components/orx";
import { getAdminAnnouncements } from "@/lib/mall/account";
import { adminText } from "@/lib/mall/text";
import type { Announcement } from "@/lib/mall/types";

const t = adminText();
const n = t.notifications;
const SENT = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Kigali" });

export const metadata: Metadata = { title: n.title };

/** Every new-product announcement sent to customers. */
export default function NotificationsPage() {
  return (
    <>
      <header className="flex flex-col gap-1">
        <h1 className="text-headline font-semibold text-fg">{n.title}</h1>
        <p className="text-body-small text-fg-muted">{n.intro}</p>
      </header>
      <Banner tone="info" title={n.setupTitle}>
        {n.setupBody}
      </Banner>
      <Suspense fallback={<Skeleton className="h-64 w-full rounded-md" />}>
        <NotificationsBody />
      </Suspense>
    </>
  );
}

async function NotificationsBody() {
  const sent = await getAdminAnnouncements();
  if (!sent) return null;
  return (
    <DataTable<Announcement>
      caption={n.tableCaption}
      rows={sent}
      rowKey={(r) => r.id}
      empty={n.empty}
      columns={[
        { key: "when", header: n.when, render: (r) => <time dateTime={r.createdAt}>{SENT.format(new Date(r.createdAt))}</time> },
        {
          key: "product",
          header: n.product,
          render: (r) =>
            r.productId ? (
              <Link href={`/admin/products/${r.productId}`} className="font-semibold text-action underline-offset-4 hover:underline">
                {r.productName ?? n.product}
              </Link>
            ) : (
              "—"
            ),
        },
        {
          key: "message",
          header: n.message,
          render: (r) => (
            <span className="flex flex-col gap-0.5">
              <span className="font-semibold text-fg">{r.title}</span>
              <span className="text-caption text-fg-muted">{r.body}</span>
            </span>
          ),
        },
        { key: "by", header: n.by, hideBelowTablet: true, render: (r) => <span className="text-fg-muted">{r.sentBy ?? "—"}</span> },
      ]}
    />
  );
}
