"use server";

import { redirect } from "next/navigation";
import { refresh, updateTag } from "next/cache";
import { api } from "@/lib/mall/api";
import { accessToken } from "@/lib/mall/account";
import { adminText } from "@/lib/mall/text";
import type { AdminSettings, AdminZone, RunResult } from "@/lib/mall/types";

/**
 * Admin Server Actions. The API checks the admin role on every call; these
 * only carry the session cookie across and report the API's own message.
 */
export type FormState = { ok?: boolean; error?: string; message?: string } | null;

const t = adminText();

async function call<T>(path: string, method: "POST" | "PATCH", body?: unknown) {
  const token = await accessToken();
  if (!token) redirect("/sign-in?next=/admin");
  const res = await api<T>(path, { method, body, token });
  if (res.status === 401) redirect("/sign-in?next=/admin");
  return res;
}

const text = (form: FormData, key: string) => String(form.get(key) ?? "").trim();
/** Whole numbers only; null when empty or not a number. */
function whole(form: FormData, key: string): number | null {
  const raw = text(form, key);
  return /^\d+$/.test(raw) ? Number(raw) : null;
}
const orNull = (v: string) => (v === "" ? null : v);

export async function saveSettings(_prev: FormState, form: FormData): Promise<FormState> {
  const recurringCutoffHours = whole(form, "recurringCutoffHours");
  const reminderHours = whole(form, "reminderHours");
  if (recurringCutoffHours === null || recurringCutoffHours < 1 || recurringCutoffHours > 336) {
    return { error: "Enter an edit deadline between 1 and 336 hours." };
  }
  if (reminderHours === null || reminderHours > 168) {
    return { error: "Enter a reminder between 0 and 168 hours." };
  }
  const res = await call<AdminSettings>("/v1/admin/settings", "PATCH", {
    weeklyBasketsEnabled: form.get("weeklyBasketsEnabled") === "on",
    recurringCutoffHours,
    reminderHours,
    supportPhone: orNull(text(form, "supportPhone")),
    supportWhatsapp: orNull(text(form, "supportWhatsapp")),
    supportEmail: orNull(text(form, "supportEmail")),
  });
  if (!res.ok) return { error: res.status === 403 ? t.forbidden : res.message };
  updateTag("settings");
  refresh();
  return { ok: true, message: t.settings.saved };
}

/** Creates a zone when `id` is null, otherwise edits it. */
export async function saveZone(id: string | null, _prev: FormState, form: FormData): Promise<FormState> {
  const name = text(form, "name");
  const feeRwf = whole(form, "feeRwf");
  const sortOrder = whole(form, "sortOrder") ?? 0;
  const deliveryDays = form
    .getAll("deliveryDays")
    .map((d) => Number(d))
    .filter((d) => Number.isInteger(d) && d >= 1 && d <= 7);
  if (name.length < 2) return { error: "Enter the zone name." };
  if (feeRwf === null) return { error: "Enter the delivery fee in whole RWF (0 for free delivery)." };

  const body = { name, feeRwf, sortOrder, deliveryDays, active: form.get("active") === "on" };
  const res = id
    ? await call<AdminZone>(`/v1/admin/delivery-zones/${encodeURIComponent(id)}`, "PATCH", body)
    : await call<AdminZone>("/v1/admin/delivery-zones", "POST", body);
  if (!res.ok) return { error: res.status === 403 ? t.forbidden : res.message };
  updateTag("catalogue"); // checkout and weekly-basket screens show zones
  if (!id) redirect("/admin/zones?added=1");
  refresh();
  return { ok: true, message: t.zones.saved };
}

export type RunState = { result?: RunResult; error?: string } | null;

export async function runRecurring(): Promise<RunState> {
  const res = await call<RunResult>("/v1/admin/recurring/run", "POST");
  if (!res.ok) return { error: res.status === 403 ? t.forbidden : res.message };
  refresh();
  return { result: res.data };
}
