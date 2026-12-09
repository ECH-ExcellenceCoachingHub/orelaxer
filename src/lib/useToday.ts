"use client";

import { useSyncExternalStore } from "react";

/** Local calendar date as yyyy-mm-dd. */
export function localToday(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

const noopSubscribe = () => () => {};

/**
 * Today's date on the client, "" during prerender. Reading the clock while
 * prerendering would freeze the build date into static HTML, so the server
 * snapshot is empty and the real value appears after hydration.
 */
export function useToday(): string {
  return useSyncExternalStore(noopSubscribe, localToday, () => "");
}
