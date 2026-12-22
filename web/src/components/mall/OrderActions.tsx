"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Banner, Button } from "@/components/orx";
import { cancelOrder, signOut } from "@/lib/mall/actions";
import { mallText } from "@/lib/mall/text";

/** Cancel with a confirm step; only offered while nothing has been paid. */
export function CancelOrder({ orderId }: { orderId: string }) {
  const t = mallText().orders;
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  if (!confirming) {
    return (
      <Button variant="tertiary" onClick={() => setConfirming(true)}>
        {t.cancel}
      </Button>
    );
  }
  return (
    <div className="flex flex-col gap-3 rounded-md border border-hairline bg-card p-4">
      <p className="text-body text-fg">{t.cancelConfirm}</p>
      {error && <Banner tone="error">{error}</Banner>}
      <div className="flex flex-wrap gap-2">
        <Button
          variant="danger"
          loading={pending}
          onClick={() =>
            startTransition(async () => {
              const res = await cancelOrder(orderId);
              if (!res.ok) {
                if (res.reason === "signin") router.push(`/sign-in?next=/orders/${orderId}`);
                else setError(res.message);
              } else setConfirming(false);
            })
          }
        >
          {pending ? t.cancelling : t.cancel}
        </Button>
        <Button variant="secondary" onClick={() => setConfirming(false)} disabled={pending}>
          {t.cancelKeep}
        </Button>
      </div>
    </div>
  );
}

export function SignOutButton() {
  const t = mallText().nav;
  const [pending, startTransition] = useTransition();
  return (
    <Button variant="tertiary" loading={pending} onClick={() => startTransition(() => signOut())}>
      {t.signOut}
    </Button>
  );
}
