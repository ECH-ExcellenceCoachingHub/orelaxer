import { cn } from "@/lib/cn";
import { UiIcon } from "./icons";

export type TimelineStep = {
  label: string;
  /** Pre-formatted time or note, e.g. "Tue 14:05" or "Expected 15:00–17:00". */
  detail?: string;
  state: "done" | "current" | "upcoming" | "problem";
};

/** Vertical progress for a delivery (or booking). State is shown by icon and words, not colour alone. */
export function DeliveryTimeline({ steps, label, className }: { steps: TimelineStep[]; label: string; className?: string }) {
  return (
    <ol aria-label={label} className={cn("flex flex-col", className)}>
      {steps.map((s, i) => {
        const last = i === steps.length - 1;
        const dot = {
          done: "bg-success text-fg-inverse",
          current: "bg-action text-fg-inverse ring-4 ring-info-tint",
          upcoming: "border-2 border-control-border bg-card",
          problem: "bg-error text-fg-inverse",
        }[s.state];
        return (
          <li key={`${s.label}-${i}`} className="flex gap-3" aria-current={s.state === "current" ? "step" : undefined}>
            <div className="flex flex-col items-center">
              <span className={cn("grid size-6 shrink-0 place-items-center rounded-full", dot)}>
                {s.state === "done" && <UiIcon name="check" className="size-3.5" />}
                {s.state === "problem" && <UiIcon name="alert" className="size-3.5" />}
              </span>
              {!last && <span className={cn("w-0.5 flex-1", s.state === "done" ? "bg-success" : "bg-hairline")} />}
            </div>
            <div className={cn("pb-6", last && "pb-0")}>
              <p className={cn("text-body", s.state === "upcoming" ? "text-fg-muted" : "font-semibold text-fg")}>
                {s.label}
                <span className="sr-only">
                  {" "}
                  ({{ done: "done", current: "in progress", upcoming: "not yet", problem: "needs attention" }[s.state]})
                </span>
              </p>
              {s.detail && <p className="text-caption text-fg-muted">{s.detail}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
