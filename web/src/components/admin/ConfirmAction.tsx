"use client";

import { useState, useTransition } from "react";
import { Banner, Button, type ButtonVariant } from "@/components/orx";
import type { UiIconName } from "@/components/orx";
import type { ActionResult } from "@/lib/admin/actions";

/** A destructive button with an inline "are you sure?" step. */
export function ConfirmAction({
  label,
  question,
  confirmLabel,
  keepLabel,
  action,
  icon,
  variant = "tertiary",
}: {
  label: string;
  question: string;
  confirmLabel: string;
  keepLabel: string;
  action: () => Promise<ActionResult>;
  icon?: UiIconName;
  variant?: ButtonVariant;
}) {
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  if (!confirming) {
    return (
      <Button variant={variant} icon={icon} onClick={() => setConfirming(true)}>
        {label}
      </Button>
    );
  }
  return (
    <div className="flex flex-col gap-3 rounded-md border border-hairline bg-card p-4" role="group" aria-label={label}>
      <p className="text-body-small text-fg">{question}</p>
      {error && <Banner tone="error">{error}</Banner>}
      <div className="flex flex-wrap gap-2">
        <Button
          variant="danger"
          loading={pending}
          onClick={() =>
            startTransition(async () => {
              const res = await action();
              if (res?.error) setError(res.error);
              else setConfirming(false);
            })
          }
        >
          {confirmLabel}
        </Button>
        <Button variant="secondary" disabled={pending} onClick={() => setConfirming(false)}>
          {keepLabel}
        </Button>
      </div>
    </div>
  );
}
