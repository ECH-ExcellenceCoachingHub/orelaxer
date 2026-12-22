"use client";

import { useId, type ComponentProps } from "react";
import { cn } from "@/lib/cn";

/** Labelled input with hint and error. 16px text so iOS never zooms; control-border meets 3:1. */
export function TextField({
  label,
  hint,
  error,
  className,
  id: idProp,
  ...input
}: Omit<ComponentProps<"input">, "size"> & { label: string; hint?: string; error?: string }) {
  const auto = useId();
  const id = idProp ?? auto;
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label htmlFor={id} className="text-body-small font-semibold text-fg">
        {label}
      </label>
      <input
        id={id}
        {...input}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          "min-h-touch w-full rounded-sm border bg-card px-4 py-3 text-body text-fg placeholder:text-fg-muted",
          "focus:border-focus focus:outline-2 focus:-outline-offset-1 focus:outline-focus",
          error ? "border-error" : "border-control-border",
        )}
      />
      {hint && !error && (
        <p id={`${id}-hint`} className="text-caption text-fg-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-caption text-error">
          {error}
        </p>
      )}
    </div>
  );
}
