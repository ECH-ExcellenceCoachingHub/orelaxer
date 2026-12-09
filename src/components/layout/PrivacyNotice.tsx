"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";

const KEY = "orx-privacy-notice-v1";
const noop = () => () => {};
const readSeen = () => {
  try {
    return localStorage.getItem(KEY) !== null;
  } catch {
    return true; // storage unavailable: don't show
  }
};

/**
 * Transparency notice. The site sets no tracking or advertising cookies;
 * the map loads tiles from OpenStreetMap. Dismissal is remembered in
 * localStorage (not a cookie). If analytics are added later, replace this
 * with a consent banner that blocks them until the visitor agrees.
 */
export function PrivacyNotice() {
  const [dismissed, setDismissed] = useState(false);
  // Server snapshot "seen" keeps the notice out of prerendered HTML.
  const seen = useSyncExternalStore(noop, readSeen, () => true);

  if (seen || dismissed) return null;

  const dismiss = () => {
    try {
      localStorage.setItem(KEY, "1");
    } catch {}
    setDismissed(true);
  };

  return (
    <div role="region" aria-label="Privacy notice" className="fixed inset-x-3 bottom-3 z-40 sm:right-auto sm:left-6 sm:bottom-6 sm:max-w-sm">
      <div className="anim-rise border border-line bg-mist p-5 text-[0.875rem] leading-relaxed text-ink shadow-[0_18px_40px_-20px_rgb(22_40_47/0.5)]">
        <p>
          We don&rsquo;t use tracking or advertising cookies. Our map loads tiles from OpenStreetMap, and WhatsApp opens only when you choose.{" "}
          <Link href="/privacy" className="underline underline-offset-2">Privacy policy</Link>
        </p>
        <button type="button" onClick={dismiss} className="btn btn-primary mt-4 min-h-10 px-5">
          Understood
        </button>
      </div>
    </div>
  );
}
