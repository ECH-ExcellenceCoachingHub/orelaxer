import Link from "next/link";
import { isWhatsAppConfigured } from "@/config/site";
import { contextMessage, whatsappUrl, type WhatsAppContext } from "@/lib/whatsapp";
import { cn } from "@/lib/cn";
import { WhatsAppGlyph } from "./BrandIcon";

/**
 * Context-aware WhatsApp button. Prefills a message relevant to the page
 * (destination, experience, stay, transport...). When the company number is
 * not yet configured, it falls back to the journey planner so no button is dead.
 */
export function WhatsAppLink({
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
  const cls = cn(variant === "link" ? "btn-ghost-link" : `btn btn-${variant}`, className);
  const icon = showIcon ? <WhatsAppGlyph size={variant === "link" ? 16 : 18} /> : null;

  if (!isWhatsAppConfigured) {
    const topic = "name" in context ? context.name : "title" in context ? context.title : "";
    const href = topic ? `/plan?about=${encodeURIComponent(topic)}` : "/plan";
    return (
      <Link href={href} className={cls}>
        {icon}
        {children}
      </Link>
    );
  }

  return (
    <a
      href={whatsappUrl(contextMessage(context)) ?? "/plan"}
      target="_blank"
      rel="noopener noreferrer"
      className={cls}
      aria-label={typeof children === "string" ? `${children} (opens WhatsApp)` : undefined}
    >
      {icon}
      {children}
    </a>
  );
}
