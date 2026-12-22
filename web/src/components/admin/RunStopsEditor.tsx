"use client";

import { useId, useState, useTransition } from "react";
import { Banner, Button, UiIcon, type UiIconName } from "@/components/orx";
import { setRunStops } from "@/lib/admin/actions";
import type { Stop, StopOrder } from "@/lib/mall/types";
import { adminText, fill, localPhone } from "@/lib/mall/text";

/** ADM-030/033: reorder, remove or add stops while a trip is still planned. */
export function RunStopsEditor({ runId, stops, ready }: { runId: string; stops: Stop[]; ready: StopOrder[] }) {
  const t = adminText().dispatch;
  const selectId = useId();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [adding, setAdding] = useState("");
  const ids = stops.map((s) => s.order.id);

  const save = (next: string[]) =>
    startTransition(async () => {
      setError(null);
      const res = await setRunStops(runId, next);
      if (res?.error) setError(res.error);
      else setAdding("");
    });
  const move = (i: number, by: number) => {
    const next = [...ids];
    [next[i], next[i + by]] = [next[i + by], next[i]];
    save(next);
  };

  return (
    <div className="flex flex-col gap-3" aria-busy={pending || undefined}>
      {error && <Banner tone="error">{error}</Banner>}
      <ol className="flex flex-col divide-y divide-hairline rounded-md border border-hairline">
        {stops.map((s, i) => (
          <li key={s.id} className="flex items-center gap-3 p-3">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-mist-white text-body-small font-semibold text-fg tabular-nums">
              {i + 1}
            </span>
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="text-body-small font-semibold text-fg">
                {s.order.number} · {s.order.customerName ?? localPhone(s.order.contactPhone)}
              </span>
              <span className="truncate text-caption text-fg-muted">{s.order.address}</span>
            </div>
            <div className="flex shrink-0">
              <IconButton icon="chevron-up" label={fill(t.moveUp, { order: s.order.number })} disabled={pending || i === 0} onClick={() => move(i, -1)} />
              <IconButton
                icon="chevron-down"
                label={fill(t.moveDown, { order: s.order.number })}
                disabled={pending || i === stops.length - 1}
                onClick={() => move(i, 1)}
              />
              {stops.length > 1 && (
                <IconButton
                  icon="cross"
                  label={fill(t.removeStop, { order: s.order.number })}
                  disabled={pending}
                  onClick={() => save(ids.filter((id) => id !== s.order.id))}
                />
              )}
            </div>
          </li>
        ))}
      </ol>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
        <div className="flex flex-1 flex-col gap-2">
          <label htmlFor={selectId} className="text-caption font-semibold text-fg">
            {t.addStop}
          </label>
          <select
            id={selectId}
            value={adding}
            onChange={(e) => setAdding(e.target.value)}
            disabled={pending || ready.length === 0}
            className="min-h-touch w-full rounded-sm border border-control-border bg-card px-3 text-body-small text-fg focus:border-focus focus:outline-2 focus:-outline-offset-1 focus:outline-focus"
          >
            <option value="">{ready.length === 0 ? t.addStopNone : "—"}</option>
            {ready.map((o) => (
              <option key={o.id} value={o.id}>
                {o.number} · {o.zoneName} · {o.address}
              </option>
            ))}
          </select>
        </div>
        <Button variant="secondary" icon="plus" disabled={!adding} loading={pending} onClick={() => save([...ids, adding])}>
          {t.add}
        </Button>
      </div>
    </div>
  );
}

function IconButton({ icon, label, disabled, onClick }: { icon: UiIconName; label: string; disabled: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-touch place-items-center rounded-sm text-action hover:bg-info-tint focus-visible:outline-2 focus-visible:outline-focus disabled:opacity-30"
    >
      <UiIcon name={icon} className="size-5" />
    </button>
  );
}
