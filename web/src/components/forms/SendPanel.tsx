"use client";

import { useState } from "react";
import { WhatsAppGlyph } from "@/components/ui/BrandIcon";
import { whatsappUrl } from "@/lib/whatsapp";
import { EmailSend } from "./EmailSend";

/**
 * Shared "send" step for inquiry forms. Opens WhatsApp with the prepared
 * message (never sends automatically), with email and copy fallbacks. If the
 * form is invalid, the button triggers validation instead of opening WhatsApp.
 */
export function SendPanel({
  message,
  valid,
  onInvalid,
  whatsappNumber,
  email,
  subject,
  label = "Send request on WhatsApp",
}: {
  message: string;
  valid: boolean;
  onInvalid: () => void;
  whatsappNumber: string;
  email: string;
  subject: string;
  label?: string;
}) {
  const [status, setStatus] = useState<"idle" | "opened" | "emailed" | "copied" | "copy-failed">("idle");
  const wa = whatsappUrl(message, whatsappNumber);

  const copy = async () => {
    if (!valid) return onInvalid();
    try {
      await navigator.clipboard.writeText(message);
      setStatus("copied");
    } catch {
      setStatus("copy-failed");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        {wa ? (
          <a
            href={valid ? wa : undefined}
            target="_blank"
            rel="noopener noreferrer"
            role={valid ? undefined : "button"}
            tabIndex={0}
            onClick={(e) => {
              if (!valid) {
                e.preventDefault();
                onInvalid();
              } else setStatus("opened");
            }}
            onKeyDown={(e) => {
              if (!valid && (e.key === "Enter" || e.key === " ")) {
                e.preventDefault();
                onInvalid();
              }
            }}
            className="btn btn-primary w-full sm:w-auto"
          >
            <WhatsAppGlyph size={18} />
            {label}
          </a>
        ) : (
          <p className="border-l-2 border-tan bg-sand-soft px-4 py-3 text-body-small leading-relaxed text-ink">
            Our WhatsApp line is being set up. Please send your request by email or copy it below, and we&rsquo;ll reply as soon as we can.
          </p>
        )}
        <EmailSend
          email={email}
          subject={subject}
          message={message}
          valid={valid}
          onInvalid={onInvalid}
          onSent={() => setStatus("emailed")}
          className={wa ? "btn btn-outline w-full sm:w-auto" : "btn btn-primary w-full sm:w-auto"}
        />
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <button type="button" onClick={copy} className={!wa && !/.+@.+\..+/.test(email) ? "btn btn-primary" : "btn-ghost-link text-kivu"}>
          Copy request text
        </button>
      </div>
      <div aria-live="polite" className="text-body-small leading-relaxed text-stone">
        {status === "opened" && (
          <p>WhatsApp should now be open with your message. Review it and press send there. This is a request for assistance, not a confirmed booking.</p>
        )}
        {status === "emailed" && (
          <p>Your email app should now be open with your request written out. Press send there. This is a request for assistance, not a confirmed booking.</p>
        )}
        {status === "copied" && <p>Copied. Paste it into WhatsApp, email or any message app.</p>}
        {status === "copy-failed" && <p className="field-error">Copying isn&rsquo;t available in this browser. Please select the preview text and copy it manually.</p>}
      </div>
      <details className="border-t border-line pt-4">
        <summary className="cursor-pointer text-body-small font-semibold text-kivu">Preview the message</summary>
        <pre className="mt-3 whitespace-pre-wrap break-words bg-card p-4 font-sans text-caption leading-relaxed text-ink">{message}</pre>
      </details>
    </div>
  );
}
