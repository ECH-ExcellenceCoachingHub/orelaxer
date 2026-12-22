"use client";

import { useActionState } from "react";
import { Banner, Button } from "@/components/orx";
import { runRecurring, type RunState } from "@/lib/admin/actions";
import { fill } from "@/lib/mall/text";

/** Runs the deadline job on demand and reports what it did. */
export function RunRecurringButton({ label, hint, done }: { label: string; hint: string; done: string }) {
  const [state, action, pending] = useActionState<RunState>(runRecurring, null);
  return (
    <form action={action} className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" variant="secondary" icon="repeat" loading={pending}>
          {label}
        </Button>
        <p className="text-caption text-fg-muted">{hint}</p>
      </div>
      <div role="status">
        {state?.result && <Banner tone="success">{fill(done, { ...state.result })}</Banner>}
        {state?.error && <Banner tone="error">{state.error}</Banner>}
      </div>
    </form>
  );
}
