"use client";

import { useId, useRef, useState, useSyncExternalStore } from "react";
import { Banner, BasketLine, Button, EmptyState, Price, QuantityStepper, Skeleton, TextField } from "@/components/orx";
import { BrandIcon, WhatsAppGlyph } from "@/components/ui/BrandIcon";
import type { DeliveryZone, WebOrderChannel, WebOrderReceipt } from "@/lib/mall/types";
import { fill, mallText, productImage } from "@/lib/mall/text";
import { saveWebOrder } from "@/lib/mall/web-order-actions";
import { formatRwf } from "@/lib/money";
import { buildMallOrderMessage, gmailUrl, mailtoUrl, whatsappUrl } from "@/lib/whatsapp";
import { clearBasket, itemCount, setQuantity, subtotal, useBasket, type LocalLine } from "./basket-store";

const noop = () => () => {};

type Sent = { via: WebOrderChannel; number?: string };

/**
 * WEB-005 basket and order. No account: the order is saved for staff (/admin
 * website orders), then opens in WhatsApp or email, ready to send.
 */
export function BasketView({ zones, whatsappNumber, email }: { zones: DeliveryZone[]; whatsappNumber: string; email: string }) {
  const t = mallText();
  const lines = useBasket();
  // The basket is in localStorage: show a placeholder until the browser has read it.
  const hydrated = useSyncExternalStore(noop, () => true, () => false);
  const [sent, setSent] = useState<Sent | null>(null);

  if (!hydrated) return <BasketSkeleton />;

  if (sent) {
    return (
      <Banner
        tone="success"
        title={sent.via === "email" ? t.basket.emailedTitle : t.basket.sentTitle}
        action={
          <div className="flex flex-wrap gap-2">
            <Button href="/shop" onClick={() => clearBasket()}>
              {t.basket.sentDone}
            </Button>
            <Button variant="secondary" onClick={() => setSent(null)}>
              {t.basket.sentBack}
            </Button>
          </div>
        }
      >
        {sent.number && <span className="mb-1 block font-semibold">{fill(t.basket.orderNumber, { number: sent.number })}</span>}
        {sent.via === "email" ? t.basket.emailedHint : t.basket.sentHint}
      </Banner>
    );
  }

  if (lines.length === 0) {
    return (
      <EmptyState title={t.basket.empty} action={<Button href="/shop">{t.basket.startShopping}</Button>}>
        {t.basket.emptyHint}
      </EmptyState>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_24rem] lg:items-start">
      <ul className="border-t border-hairline">
        {lines.map((l) => (
          <li key={l.productId}>
            <Row line={l} />
          </li>
        ))}
      </ul>
      <OrderForm lines={lines} zones={zones} whatsappNumber={whatsappNumber} email={email} onSent={setSent} />
    </div>
  );
}

function Row({ line }: { line: LocalLine }) {
  const t = mallText();
  const change = (next: number) => setQuantity(line, next);
  return (
    <BasketLine
      className="px-1"
      name={line.name}
      size={line.unit}
      image={productImage(line.imageUrl, line.name)}
      unitPrice={line.priceRwf}
      quantity={line.quantity}
      labels={{ remove: t.basket.remove, weekly: t.product.weekly, each: t.basket.each }}
      onRemove={() => change(0)}
      stepper={<QuantityStepper value={line.quantity} onChange={change} min={1} itemName={line.name} labels={t.stepper} />}
    />
  );
}

type Target = "whatsapp" | "email" | "gmail";

/** Waits for the save, but not past `ms`: the message goes out either way. */
function within<T>(p: Promise<T>, ms: number, fallback: T): Promise<T> {
  return Promise.race([p, new Promise<T>((r) => setTimeout(() => r(fallback), ms))]);
}

