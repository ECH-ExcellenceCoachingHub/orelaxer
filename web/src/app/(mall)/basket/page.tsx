import type { Metadata } from "next";
import { Suspense } from "react";
import { Banner, Button, EmptyState, Price, Skeleton } from "@/components/orx";
import { BasketLines } from "@/components/mall/BasketLines";
import { SignInPrompt } from "@/components/mall/SignInPrompt";
import { getBasket } from "@/lib/mall/account";
import { mallText } from "@/lib/mall/text";

const t = mallText();

export const metadata: Metadata = { title: t.basket.title, robots: { index: false } };

/** WEB-005 basket; SY-004 when empty, SY-006 when an item sold out. */
export default function BasketPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-headline font-semibold text-fg">{t.basket.title}</h1>
      <Suspense fallback={<BasketSkeleton />}>
        <BasketBody />
      </Suspense>
    </div>
  );
}

async function BasketBody() {
  const basket = await getBasket();
  if (!basket) return <SignInPrompt next="/basket" title={t.basket.signedOutTitle} hint={t.basket.signedOutHint} />;

  if (basket.lines.length === 0) {
    return (
      <EmptyState title={t.basket.empty} action={<Button href="/shop">{t.basket.startShopping}</Button>}>
        {t.basket.emptyHint}
      </EmptyState>
    );
  }

  const unavailable = basket.lines.some((l) => !l.available);
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_22rem] lg:items-start">
      <div className="flex flex-col gap-4">
        {unavailable && (
          <Banner tone="error" title={t.basket.unavailableTitle}>
            {t.basket.unavailableHint}
          </Banner>
        )}
        <BasketLines lines={basket.lines} />
      </div>
      <aside className="flex flex-col gap-4 rounded-md border border-hairline bg-card p-5 lg:sticky lg:top-[calc(var(--header-h)+6rem)]">
        <div className="flex items-baseline justify-between gap-4">
          <span className="text-subtitle font-semibold text-fg">{t.basket.subtotal}</span>
          <Price amount={basket.subtotalRwf} />
        </div>
        <p className="text-caption text-fg-muted">{t.basket.deliveryNote}</p>
        {basket.readyForCheckout ? (
          <Button href="/checkout" fullWidth iconEnd="chevron-right">
            {t.basket.checkout}
          </Button>
        ) : (
          <Button fullWidth disabled>
            {t.basket.checkout}
          </Button>
        )}
      </aside>
    </div>
  );
}

function BasketSkeleton() {
  return (
    <div className="flex flex-col gap-3" aria-busy="true">
      {Array.from({ length: 3 }, (_, i) => (
        <Skeleton key={i} className="h-20 w-full" />
      ))}
    </div>
  );
}
