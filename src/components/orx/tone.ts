import type { StatusTone } from "@orelaxer/tokens/statuses";

/**
 * Tone -> token classes. The tint is the surface; text stays volcanic-ink on it
 * (per the tokens), and the icon carries the tone colour. Never colour alone:
 * every toned element also shows an icon and a word.
 */
export const toneClasses: Record<StatusTone, { surface: string; icon: string; border: string }> = {
  neutral: { surface: "bg-mist-white text-fg", icon: "text-fg-muted", border: "border-hairline" },
  info: { surface: "bg-info-tint text-fg", icon: "text-info", border: "border-info" },
  success: { surface: "bg-success-tint text-fg", icon: "text-success", border: "border-success" },
  warning: { surface: "bg-warning-tint text-fg", icon: "text-warning", border: "border-warning" },
  error: { surface: "bg-error-tint text-fg", icon: "text-error", border: "border-error" },
  recurring: { surface: "bg-recurring-tint text-fg", icon: "text-kivu-teal", border: "border-kivu-teal" },
};
