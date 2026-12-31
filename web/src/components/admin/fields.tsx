"use client";

import { useId, type ComponentProps, type ReactNode } from "react";
import { Banner } from "@/components/orx";
import type { FormState } from "@/lib/admin/actions";

/** A labelled checkbox with an optional hint. */
export function CheckField({ name, label, hint, defaultChecked }: { name: string; label: string; hint?: string; defaultChecked?: boolean }) {
  const id = useId();
  return (
    <div className="flex gap-3">
      <input
        id={id}
        type="checkbox"
        name={name}
        defaultChecked={defaultChecked}
        aria-describedby={hint ? `${id}-hint` : undefined}
        className="mt-1 size-5 shrink-0 accent-action"
      />
      <div className="flex flex-col gap-1">
        <label htmlFor={id} className="text-body-small font-semibold text-fg">
          {label}
        </label>
        {hint && (
          <p id={`${id}-hint`} className="text-caption text-fg-muted">
            {hint}
          </p>
        )}
      </div>
    </div>
  );
}

/** A labelled multi-line text box with an optional hint. */
export function TextAreaField({ label, hint, id: idProp, ...area }: ComponentProps<"textarea"> & { label: string; hint?: string }) {
  const auto = useId();
  const id = idProp ?? auto;
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-body-small font-semibold text-fg">
        {label}
      </label>
      <textarea
        id={id}
        rows={3}
        {...area}
        aria-describedby={hint ? `${id}-hint` : undefined}
        className="min-h-24 w-full resize-y rounded-sm border border-control-border bg-card px-4 py-3 text-body text-fg focus:border-focus focus:outline-2 focus:-outline-offset-1 focus:outline-focus"
      />
      {hint && (
        <p id={`${id}-hint`} className="text-caption text-fg-muted">
          {hint}
        </p>
      )}
    </div>
  );
}

/** Seven weekday checkboxes sharing one name; values are ISO weekdays. */
export function DayPicker({ name, legend, hint, days, selected }: { name: string; legend: string; hint?: string; days: { value: number; label: string }[]; selected: number[] }) {
  const id = useId();
  return (
    <fieldset className="flex flex-col gap-2" aria-describedby={hint ? `${id}-hint` : undefined}>
      <legend className="mb-2 text-body-small font-semibold text-fg">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {days.map((d) => (
          <label
            key={d.value}
            className="flex min-h-touch cursor-pointer items-center gap-2 rounded-sm border border-control-border bg-card px-3 text-body-small text-fg has-checked:border-action has-checked:bg-info-tint"
          >
            <input type="checkbox" name={name} value={d.value} defaultChecked={selected.includes(d.value)} className="size-4 accent-action" />
            {d.label}
          </label>
        ))}
      </div>
      {hint && (
        <p id={`${id}-hint`} className="text-caption text-fg-muted">
          {hint}
        </p>
      )}
    </fieldset>
  );
}

/** Result of the last submit, announced politely. */
export function FormMessage({ state }: { state: FormState }) {
  if (!state) return null;
  return (
    <div role={state.error ? "alert" : "status"}>
      {state.error ? <Banner tone="error">{state.error}</Banner> : state.message ? <Banner tone="success">{state.message}</Banner> : null}
    </div>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="flex flex-col gap-5 rounded-md border border-hairline bg-card p-5">
      <h2 id={id} className="text-title font-semibold text-fg">
        {title}
      </h2>
      {children}
    </section>
  );
}
