"use client";

import { useSyncExternalStore } from "react";
import type { Rwf } from "@/lib/money";

/**
 * The web basket lives in this browser (localStorage), so shoppers never sign
 * in: the order is sent to ORELAXER on WhatsApp, like the other bookings.
 */
export type LocalLine = {
  productId: string;
  slug: string;
  name: string;
  unit: string;
  priceRwf: Rwf;
  imageUrl: string | null;
  quantity: number;
};

export type { LocalProduct } from "@/lib/mall/basket-product";
import type { LocalProduct } from "@/lib/mall/basket-product";

const KEY = "orx-basket-v1";
const MAX_QTY = 99;
const EMPTY: LocalLine[] = [];

let lines: LocalLine[] | null = null;
const listeners = new Set<() => void>();

function load(): LocalLine[] {
  if (lines) return lines;
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    lines = Array.isArray(parsed) ? parsed.filter(isLine) : [];
  } catch {
    lines = [];
  }
  return lines;
}

function isLine(v: unknown): v is LocalLine {
  if (!v || typeof v !== "object") return false;
  const l = v as Record<string, unknown>;
  return typeof l.productId === "string" && typeof l.name === "string" && typeof l.priceRwf === "number" && typeof l.quantity === "number" && l.quantity > 0;
}

function save(next: LocalLine[]) {
  lines = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Private mode or full storage: the basket still works for this visit.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    lines = null; // another tab changed it
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** Lines in this browser's basket; empty while the page is first drawn on the server. */
export function useBasket(): LocalLine[] {
  return useSyncExternalStore(subscribe, load, () => EMPTY);
}

export function useQuantity(productId: string): number {
  return useBasket().find((l) => l.productId === productId)?.quantity ?? 0;
}

/** Sets a product's quantity; 0 removes it. Product details are refreshed each time. */
export function setQuantity(product: LocalProduct, quantity: number) {
  const q = Math.max(0, Math.min(MAX_QTY, Math.round(quantity)));
  const current = load();
  const at = current.findIndex((l) => l.productId === product.productId);
  if (q === 0) return save(current.filter((l) => l.productId !== product.productId));
  const line = { ...product, quantity: q };
  save(at === -1 ? [...current, line] : current.map((l, i) => (i === at ? line : l)));
}

export function clearBasket() {
  save([]);
}

export const itemCount = (ls: LocalLine[]) => ls.reduce((n, l) => n + l.quantity, 0);
export const subtotal = (ls: LocalLine[]) => ls.reduce((n, l) => n + l.priceRwf * l.quantity, 0);

