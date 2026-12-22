import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Banner, Button, EmptyState, Price, Skeleton, UiIcon } from "@/components/orx";
import { OrderChips } from "@/components/mall/OrderChips";
import { CancelOrder } from "@/components/mall/OrderActions";
import { OrderTracking } from "@/components/mall/OrderTracking";
import { PaymentPanel } from "@/components/mall/PaymentPanel";
import { SignInPrompt } from "@/components/mall/SignInPrompt";
import { getMe, getOrder, getTracking } from "@/lib/mall/account";
import { OPEN_PAYMENT_STATES } from "@/lib/mall/types";
import { fill, formatDateTime, formatDay, localPhone, mallText } from "@/lib/mall/text";
import { formatRwf } from "@/lib/money";

const t = mallText();

export const metadata: Metadata = { title: t.orders.title, robots: { index: false } };

/** Order details with its payment step (WEB-006, SH-018 to SH-025) and delivery tracking (WEB-008). */
export default function OrderPage(props: PageProps<"/orders/[id]">) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full rounded-md" />}>
      <OrderBody {...props} />
    </Suspense>
  );
}

async function OrderBody({ params }: PageProps<"/orders/[id]">) {
  const { id } = await params;
  const [order, me] = await Promise.all([getOrder(id), getMe()]);
  if (order === undefined || !me) return <SignInPrompt next={`/orders/${id}`} title={t.orders.title} hint={t.basket.signedOutHint} />;
  if (order === null) {
    return (
      <EmptyState icon="search" title={t.orders.notFound} action={<Button href="/orders" variant="secondary">{t.orders.back}</Button>}>
        {t.orders.notFoundHint}
      </EmptyState>
    );
  }

  const cancelled = order.status === "cancelled";
  const canPay = !cancelled && (order.paymentStatus === "pending" || OPEN_PAYMENT_STATES.includes(order.paymentStatus));
  const canCancel = order.status === "placed" && OPEN_PAYMENT_STATES.includes(order.paymentStatus);
  const tracking = !cancelled && order.paymentStatus === "paid" ? await getTracking(order.id) : null;

  return (
    <article className="flex flex-col gap-6">
      <Link href="/orders" className="inline-flex min-h-touch items-center gap-1 self-start text-body-small font-semibold text-action hover:underline">
        <UiIcon name="chevron-left" className="size-5" />
        {t.orders.back}
      </Link>
      <header className="flex flex-col gap-2">
        <h1 className="text-headline font-semibold text-fg">{order.number}</h1>
        <p className="text-body-small text-fg-muted">
          {fill(t.orders.placedOn, { date: formatDateTime(order.createdAt) })}
          {order.deliveryDate && <> · {fill(t.orders.deliveryOn, { date: formatDay(order.deliveryDate, true) })}</>}
        </p>
        <OrderChips order={order} />
      </header>

      <div className="grid gap-8 lg:grid-cols-[1fr_24rem] lg:items-start">
        <div className="flex flex-col gap-6">
          {cancelled && <Banner tone="info">{t.orders.cancelled}</Banner>}
          {order.paymentStatus === "paid" && !tracking && (
            <Banner tone="success" title={t.pay.paidTitle}>
              {t.pay.paidBody}
            </Banner>
          )}
          {tracking && <OrderTracking tracking={tracking} />}
          {(order.paymentStatus === "refunded" || order.paymentStatus === "partially_refunded") && <Banner tone="info">{t.pay.refundedTitle}</Banner>}

          {canPay && (
            <section aria-labelledby="pay-h" className="flex flex-col gap-4 rounded-md border border-hairline bg-card p-5">
              <div className="flex items-baseline justify-between gap-4">
                <h2 id="pay-h" className="text-title font-semibold text-fg">
                  {t.pay.title}
                </h2>
                <Price amount={order.totalRwf} />
              </div>
              <PaymentPanel
                orderId={order.id}
                amount={order.totalRwf}
                paymentStatus={order.paymentStatus as "unpaid" | "pending" | "failed" | "expired"}
                latest={order.payments[0] ?? null}
                phone={localPhone(me.phone)}
              />
            </section>
          )}

          <section aria-labelledby="items-h" className="flex flex-col gap-3">
            <h2 id="items-h" className="text-title font-semibold text-fg">
              {t.orders.items}
            </h2>
            <ul className="border-t border-hairline">
              {order.lines.map((l) => (
                <li key={l.productId} className="flex items-start justify-between gap-4 border-b border-hairline py-3">
                  <div>
                    <p className="text-body-small font-semibold text-fg">{l.productName}</p>
                    <p className="text-caption text-fg-muted tabular-nums">
                      {l.unit} · {l.quantity} × {formatRwf(l.unitPriceRwf)}
                    </p>
                  </div>
                  <span className="text-body-small font-semibold text-fg tabular-nums">{formatRwf(l.lineTotalRwf)}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="flex flex-col gap-5 rounded-md border border-hairline bg-card p-5">
          <dl className="flex flex-col gap-3 text-body-small">
            <div>
              <dt className="font-semibold text-fg">{t.orders.deliverTo}</dt>
              <dd className="text-fg-muted">
                {order.address}
                <br />
                {order.zoneName}
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-fg">{t.orders.contact}</dt>
              <dd className="text-fg-muted tabular-nums">{localPhone(order.contactPhone)}</dd>
            </div>
            {order.note && (
              <div>
                <dt className="font-semibold text-fg">{t.orders.note}</dt>
                <dd className="text-fg-muted">{order.note}</dd>
              </div>
            )}
          </dl>
          <dl className="flex flex-col gap-2 border-t border-hairline pt-4 text-body">
            <div className="flex justify-between gap-4">
              <dt className="text-fg-muted">{t.orders.subtotal}</dt>
              <dd className="tabular-nums">{formatRwf(order.subtotalRwf)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-fg-muted">{fill(t.orders.deliveryFee, { zone: order.zoneName })}</dt>
              <dd className="tabular-nums">{formatRwf(order.deliveryFeeRwf)}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-t border-hairline pt-3">
              <dt className="text-subtitle font-semibold">{t.orders.total}</dt>
              <dd>
                <Price amount={order.totalRwf} />
              </dd>
            </div>
          </dl>
          {canCancel && <CancelOrder orderId={order.id} />}
        </aside>
      </div>
    </article>
  );
}
