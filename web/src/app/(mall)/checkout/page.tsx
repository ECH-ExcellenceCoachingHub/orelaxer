import type { Metadata } from "next";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Banner, Button, EmptyState, Skeleton } from "@/components/orx";
import { CheckoutForm } from "@/components/mall/CheckoutForm";
import { getBasket, getMe } from "@/lib/mall/account";
import { getDeliveryZones } from "@/lib/mall/catalogue";
import { localPhone, mallText } from "@/lib/mall/text";

const t = mallText();

export const metadata: Metadata = { title: t.checkout.title, robots: { index: false } };

/** WEB-006 checkout. Signed-out shoppers sign in first; an empty basket goes back to the basket. */
export default function CheckoutPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-headline font-semibold text-fg">{t.checkout.title}</h1>
      <Suspense fallback={<Skeleton className="h-96 w-full rounded-md" />}>
        <CheckoutBody />
      </Suspense>
    </div>
  );
}

async function CheckoutBody() {
  // Per request, never at build: the build must not depend on the API being up.
  await connection();
  const [me, basket, zones] = await Promise.all([getMe(), getBasket(), getDeliveryZones()]);
  if (!me || !basket) redirect("/sign-in?next=/checkout");
  if (basket.lines.length === 0) redirect("/basket");

  if (zones.length === 0) {
    return <EmptyState icon="truck" title={t.checkout.noZones}>{t.checkout.noZonesHint}</EmptyState>;
  }
  if (!basket.readyForCheckout) {
    return (
      <Banner tone="error" title={t.basket.unavailableTitle} action={<Button href="/basket">{t.checkout.fixBasket}</Button>}>
        {t.basket.unavailableHint}
      </Banner>
    );
  }
  return <CheckoutForm basket={basket} zones={zones} phone={localPhone(me.phone)} />;
}
