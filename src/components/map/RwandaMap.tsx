"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Map as LeafletMap, Marker } from "leaflet";
import { cn } from "@/lib/cn";

export type MapPoint = {
  slug: string;
  name: string;
  region: string;
  summary: string;
  coords: [number, number];
  category: string;
};

// Leaflet markers are raw HTML, so colours come from the token CSS variables directly.
const markerHtml = (active: boolean) => `
  <span style="display:grid;place-items:center;width:34px;height:34px;border-radius:var(--orx-radius-full);color:var(--orx-mist-white);background:${active ? "var(--orx-virunga-tan)" : "var(--orx-kivu-blue)"};box-shadow:0 0 0 4px color-mix(in srgb,var(--orx-mist-white) 90%,transparent),var(--orx-elevation-2);transition:background .3s">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M5 11a7 7 0 0 1 14 0Z"/>
      <rect x="4" y="13" width="16" height="2" rx="1"/>
      <rect x="7" y="16.5" width="10" height="2" rx="1"/>
    </svg>
  </span>`;

/**
 * Interactive destination map (Leaflet + OpenStreetMap). Loads only when it
 * scrolls into view. The list beside the map provides an accessible,
 * keyboard-friendly way to explore the same destinations.
 */
export function RwandaMap({ points }: { points: MapPoint[] }) {
  const wrapper = useRef<HTMLDivElement>(null);
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const markers = useRef<Record<string, Marker>>({});
  const [active, setActive] = useState(points[0]?.slug);
  const [inView, setInView] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = wrapper.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setInView(true), io.disconnect()), { rootMargin: "300px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || !container.current || mapRef.current) return;
    let cancelled = false;
    (async () => {
      const L = (await import("leaflet")).default;
      await import("leaflet/dist/leaflet.css");
      if (cancelled || !container.current) return;
      const map = L.map(container.current, {
        center: [-1.95, 29.9],
        zoom: 8,
        minZoom: 7,
        maxZoom: 13,
        scrollWheelZoom: false,
        zoomControl: true,
        maxBounds: [[-3.4, 28.2], [-0.6, 31.6]],
      });
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        className: "orx-tiles",
      }).addTo(map);
      for (const p of points) {
        const m = L.marker(p.coords, {
          title: p.name,
          alt: p.name,
          keyboard: true,
          icon: L.divIcon({ html: markerHtml(false), className: "", iconSize: [34, 34], iconAnchor: [17, 17] }),
        }).addTo(map);
        m.on("click", () => setActive(p.slug));
        markers.current[p.slug] = m;
      }
      mapRef.current = map;
      setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [inView, points]);

  useEffect(() => () => {
    mapRef.current?.remove();
    mapRef.current = null;
  }, []);

  useEffect(() => {
    if (!ready || !active) return;
    (async () => {
      const L = (await import("leaflet")).default;
      for (const [slug, m] of Object.entries(markers.current)) {
        m.setIcon(L.divIcon({ html: markerHtml(slug === active), className: "", iconSize: [34, 34], iconAnchor: [17, 17] }));
        m.setZIndexOffset(slug === active ? 1000 : 0);
      }
      const p = points.find((x) => x.slug === active);
      if (p) mapRef.current?.panTo(p.coords, { animate: true, duration: 0.8 });
    })();
  }, [active, ready, points]);

  const current = points.find((p) => p.slug === active);

  return (
    <div ref={wrapper} className="grid overflow-hidden border border-line bg-mist lg:grid-cols-12">
      <div className="relative min-h-[24rem] lg:col-span-8 lg:min-h-[36rem]">
        <div ref={container} className="absolute inset-0" role="region" aria-label="Map of destinations in Rwanda" />
        {!ready && (
          <div className="pattern-diamond-sand absolute inset-0 grid place-items-center">
            <p className="bg-mist px-4 py-2 text-body-small text-stone">Loading map…</p>
          </div>
        )}
        <style>{`.orx-tiles{filter:sepia(.35) saturate(.65) hue-rotate(-8deg) brightness(1.03) contrast(.95)}`}</style>
      </div>
      <div className="flex flex-col border-t border-line lg:col-span-4 lg:border-t-0 lg:border-l">
        <ul className="divide-y divide-line" aria-label="Destinations">
          {points.map((p) => (
            <li key={p.slug}>
              <button
                type="button"
                onClick={() => setActive(p.slug)}
                aria-pressed={p.slug === active}
                className={cn(
                  "flex w-full items-center justify-between gap-4 px-6 py-3.5 text-left transition-colors",
                  p.slug === active ? "bg-kivu text-mist" : "hover:bg-sand-soft",
                )}
              >
                <span className="font-semibold">{p.name}</span>
                <span className={cn("text-label", p.slug === active ? "text-sand" : "text-stone")}>{p.category}</span>
              </button>
            </li>
          ))}
        </ul>
        {current && (
          <div className="mt-auto border-t border-line p-6" aria-live="polite">
            <p className="t-label text-teal">{current.region}</p>
            <p className="mt-3 text-body leading-relaxed text-stone">{current.summary}</p>
            <Link href={`/discover/${current.slug}`} className="btn-ghost-link mt-4 text-kivu">
              Discover {current.name} <span aria-hidden="true">→</span>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
