"use client";

import { cn } from "@/lib/cn";

type Base = { id: string; label: string; error?: string; hint?: string; optional?: boolean; className?: string };

function Label({ id, label, optional }: { id: string; label: string; optional?: boolean }) {
  return (
    <label htmlFor={id} className="field-label">
      {label} {optional && <span className="font-normal text-stone">(optional)</span>}
    </label>
  );
}

function describedBy(id: string, error?: string, hint?: string) {
  return [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
}

function Messages({ id, error, hint }: { id: string; error?: string; hint?: string }) {
  return (
    <>
      {hint && <p id={`${id}-hint`} className="field-hint">{hint}</p>}
      {error && <p id={`${id}-error`} role="alert" className="field-error">{error}</p>}
    </>
  );
}

export function TextInput({
  id, label, error, hint, optional, className, value, onChange, ref, ...rest
}: Base & { value: string; onChange: (v: string) => void; ref?: React.Ref<HTMLInputElement> } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "value" | "id">) {
  return (
    <div className={className}>
      <Label id={id} label={label} optional={optional} />
      <input ref={ref} id={id} className="input" value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={!!error} aria-describedby={describedBy(id, error, hint)} {...rest} />
      <Messages id={id} error={error} hint={hint} />
    </div>
  );
}

export function TextArea({
  id, label, error, hint, optional, className, value, onChange, rows = 5, ...rest
}: Base & { value: string; onChange: (v: string) => void; rows?: number } & Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "onChange" | "value" | "id">) {
  return (
    <div className={className}>
      <Label id={id} label={label} optional={optional} />
      <textarea id={id} rows={rows} className="input min-h-32 resize-y py-3" value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={!!error} aria-describedby={describedBy(id, error, hint)} {...rest} />
      <Messages id={id} error={error} hint={hint} />
    </div>
  );
}

export function SelectInput({
  id, label, error, hint, optional, className, value, onChange, options, placeholder,
}: Base & { value: string; onChange: (v: string) => void; options: readonly string[] | { value: string; label: string }[]; placeholder?: string }) {
  return (
    <div className={className}>
      <Label id={id} label={label} optional={optional} />
      <select id={id} className="input" value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={!!error} aria-describedby={describedBy(id, error, hint)}>
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) => {
          const v = typeof o === "string" ? o : o.value;
          const l = typeof o === "string" ? o : o.label;
          return <option key={v} value={v}>{l}</option>;
        })}
      </select>
      <Messages id={id} error={error} hint={hint} />
    </div>
  );
}

export function Stepper({
  id, label, sub, value, min, max, onChange, error, className,
}: { id: string; label: string; sub?: string; value: number; min: number; max: number; onChange: (v: number) => void; error?: string; className?: string }) {
  const clamp = (v: number) => Math.min(max, Math.max(min, Number.isFinite(v) ? Math.round(v) : min));
  return (
    <div className={className}>
      <label htmlFor={id} className="field-label">
        {label} {sub && <span className="font-normal text-stone">· {sub}</span>}
      </label>
      <div className="flex items-stretch">
        <button type="button" onClick={() => onChange(clamp(value - 1))} disabled={value <= min} className="grid w-12 place-items-center border border-r-0 border-line bg-[#fffdf9] text-xl text-kivu disabled:opacity-35" aria-label={`Fewer ${label.toLowerCase()}`}>−</button>
        <input
          id={id}
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange(clamp(Number(e.target.value)))}
          className="input !rounded-none text-center [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
        />
        <button type="button" onClick={() => onChange(clamp(value + 1))} disabled={value >= max} className="grid w-12 place-items-center border border-l-0 border-line bg-[#fffdf9] text-xl text-kivu disabled:opacity-35" aria-label={`More ${label.toLowerCase()}`}>+</button>
      </div>
      {error && <p id={`${id}-error`} role="alert" className="field-error">{error}</p>}
    </div>
  );
}

export function ChipGroup({
  legend, name, options, value, onChange, type = "radio", columns = "sm:grid-cols-2", className,
}: {
  legend: string;
  name: string;
  options: readonly string[];
  value: string | string[];
  onChange: (v: string) => void;
  type?: "radio" | "checkbox";
  columns?: string;
  className?: string;
}) {
  const isOn = (o: string) => (Array.isArray(value) ? value.includes(o) : value === o);
  return (
    <fieldset className={className}>
      <legend className="field-label">{legend}</legend>
      <div className={cn("grid gap-2.5", columns)}>
        {options.map((o) => (
          <label key={o} className="chip">
            <input type={type} name={name} value={o} checked={isOn(o)} onChange={() => onChange(o)} />
            <span className="chip-mark" aria-hidden="true" />
            {o}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
