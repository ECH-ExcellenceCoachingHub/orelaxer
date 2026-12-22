import { StatusChip } from "@/components/orx";
import type { Order } from "@/lib/mall/types";
import { mallText } from "@/lib/mall/text";

/** Order, payment and delivery status: three separate chips, never merged. */
export function OrderChips({ order }: { order: Pick<Order, "status" | "paymentStatus" | "deliveryStatus"> }) {
  const t = mallText().orders;
  return (
    <div className="flex flex-wrap gap-2">
      <StatusChip kind="order" status={order.status} kindLabel={t.orderLabel} />
      <StatusChip kind="payment" status={order.paymentStatus} kindLabel={t.paymentLabel} />
      {order.status !== "cancelled" && <StatusChip kind="delivery" status={order.deliveryStatus} kindLabel={t.deliveryLabel} />}
    </div>
  );
}
