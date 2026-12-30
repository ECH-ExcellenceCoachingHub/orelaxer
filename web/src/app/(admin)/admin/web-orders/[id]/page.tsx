import type { Metadata } from "next";
import { Suspense } from "react";
import { Section } from "@/components/admin/fields";
import { WebOrderForm } from "@/components/admin/WebOrderForm";
import { BasketLine, Button, EmptyState, Price, Skeleton, StatusChip } from "@/components/orx";
import { getAdminWebOrder } from "@/lib/mall/account";
import { adminText, fill, formatDateTime, localPhone } from "@/lib/mall/text";
import { formatRwf } from "@/lib/money";

const t = adminText();
const w = t.webOrders;

export const metadata: Metadata = { title: w.title };

export default function WebOrderPage({ params }: PageProps<"/admin/web-orders/[id]">) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full rounded-md" />}>
      <Body params={params} />
    </Suspense>
  );
}

async function Body({ params }: Pick<PageProps<"/admin/web-orders/[id]">, "params">) {
  const { id } = await params;
  const order = await getAdminWebOrder(id);
  if (order === undefined) return null;
  if (!order) {
    return <EmptyState title={w.notFound} action={<Button href="/admin/web-orders">{w.back}</Button>} />;
  }
  const digits = order.phone.replace(/\D/g, "");
  const row = "flex flex-col gap-0.5 sm:flex-row sm:gap-4";
  const dt = "text-body-small text-fg-muted sm:w-36 sm:shrink-0";

  return (
    <>
      <Button href="/admin/web-orders" variant="tertiary" icon="chevron-left" className="self-start">
        {w.back}
      </Button>
      <header className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-headline font-semibold text-fg tabular-nums">{order.number}</h1>
          <StatusChip kind="order" status={order.status} />
        </div>
        <p className="text-body-small text-fg-muted">
          {formatDateTime(order.createdAt)} · {w.sentVia} {w.channel[order.channel]}
        </p>
      </header>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem] xl:items-start">
        <div className="flex flex-col gap-6">
          <Section title={w.details}>
            <dl className="flex flex-col gap-3 text-body">
              <div className={row}>
                <dt className={dt}>{w.customer}</dt>
                <dd className="font-semibold">{order.customerName}</dd>
              </div>
              <div className={row}>
                <dt className={dt}>{w.phone}</dt>
                <dd className="tabular-nums">{localPhone(order.phone)}</dd>
              </div>
              <div className={row}>
                <dt className={dt}>{w.zone}</dt>
                <dd>{order.zoneName ?? w.noZone}</dd>
              </div>
              <div className={row}>
                <dt className={dt}>{w.address}</dt>
                <dd>{order.address}</dd>
              </div>
              {order.note && (
                <div className={row}>
                  <dt className={dt}>{w.note}</dt>
                  <dd>{order.note}</dd>
                </div>
              )}
            </dl>
            <div className="flex flex-wrap gap-3">
              <Button href={`tel:${order.phone}`} variant="secondary">
                {fill(w.call, { phone: localPhone(order.phone) })}
              </Button>
              <Button href={`https://wa.me/${digits}?text=${encodeURIComponent(`Hello ${order.customerName}, this is ORELAXER about your order ${order.number}.`)}`} variant="secondary" target="_blank" rel="noopener noreferrer">
                {w.whatsapp}
              </Button>
            </div>
          </Section>

          <Section title={w.lines}>
            <ul className="border-t border-hairline">
              {order.lines.map((l) => (
                <li key={l.productId}>
                  <BasketLine
                    name={l.productName}
                    size={l.unit}
                    unitPrice={l.unitPriceRwf}
                    quantity={l.quantity}
                    labels={{ remove: "", weekly: "", each: "each" }}
                    stepper={
                      <a href={`/shop/p/${l.slug}`} target="_blank" rel="noopener noreferrer" className="text-body-small font-semibold text-action underline-offset-4 hover:underline">
                        {w.openProduct}
                      </a>
                    }
                  />
                </li>
              ))}
            </ul>
            <dl className="flex flex-col gap-2 text-body">
              <div className="flex justify-between gap-4">
                <dt className="text-fg-muted">{w.subtotal}</dt>
                <dd className="tabular-nums">{formatRwf(order.subtotalRwf)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-fg-muted">{w.deliveryFee}</dt>
                <dd className="tabular-nums">{formatRwf(order.deliveryFeeRwf)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 border-t border-hairline pt-3">
                <dt className="text-subtitle font-semibold">{w.total}</dt>
                <dd>
                  <Price amount={order.totalRwf} />
                </dd>
              </div>
            </dl>
            <p className="text-caption text-fg-muted">{w.pricesNote}</p>
          </Section>
        </div>

        <Section title={w.manage}>
          <WebOrderForm key={order.updatedAt} order={order} t={t} />
        </Section>
      </div>
    </>
  );
}
