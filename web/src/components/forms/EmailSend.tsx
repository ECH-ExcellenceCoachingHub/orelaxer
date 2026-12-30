"use client";

import { gmailUrl, mailtoUrl } from "@/lib/whatsapp";
import { BrandIcon } from "@/components/ui/BrandIcon";

/**
 * "Send by email" for a prepared request: opens the visitor's email app with
 * the message filled in, with a Gmail link for devices without an email app.
 * While the form is invalid, pressing it runs `onInvalid` instead.
 */
export function EmailSend({
  email,
  subject,
  message,
  valid = true,
  onInvalid,
  onSent,
  label = "Send by email",
  className = "btn btn-outline w-full sm:w-auto",
}: {
  email: string;
  subject: string;
  message: string;
  valid?: boolean;
  onInvalid?: () => void;
  onSent?: () => void;
  label?: string;
  className?: string;
}) {
  if (!/.+@.+\..+/.test(email)) return null;
  const guard = (e: React.MouseEvent) => {
    if (!valid) {
      e.preventDefault();
      onInvalid?.();
    } else onSent?.();
  };
  return (
    <div className="flex flex-col gap-1.5">
      <a href={mailtoUrl(email, subject, message)} onClick={guard} className={className}>
        <BrandIcon name="mail" size={18} />
        {label}
      </a>
      <p className="text-caption text-stone">
        No email app on this device?{" "}
        <a href={gmailUrl(email, subject, message)} onClick={guard} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
          Open it in Gmail
        </a>{" "}
        or write to {email}.
      </p>
    </div>
  );
}
