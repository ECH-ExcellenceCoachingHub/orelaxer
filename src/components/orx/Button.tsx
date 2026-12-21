import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { UiIcon, type UiIconName } from "./icons";

export type ButtonVariant = "primary" | "secondary" | "tertiary" | "danger";

const base =
  "inline-flex min-h-touch min-w-touch items-center justify-center gap-2 rounded-sm px-6 text-button font-semibold " +
  "transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus " +
  "disabled:pointer-events-none disabled:opacity-45 aria-disabled:pointer-events-none aria-disabled:opacity-45";

const variants: Record<ButtonVariant, string> = {
  /** The one action colour. One primary per view. */
  primary: "bg-action text-fg-inverse hover:bg-action-pressed active:bg-action-pressed",
  secondary: "border-[1.5px] border-action bg-transparent text-action hover:bg-info-tint",
  tertiary: "px-3 text-action underline-offset-4 hover:underline",
  /** Destructive admin actions only (cancel order, refund). */
  danger: "bg-error text-fg-inverse hover:opacity-90",
};

type Common = {
  variant?: ButtonVariant;
  icon?: UiIconName;
  iconEnd?: UiIconName;
  fullWidth?: boolean;
  /** Shows a busy state and blocks repeat presses (e.g. while a payment starts). */
  loading?: boolean;
  children: ReactNode;
  className?: string;
};

type AsButton = Common & Omit<ComponentProps<"button">, keyof Common> & { href?: undefined };
type AsLink = Common & Omit<ComponentProps<typeof Link>, keyof Common> & { href: string };

/** Button labels are sentence case ("Add to basket"), never capitals. */
export function Button(props: AsButton | AsLink) {
  const { variant = "primary", icon, iconEnd, fullWidth, loading, children, className, ...rest } = props;
  const classes = cn(base, variants[variant], fullWidth && "w-full", className);
  const content = (
    <>
      {loading ? <Spinner /> : icon && <UiIcon name={icon} className="size-5" />}
      <span>{children}</span>
      {iconEnd && !loading && <UiIcon name={iconEnd} className="size-5" />}
    </>
  );

  if (typeof rest.href === "string") {
    const linkProps = rest as Omit<AsLink, keyof Common>;
    return (
      <Link {...linkProps} className={classes} aria-disabled={loading || undefined} aria-busy={loading || undefined}>
        {content}
      </Link>
    );
  }
  const { type = "button", disabled, ...buttonProps } = rest as Omit<AsButton, keyof Common>;
  return (
    <button {...buttonProps} type={type} disabled={disabled || loading} aria-busy={loading || undefined} className={classes}>
      {content}
    </button>
  );
}

function Spinner() {
  return <span aria-hidden="true" className="size-5 animate-spin rounded-full border-2 border-current border-r-transparent" />;
}
