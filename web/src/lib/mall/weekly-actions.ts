"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { api } from "./api";
import { accessToken } from "./account";
import type { Failure } from "./actions";
import type { RecurringBasket } from "./types";

/**
 * Weekly-basket Server Actions (WB-002 to WB-013). Each returns the API's own
 * message on failure; a missing session sends the customer to sign in.
 */
type Item = { productId: string; quantity: number };
export type WeeklyFormState = { error?: string } | null;
type Result = { ok: true } | Failure;

const SIGN_IN: Failure = { ok: false, reason: "signin", message: "Sign in to continue." };

async function authed<T>(path: string, method: "POST" | "PATCH" | "PUT", body?: unknown) {
  const token = await accessToken();
  if (!token) return null;
  return api<T>(path, { method, body, token });
}

function toResult(res: Awaited<ReturnType<typeof authed>>): Result {
  if (!res || res.status === 401) return SIGN_IN;
  if (!res.ok) return { ok: false, reason: "error", message: res.message };
  refresh();
  return { ok: true };
}

/** Items arrive as JSON in a hidden field: [{ productId, quantity }]. */
function itemsOf(form: FormData): Item[] {
  try {
    const parsed: unknown = JSON.parse(String(form.get("items") ?? "[]"));
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((i): i is Item => typeof i?.productId === "string" && Number.isInteger(i?.quantity))
      .filter((i) => i.quantity > 0)
      .map(({ productId, quantity }) => ({ productId, quantity }));
  } catch {
    return [];
  }
}

function basketBody(form: FormData) {
  const text = (k: string) => String(form.get(k) ?? "").trim();
  return {
    name: text("name"),
    frequency: text("frequency"),
    deliveryDay: Number(text("deliveryDay")),
    zoneId: text("zoneId"),
    address: text("address"),
    contactPhone: text("contactPhone") || undefined,
    note: text("note"),
    items: itemsOf(form),
  };
}

function check(body: ReturnType<typeof basketBody>, messages: Record<string, string>): string | null {
  if (body.items.length === 0) return messages.noItems;
  if (!body.zoneId) return messages.zoneRequired;
  if (!(body.deliveryDay >= 1 && body.deliveryDay <= 7)) return messages.dayRequired;
  if (body.address.length < 5) return messages.addressRequired;
  return null;
}

export async function createWeeklyBasket(messages: Record<string, string>, _prev: WeeklyFormState, form: FormData): Promise<WeeklyFormState> {
  const body = basketBody(form);
  const problem = check(body, messages);
  if (problem) return { error: problem };
  const res = await authed<RecurringBasket>("/v1/recurring-baskets", "POST", { ...body, note: body.note || undefined });
  if (!res || res.status === 401) redirect("/sign-in?next=/weekly-basket/new");
  if (!res.ok) return { error: res.message };
  redirect(`/weekly-basket/${res.data.id}?created=1`);
}

export async function updateWeeklyBasket(id: string, messages: Record<string, string>, _prev: WeeklyFormState, form: FormData): Promise<WeeklyFormState> {
  const body = basketBody(form);
  const problem = check(body, messages);
  if (problem) return { error: problem };
  const res = await authed<RecurringBasket>(`/v1/recurring-baskets/${encodeURIComponent(id)}`, "PATCH", body);
  if (!res || res.status === 401) redirect(`/sign-in?next=/weekly-basket/${id}/edit`);
  if (!res.ok) return { error: res.message };
  redirect(`/weekly-basket/${id}`);
}

export async function setDeliveryItems(deliveryId: string, items: Item[]): Promise<Result> {
  return toResult(await authed(`/v1/recurring-deliveries/${encodeURIComponent(deliveryId)}/items`, "PUT", { items }));
}

export async function skipDelivery(deliveryId: string): Promise<Result> {
  return toResult(await authed(`/v1/recurring-deliveries/${encodeURIComponent(deliveryId)}/skip`, "POST"));
}

export async function pauseBasket(id: string, until: string): Promise<Result> {
  return toResult(await authed(`/v1/recurring-baskets/${encodeURIComponent(id)}/pause`, "POST", { until }));
}

export async function resumeBasket(id: string): Promise<Result> {
  return toResult(await authed(`/v1/recurring-baskets/${encodeURIComponent(id)}/resume`, "POST"));
}

export async function cancelBasket(id: string, reason: string): Promise<Result> {
  const clean = reason.trim();
  return toResult(await authed(`/v1/recurring-baskets/${encodeURIComponent(id)}/cancel`, "POST", clean ? { reason: clean } : {}));
}
