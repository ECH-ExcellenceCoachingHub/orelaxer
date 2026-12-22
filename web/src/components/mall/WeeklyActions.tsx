"use client";

import { useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";
import { Banner, BasketLine, Button, QuantityStepper, TextField } from "@/components/orx";
import type { mallEn } from "@/i18n/dictionaries/mall-en";
import type { Failure } from "@/lib/mall/actions";
import { fill, formatDay, productImage } from "@/lib/mall/text";
import type { RecurringDelivery } from "@/lib/mall/types";
import { cancelBasket, pauseBasket, resumeBasket, setDeliveryItems, skipDelivery } from "@/lib/mall/weekly-actions";

type Strings = (typeof mallEn)["weekly"]["manage"];

/** Runs an action; a missing session goes to sign-in, other failures show the API's message. */
function useAct(next: string) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const run = (fn: () => Promise<{ ok: true } | Failure>, after?: () => void) =>
    start(async () => {
      setError(null);
      const res = await fn();
      if (res.ok) return after?.();
      if (res.reason === "signin") router.push(`/sign-in?next=${encodeURIComponent(next)}`);
      else setError(res.message);
    });
  return { pending, error, run };
}

/** WB-010 and WB-011: the upcoming delivery's items, changed for this delivery only, or skipped. */
export function NextDeliveryItems({ basketId, delivery, t }: { basketId: string; delivery: RecurringDelivery; t: Strings }) {
  const { pending, error, run } = useAct(`/weekly-basket/${basketId}`);
  const [editing, setEditing] = useState(false);
  const [confirmSkip, setConfirmSkip] = useState(false);
  const [qty, setQty] = useState<Record<string, number>>(() => Object.fromEntries(delivery.items.map((i) => [i.productId, i.quantity])));
  const changed = delivery.items.some((i) => (qty[i.productId] ?? 0) !== i.quantity);
  const kept = delivery.items.filter((i) => (qty[i.productId] ?? 0) > 0);

  return (
    <div className="flex flex-col gap-4">
      <ul className="flex flex-col">
        {delivery.items.map((i) => {
          const q = editing ? (qty[i.productId] ?? 0) : i.quantity;
          return (
            <li key={i.productId}>
            <BasketLine
              name={i.name}
              size={i.available ? i.unit : `${i.unit} · ${t.unavailableItem}`}
              image={productImage(i.imageUrl, i.name)}
              unitPrice={i.priceRwf}
              quantity={q}
              stepper={
                editing && delivery.editable ? (
                  <QuantityStepper value={q} onChange={(n) => setQty((p) => ({ ...p, [i.productId]: n }))} itemName={i.name} />
                ) : (
                  <span className="text-caption text-fg-muted tabular-nums">× {i.quantity}</span>
                )
              }
            />
            </li>
          );
        })}
      </ul>
      <div role="alert">{error && <Banner tone="error">{error}</Banner>}</div>
      {delivery.editable && !confirmSkip && (
        <div className="flex flex-wrap gap-3">
          {editing ? (
            <>
              <Button
                loading={pending}
                disabled={!changed || kept.length === 0}
                onClick={() =>
                  run(
                    () => setDeliveryItems(delivery.id, kept.map((i) => ({ productId: i.productId, quantity: qty[i.productId] }))),
                    () => setEditing(false),
                  )
                }
              >
                {t.saveThis}
              </Button>
              <Button
                variant="tertiary"
                onClick={() => {
                  setQty(Object.fromEntries(delivery.items.map((i) => [i.productId, i.quantity])));
                  setEditing(false);
                }}
              >
                {t.discard}
              </Button>
            </>
          ) : (
            <>
              <Button variant="secondary" icon="edit" onClick={() => setEditing(true)}>
                {t.changeThis}
              </Button>
              <Button variant="tertiary" onClick={() => setConfirmSkip(true)}>
                {t.skip}
              </Button>
            </>
          )}
        </div>
      )}
      {confirmSkip && (
        <Banner
          tone="warning"
          title={fill(t.skipConfirm, { date: formatDay(delivery.deliveryDate, true) })}
          action={
            <div className="flex flex-wrap gap-2">
              <Button variant="danger" loading={pending} onClick={() => run(() => skipDelivery(delivery.id), () => setConfirmSkip(false))}>
                {t.skipYes}
              </Button>
              <Button variant="tertiary" onClick={() => setConfirmSkip(false)}>
                {t.keep}
              </Button>
            </div>
          }
        />
      )}
    </div>
  );
}

/** WB-012 and WB-013: pause until a date, resume, cancel with an optional reason. */
export function BasketControls({ basketId, paused, minPauseDate, t }: { basketId: string; paused: boolean; minPauseDate: string; t: Strings }) {
  const { pending, error, run } = useAct(`/weekly-basket/${basketId}`);
  const [mode, setMode] = useState<"idle" | "pause" | "cancel">("idle");
  const [until, setUntil] = useState(minPauseDate);
  const [reason, setReason] = useState("");
  const reasonId = useId();

  return (
    <div className="flex flex-col gap-4">
      <div role="alert">{error && <Banner tone="error">{error}</Banner>}</div>
      {mode === "idle" && (
        <div className="flex flex-wrap gap-3">
          <Button href={`/weekly-basket/${basketId}/edit`} variant="secondary" icon="edit">
            {t.edit}
          </Button>
          {paused ? (
            <Button variant="secondary" icon="repeat" loading={pending} onClick={() => run(() => resumeBasket(basketId))}>
              {t.resume}
            </Button>
          ) : (
            <Button variant="secondary" icon="clock" onClick={() => setMode("pause")}>
              {t.pause}
            </Button>
          )}
          <Button variant="tertiary" onClick={() => setMode("cancel")}>
            {t.cancel}
          </Button>
        </div>
      )}
      {mode === "pause" && (
        <div className="flex flex-col gap-3 rounded-md border border-hairline p-4">
          <TextField label={t.pauseUntil} hint={t.pauseHint} type="date" min={minPauseDate} value={until} onChange={(e) => setUntil(e.target.value)} />
          <div className="flex flex-wrap gap-2">
            <Button loading={pending} disabled={!until} onClick={() => run(() => pauseBasket(basketId, until), () => setMode("idle"))}>
              {t.pauseSave}
            </Button>
            <Button variant="tertiary" onClick={() => setMode("idle")}>
              {t.keep}
            </Button>
          </div>
        </div>
      )}
      {mode === "cancel" && (
        <Banner tone="warning" title={t.cancelConfirm}>
          <div className="mt-3 flex flex-col gap-3">
            <label htmlFor={reasonId} className="text-body-small font-semibold text-fg">
              {t.cancelReason}
            </label>
            <input
              id={reasonId}
              value={reason}
              maxLength={300}
              onChange={(e) => setReason(e.target.value)}
              className="min-h-touch w-full rounded-sm border border-control-border bg-card px-4 py-3 text-body text-fg focus:border-focus focus:outline-2 focus:-outline-offset-1 focus:outline-focus"
            />
            <div className="flex flex-wrap gap-2">
              <Button variant="danger" loading={pending} onClick={() => run(() => cancelBasket(basketId, reason), () => setMode("idle"))}>
                {t.cancelYes}
              </Button>
              <Button variant="tertiary" onClick={() => setMode("idle")}>
                {t.keep}
              </Button>
            </div>
          </div>
        </Banner>
      )}
    </div>
  );
}
