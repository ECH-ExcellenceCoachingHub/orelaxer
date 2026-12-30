import { isEmailConfigured, site } from "@/config/site";
import { contextMessage, contextSubject, mailtoUrl, type WhatsAppContext } from "@/lib/whatsapp";
import { cn } from "@/lib/cn";
import { BrandIcon } from "./BrandIcon";

/**
 * Email twin of WhatsAppLink: the same prefilled message, opened in the
 * visitor's email app. Hidden when no company email is configured.
 */
export function EmailLink({
  context = { kind: "general" },
  children,
  className,
  variant = "outline",
  showIcon = true,
}: {
  context?: WhatsAppContext;
  children: React.ReactNode;
  className?: string;
  variant?: "primary" | "outline" | "light" | "link";
  showIcon?: boolean;
}) {
  if (!isEmailConfigured) return null;
  return (
    <a
      href={mailtoUrl(site.contact.email, contextSubject(context), contextMessage(context))}
      className={cn(variant === "link" ? "btn-ghost-link" : `btn btn-${variant}`, className)}
      aria-label={typeof children === "string" ? `${children} (opens your email app)` : undefined}
    >
      {showIcon && <BrandIcon name="mail" size={variant === "link" ? 16 : 18} />}
      {children}
    </a>
  );
}
