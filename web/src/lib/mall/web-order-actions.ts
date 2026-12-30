"use server";

import { api } from "./api";
import type { WebOrderChannel, WebOrderReceipt } from "./types";

export type WebOrderInput = {
  clientRequestId: string;
  channel: WebOrderChannel;
  items: { productId: string; quantity: number }[];
  customerName: string;
  phone: string;
  zoneId?: string;
  address: string;
  note?: string;
};

export type WebOrderResult =
  | { ok: true; receipt: WebOrderReceipt }
  /** The shopper must fix something (phone, zone, sold-out items) before sending. */
  | { ok: false; reason: "invalid"; message: string; unavailable?: string[] }
  /** The API could not save it: send the message anyway, without an order number. */
  | { ok: false; reason: "unsaved" };

/** Saves the basket a shopper is sending, so staff see it in /admin. No account needed. */
export async function saveWebOrder(input: WebOrderInput): Promise<WebOrderResult> {
  const res = await api<WebOrderReceipt>("/v1/web-orders", {
    method: "POST",
    body: {
      ...input,
      ...(input.zoneId ? {} : { zoneId: undefined }),
      ...(input.note?.trim() ? {} : { note: undefined }),
    },
  });
  if (res.ok) return { ok: true, receipt: res.data };
  if (res.status === 400 || res.status === 409) {
    const body = res.body as { unavailable?: unknown } | null;
    const unavailable = Array.isArray(body?.unavailable) ? body.unavailable.filter((x): x is string => typeof x === "string") : undefined;
    return { ok: false, reason: "invalid", message: res.message, unavailable };
  }
  console.error(`Website order not saved (${res.status}): ${res.message}`);
  return { ok: false, reason: "unsaved" };
}
