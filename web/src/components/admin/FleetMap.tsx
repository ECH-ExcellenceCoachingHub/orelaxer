"use client";

import { useEffect, useRef, useState } from "react";
import type { LayerGroup, Map as LeafletMap } from "leaflet";

export type FleetPin = {
  id: string;
  name: string;
  lat: number;
  lng: number;
  stale: boolean;
  label: string;
};

// Leaflet markers are raw HTML, so colours come from the token CSS variables directly.
const pinHtml = (initials: string, stale: boolean) => `
  <span style="display:grid;place-items:center;width:36px;height:36px;border-radius:var(--orx-radius-full);font-family:var(--orx-font-text);font-size:var(--orx-type-label-size);font-weight:600;line-height:1;color:var(--orx-text-inverse);background:${stale ? "var(--orx-stone-grey)" : "var(--orx-action)"};box-shadow:0 0 0 3px var(--orx-white),var(--orx-elevation-2)">${initials}</span>`;

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("")
    .replace(/[<>&"']/g, "") || "•";

/**
 * Drivers' last positions on an OpenStreetMap map (no key needed). The list
 * beside it on the fleet page carries the same facts in text.
 */
export function FleetMap({ pins, label }: { pins: FleetPin[]; label: string }) {
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const layer = useRef<LayerGroup | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const L = (await import("leaflet")).default;
      await import("leaflet/dist/leaflet.css");
      if (cancelled || !container.current || mapRef.current) return;
      const map = L.map(container.current, {
        center: [-1.95, 30.06],
        zoom: 12,
        scrollWheelZoom: false,
      });
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(map);
      layer.current = L.layerGroup().addTo(map);
      mapRef.current = map;
      setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(
    () => () => {
      mapRef.current?.remove();
      mapRef.current = null;
    },
    [],
  );

  // Redraw on every refresh; keep the view unless the drivers changed.
  const key = pins.map((p) => p.id).join(",");
  const fitted = useRef("");
  useEffect(() => {
    if (!ready) return;
    (async () => {
      const L = (await import("leaflet")).default;
      const group = layer.current;
      const map = mapRef.current;
      if (!group || !map) return;
      group.clearLayers();
      for (const p of pins) {
        L.marker([p.lat, p.lng], {
          title: p.label,
          alt: p.label,
          keyboard: true,
          icon: L.divIcon({
            html: pinHtml(initialsOf(p.name), p.stale),
            className: "",
            iconSize: [36, 36],
            iconAnchor: [18, 18],
          }),
        })
          .bindTooltip(p.label)
          .addTo(group);
      }
      if (pins.length > 0 && fitted.current !== key) {
        fitted.current = key;
        map.fitBounds(L.latLngBounds(pins.map((p) => [p.lat, p.lng] as [number, number])), { padding: [48, 48], maxZoom: 15 });
      }
    })();
  }, [ready, pins, key]);

  return (
    <div className="relative h-80 overflow-hidden rounded-md border border-hairline bg-mist-white lg:h-[28rem]">
      <div ref={container} className="absolute inset-0" role="region" aria-label={label} />
    </div>
  );
}