function OrderForm({
  lines,
  zones,
  whatsappNumber,
  email,
  onSent,
}: {
  lines: LocalLine[];
  zones: DeliveryZone[];
  whatsappNumber: string;
  email: string;
  onSent: (sent: Sent) => void;
}) {
  const t = mallText();
  const c = t.checkout;
  const [zoneId, setZoneId] = useState("");
  const [busy, setBusy] = useState<Target | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<"idle" | "copied" | "failed">("idle");
  // The last saved order and what it contained: sending the same thing again reuses it.
  const saved = useRef<{ key: string; receipt: WebOrderReceipt } | null>(null);
  const zone = zones.find((z) => z.id === zoneId) ?? null;
  const zoneSelect = useId();
  const noteId = useId();
  const sub = subtotal(lines);

  const fields = (form: HTMLFormElement) => {
    const data = new FormData(form);
    const get = (k: string) => String(data.get(k) ?? "").trim();
    return { name: get("name"), phone: get("phone"), address: get("address"), note: get("note") };
  };

  const message = (form: HTMLFormElement, receipt?: WebOrderReceipt) => {
    const f = fields(form);
    return buildMallOrderMessage({
      orderNumber: receipt?.number,
      lines: receipt
        ? receipt.lines.map((l) => ({ name: l.productName, unit: l.unit, slug: l.slug, priceRwf: l.unitPriceRwf, quantity: l.quantity }))
        : lines,
      name: f.name,
      phone: f.phone,
      zone: receipt ? (receipt.zoneName ? { name: receipt.zoneName, feeRwf: receipt.deliveryFeeRwf } : null) : zone,
      address: f.address,
      note: f.note,
    });
  };

  /** Saves the order for staff. undefined: not saved (send anyway); null: the shopper must fix something. */
  const save = async (form: HTMLFormElement, channel: WebOrderChannel): Promise<WebOrderReceipt | undefined | null> => {
    const f = fields(form);
    const items = lines.map((l) => ({ productId: l.productId, quantity: l.quantity }));
    const key = JSON.stringify([items, f, zoneId]);
    if (saved.current?.key === key) return saved.current.receipt;
    const res = await saveWebOrder({
      clientRequestId: crypto.randomUUID(),
      channel,
      items,
      customerName: f.name,
      phone: f.phone,
      zoneId: zoneId || undefined,
      address: f.address,
      note: f.note,
    }).catch(() => ({ ok: false as const, reason: "unsaved" as const }));
    if (res.ok) {
      saved.current = { key, receipt: res.receipt };
      // The catalogue's prices win over what this browser remembered.
      for (const l of res.receipt.lines) {
        const local = lines.find((x) => x.productId === l.productId);
        if (local && local.priceRwf !== l.unitPriceRwf) setQuantity({ ...local, priceRwf: l.unitPriceRwf }, local.quantity);
      }
      return res.receipt;
    }
    if (res.reason === "invalid") {
      setError(res.unavailable?.length ? fill(c.unavailable, { items: res.unavailable.join(", ") }) : res.message);
      return null;
    }
    return undefined;
  };

  const send = async (form: HTMLFormElement, target: Target) => {
    if (busy || !form.reportValidity()) return;
    setError(null);
    setBusy(target);
    // Open the new tab now, while the click still counts: browsers block it after a wait.
    const tab = target === "email" ? null : window.open("about:blank", "_blank");
    const channel: WebOrderChannel = target === "whatsapp" ? "whatsapp" : "email";
    // The email app opens only soon after the click, so wait less for it.
    const receipt = await within(save(form, channel), target === "email" ? 4000 : 15000, undefined);
    setBusy(null);
    if (receipt === null) {
      tab?.close();
      return;
    }
    const text = message(form, receipt);
    const f = fields(form);
    const url =
      target === "whatsapp"
        ? whatsappUrl(text, whatsappNumber)
        : target === "gmail"
          ? gmailUrl(email, fill(c.emailSubject, { name: f.name }), text)
          : mailtoUrl(email, receipt ? `${fill(c.emailSubject, { name: f.name })} (${receipt.number})` : fill(c.emailSubject, { name: f.name }), text);
    if (!url) {
      tab?.close();
      return;
    }
    if (tab) {
      tab.opener = null;
      tab.location.href = url;
    } else window.location.assign(url);
    onSent({ via: channel, number: receipt?.number });
  };

  const copy = async (e: React.MouseEvent<HTMLButtonElement>) => {
    const form = e.currentTarget.form;
    if (!form || !form.reportValidity()) return;
    try {
      await navigator.clipboard.writeText(message(form));
      setCopied("copied");
    } catch {
      setCopied("failed");
    }
  };

  const canSend = whatsappUrl("", whatsappNumber) !== null;
  const canEmail = /.+@.+\..+/.test(email);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void send(e.currentTarget, "whatsapp");
      }}
      aria-labelledby="order-h"
      aria-busy={busy !== null || undefined}
      className="flex flex-col gap-5 rounded-md border border-hairline bg-card p-5 lg:sticky lg:top-[calc(var(--header-h)+6rem)]"
    >
      <h2 id="order-h" className="text-title font-semibold text-fg">
        {c.delivery}
      </h2>
      <TextField name="name" label={c.name} required minLength={2} maxLength={80} autoComplete="name" />
      <TextField
        name="phone"
        label={c.phone}
        hint={c.phoneHint}
        type="tel"
        inputMode="tel"
        required
        minLength={9}
        maxLength={20}
        pattern="[0-9 +()\-.]{9,20}"
        autoComplete="tel"
      />
      {zones.length > 0 && (
        <div className="flex flex-col gap-2">
          <label htmlFor={zoneSelect} className="text-body-small font-semibold text-fg">
            {c.zone}
          </label>
          <select
            id={zoneSelect}
            name="zoneId"
            required
            value={zoneId}
            onChange={(e) => setZoneId(e.target.value)}
            aria-describedby={`${zoneSelect}-hint`}
            className="min-h-touch w-full rounded-sm border border-control-border bg-card px-4 py-3 text-body text-fg focus:border-focus focus:outline-2 focus:-outline-offset-1 focus:outline-focus"
          >
            <option value="" disabled>
              {c.chooseZone}
            </option>
            {zones.map((z) => (
              <option key={z.id} value={z.id}>
                {z.name} · {formatRwf(z.feeRwf)}
              </option>
            ))}
          </select>
          <p id={`${zoneSelect}-hint`} className="text-caption text-fg-muted">
            {c.zoneHint}
          </p>
        </div>
      )}
      <TextField name="address" label={c.address} hint={c.addressHint} required minLength={5} maxLength={300} autoComplete="street-address" />
      <div className="flex flex-col gap-2">
        <label htmlFor={noteId} className="text-body-small font-semibold text-fg">
          {c.note}
        </label>
        <textarea
          id={noteId}
          name="note"
          rows={3}
          maxLength={500}
          className="w-full rounded-sm border border-control-border bg-card px-4 py-3 text-body text-fg focus:border-focus focus:outline-2 focus:-outline-offset-1 focus:outline-focus"
        />
      </div>

      <dl className="flex flex-col gap-2 border-t border-hairline pt-4 text-body">
        <div className="flex justify-between gap-4">
          <dt className="text-fg-muted">{fill(c.subtotalItems, { count: itemCount(lines) })}</dt>
          <dd className="tabular-nums">{formatRwf(sub)}</dd>
        </div>
        {zones.length > 0 && (
          <div className="flex justify-between gap-4">
            <dt className="text-fg-muted">{c.deliveryFee}</dt>
            <dd className="tabular-nums">{zone ? formatRwf(zone.feeRwf) : c.chooseZoneFirst}</dd>
          </div>
        )}
        <div className="flex items-baseline justify-between gap-4 border-t border-hairline pt-3">
          <dt className="text-subtitle font-semibold">{c.total}</dt>
          <dd>
            <Price amount={sub + (zone?.feeRwf ?? 0)} />
          </dd>
        </div>
      </dl>

      {error && (
        <div role="alert">
          <Banner tone="error">{error}</Banner>
        </div>
      )}

      {canSend ? (
        <button
          type="submit"
          disabled={busy !== null}
          className="inline-flex min-h-touch w-full items-center justify-center gap-2 rounded-sm bg-action px-6 text-button font-semibold text-fg-inverse hover:bg-action-pressed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:opacity-60"
        >
          <WhatsAppGlyph size={18} />
          {busy === "whatsapp" ? c.preparing : c.sendWhatsapp}
        </button>
      ) : (
        <Banner tone="info">{c.whatsappMissing}</Banner>
      )}
      {canEmail && (
        <div className="flex flex-col gap-1.5">
          <button
            type="button"
            disabled={busy !== null}
            onClick={(e) => e.currentTarget.form && void send(e.currentTarget.form, "email")}
            className="inline-flex min-h-touch w-full items-center justify-center gap-2 rounded-sm border-[1.5px] border-action px-6 text-button font-semibold text-action hover:bg-info-tint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:opacity-60"
          >
            <BrandIcon name="mail" size={18} />
            {busy === "email" ? c.preparing : c.sendEmail}
          </button>
          <p className="text-caption text-fg-muted">
            {c.noEmailApp}{" "}
            <button
              type="button"
              disabled={busy !== null}
              onClick={(e) => e.currentTarget.form && void send(e.currentTarget.form, "gmail")}
              className="font-semibold text-action underline underline-offset-2"
            >
              {busy === "gmail" ? c.preparing : c.openGmail}
            </button>
          </p>
        </div>
      )}
      <Button variant="tertiary" onClick={copy}>
        {copied === "copied" ? c.copied : c.copy}
      </Button>
      {copied === "failed" && (
        <p role="alert" className="text-caption text-error">
          {c.copyFailed}
        </p>
      )}
      <p className="text-caption text-fg-muted">{c.howItWorks}</p>
    </form>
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
