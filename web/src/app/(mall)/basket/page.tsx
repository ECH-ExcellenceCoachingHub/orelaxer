import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { Skeleton } from "@/components/orx";
import { BasketView } from "@/components/mall/BasketLines";
import { site } from "@/config/site";
import { getDeliveryZones, getSettings } from "@/lib/mall/catalogue";
import { mallText } from "@/lib/mall/text";

const t = mallText();

export const metadata: Metadata = { title: t.basket.title, robots: { index: false } };

/** WEB-005 basket. No sign-in: the order is sent to ORELAXER on WhatsApp or by email. */
export default function BasketPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-headline font-semibold text-fg">{t.basket.title}</h1>
      <Suspense fallback={<Skeleton className="h-96 w-full rounded-md" />}>
        <BasketBody />
      </Suspense>
    </div>
  );
}

async function BasketBody() {
  // Per request, never at build: the build must not depend on the API being up.
  await connection();
  // Zones and the WhatsApp line are set by an admin. If the API is down the
  // shopper can still send the order; the team adds the delivery fee.
  const [zones, settings] = await Promise.all([getDeliveryZones().catch(() => []), getSettings().catch(() => null)]);
  const whatsappNumber = (settings?.supportWhatsapp ?? "").replace(/\D/g, "") || site.contact.whatsappNumber;
  const email = settings?.supportEmail?.trim() || site.contact.email;
  return <BasketView zones={zones} whatsappNumber={whatsappNumber} email={email} />;
}
