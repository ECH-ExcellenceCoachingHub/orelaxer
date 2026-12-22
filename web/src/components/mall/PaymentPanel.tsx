"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Banner, Button, TextField } from "@/components/orx";
import { checkPayment, startPayment, type PayState } from "@/lib/mall/actions";
import type { Payment, PaymentMethod } from "@/lib/mall/types";
import { fill, mallText } from "@/lib/mall/text";
import { formatRwf } from "@/lib/money";
import { cn } from "@/lib/cn";

const POLL_MS = 5_000;

/**
 * Mobile money payment for one order (SH-018 to SH-025, SY-009/010).
 * The order's payment status decides what shows; it only changes after the
 * API has verified the payment with the provider.
 */
export function PaymentPanel({
  orderId,
  amount,
  paymentStatus,
  latest,
  phone,
}: {
  orderId: string;
  amount: number;
  paymentStatus: "unpaid" | "pending" | "failed" | "expired";
  latest: Payment | null;
  /** The customer's own number, suggested as the payer. */
  phone: string;
}) {
  const t = mallText().pay;
  if (paymentStatus === "pending" && latest?.status === "pending") return <Pending payment={latest} />;

  return (
    <div className="flex flex-col gap-4">
      {paymentStatus === "failed" && (
        <Banner tone="error" title={t.failedTitle}>
          {latest?.failureReason || t.failedBody}
        </Banner>
      )}
      {paymentStatus === "expired" && (
        <Banner tone="warning" title={t.expiredTitle}>
          {t.expiredBody}
        </Banner>
      )}
      <PayForm orderId={orderId} amount={amount} phone={phone} retry={paymentStatus !== "unpaid"} />
    </div>
  );
}

function PayForm({ orderId, amount, phone, retry }: { orderId: string; amount: number; phone: string; retry: boolean }) {
  const t = mallText().pay;
  const [state, action, pending] = useActionState<PayState, FormData>(startPayment.bind(null, orderId), null);
  const [method, setMethod] = useState<PaymentMethod>(guessMethod(phone));

  return (
    <form action={action} className="flex flex-col gap-5">
      {state?.error && <Banner tone="error">{state.error}</Banner>}
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-body-small font-semibold text-fg">{t.method}</legend>
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              ["mtn_momo", t.mtn],
              ["airtel_money", t.airtel],
            ] as const
          ).map(([value, label]) => (
            <label
              key={value}
              className={cn(
                "flex min-h-touch cursor-pointer items-center gap-3 rounded-sm border px-4 py-3 text-body font-semibold",
                method === value ? "border-action bg-info-tint text-fg" : "border-control-border bg-card text-fg",
                "has-focus-visible:outline-2 has-focus-visible:outline-focus",
              )}
            >
              <input type="radio" name="method" value={value} checked={method === value} onChange={() => setMethod(value)} className="size-5 accent-action" />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <TextField
        name="phone"
        label={t.phone}
        hint={t.phoneHint}
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        required
        defaultValue={phone}
        onChange={(e) => {
          const guess = guessMethod(e.target.value, null);
          if (guess) setMethod(guess);
        }}
      />
      <Button type="submit" loading={pending} fullWidth>
        {pending ? t.starting : retry ? `${t.tryAgain} · ${formatRwf(amount)}` : fill(t.start, { amount: formatRwf(amount) })}
      </Button>
    </form>
  );
}

function Pending({ payment }: { payment: Payment }) {
  const t = mallText().pay;
  const router = useRouter();
  const [checking, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const check = () =>
    startTransition(async () => {
      const res = await checkPayment(payment.id);
      if (!res.ok) {
        if (res.reason === "signin") router.refresh();
        else setError(res.message);
      } else setError(null);
    });

  // Ask again every few seconds while the page is open and visible.
  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") check();
    }, POLL_MS);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- one timer per payment
  }, [payment.id]);

  return (
    <Banner
      tone="warning"
      title={t.pendingTitle}
      action={
        <Button variant="secondary" onClick={check} loading={checking}>
          {checking ? t.checking : t.checkNow}
        </Button>
      }
    >
      <p>{fill(t.pendingBody, { amount: formatRwf(payment.amountRwf), phone: payment.payerPhone })}</p>
      {error && <p className="mt-2 text-error">{error}</p>}
    </Banner>
  );
}

/** 078/079 are MTN, 072/073 Airtel; the API checks again. */
function guessMethod(phone: string): PaymentMethod;
function guessMethod(phone: string, fallback: null): PaymentMethod | null;
function guessMethod(phone: string, fallback: PaymentMethod | null = "mtn_momo"): PaymentMethod | null {
  const d = phone.replace(/\D/g, "").replace(/^250/, "").replace(/^0/, "");
  if (/^7[89]/.test(d)) return "mtn_momo";
  if (/^7[23]/.test(d)) return "airtel_money";
  return fallback;
}
