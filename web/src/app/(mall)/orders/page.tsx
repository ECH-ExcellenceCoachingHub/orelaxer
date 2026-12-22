import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Button, EmptyState, Price, Skeleton, UiIcon } from "@/components/orx";
import { OrderChips } from "@/components/mall/OrderChips";
import { SignOutButton } from "@/components/mall/OrderActions";
import { SignInPrompt } from "@/components/mall/SignInPrompt";
import { getMe, getOrders } from "@/lib/mall/account";
import { fill, formatDateTime, mallText } from "@/lib/mall/text";

const t = mallText();

export const metadata: Metadata = { title: t.orders.title, robots: { index: false } };

/** WEB-020 order history. */
export default function OrdersPage() {
  return (
    <Suspense fallback={<OrdersSkeleton />}>
      <OrdersBody />
    </Suspense>
  );
}

async function OrdersBody() {
  const [me, orders] = await Promise.all([getMe(), getOrders()]);
  if (!me || !orders) {
    return (
      <div className="flex flex-col gap-6">
        <h1 className="text-headline font-semibold text-fg">{t.orders.title}</h1>
        <SignInPrompt next="/orders" title={t.orders.title} hint={t.basket.signedOutHint} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-headline font-semibold text-fg">{t.orders.title}</h1>
          <p className="text-body-small text-fg-muted">{fill(t.orders.signedInAs, { name: me.name ?? me.phone })}</p>
        </div>
        <SignOutButton />
      </header>
      {orders.length === 0 ? (
        <EmptyState title={t.orders.empty} action={<Button href="/shop">{t.basket.startShopping}</Button>}>
          {t.orders.emptyHint}
        </EmptyState>
      ) : (
        <ul className="flex flex-col gap-3">
          {orders.map((o) => (
            <li key={o.id}>
              <Link
                href={`/orders/${o.id}`}
                className="flex flex-col gap-3 rounded-md border border-hairline bg-card p-4 hover:border-control-border focus-visible:outline-2 focus-visible:outline-focus sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex flex-col gap-2">
                  <p className="text-subtitle font-semibold text-fg">
                    {o.number}
                    <span className="sr-only">, {t.orders.view}</span>
                  </p>
                  <p className="text-caption text-fg-muted">
                    {fill(t.orders.placedOn, { date: formatDateTime(o.createdAt) })} · {fill(t.checkout.items, { count: o.lines.reduce((n, l) => n + l.quantity, 0) })}
                  </p>
                  <OrderChips order={o} />
                </div>
                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <Price amount={o.totalRwf} />
                  <UiIcon name="chevron-right" className="size-5 text-fg-muted" />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function OrdersSkeleton() {
  return (
    <div className="flex flex-col gap-3" aria-busy="true">
      <Skeleton className="h-9 w-48" />
      {Array.from({ length: 3 }, (_, i) => (
        <Skeleton key={i} className="h-28 w-full rounded-md" />
      ))}
    </div>
  );
}
