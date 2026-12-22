"use client";

import { useId, useState } from "react";
import { SelectInput, TextArea, TextInput } from "@/components/forms/Fields";
import { SendPanel } from "@/components/forms/SendPanel";
import { buildContactMessage, type ContactRequest } from "@/lib/whatsapp";

const TOPICS = [
  "Planning a journey",
  "Gorilla trekking",
  "Accommodation",
  "Transport",
  "A group or corporate trip",
  "Something else",
];

export function ContactForm({ whatsappNumber, email }: { whatsappNumber: string; email: string }) {
  const uid = useId();
  const [c, setC] = useState<ContactRequest>({ name: "", email: "", topic: TOPICS[0], message: "" });
  const [showErrors, setShowErrors] = useState(false);
  const set = (k: keyof ContactRequest, v: string) => setC((p) => ({ ...p, [k]: v }));

  const errors: Partial<Record<keyof ContactRequest, string>> = {};
  if (!c.name.trim()) errors.name = "Please tell us your name.";
  if (c.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c.email.trim())) errors.email = "That email address doesn't look quite right.";
  if (c.message.trim().length < 10) errors.message = "Tell us a little more, at least a sentence, so we can help.";
  const valid = Object.keys(errors).length === 0;
  const shown = showErrors ? errors : {};

  const onInvalid = () => {
    setShowErrors(true);
    const first = (["name", "email", "message"] as const).find((k) => errors[k]);
    if (first) document.getElementById(`${uid}-${first}`)?.focus();
  };

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (!valid) onInvalid();
      }}
      className="grid gap-6 sm:grid-cols-2"
    >
      <TextInput id={`${uid}-name`} label="Your name" autoComplete="name" value={c.name} onChange={(v) => set("name", v)} error={shown.name} />
      <TextInput id={`${uid}-email`} label="Email" type="email" autoComplete="email" optional value={c.email} onChange={(v) => set("email", v)} error={shown.email} hint="So we can reply by email if you prefer" />
      <SelectInput id={`${uid}-topic`} label="Topic" value={c.topic} onChange={(v) => set("topic", v)} options={TOPICS} className="sm:col-span-2" />
      <TextArea id={`${uid}-message`} label="Message" rows={6} value={c.message} onChange={(v) => set("message", v)} error={shown.message} className="sm:col-span-2" />
      <div className="sm:col-span-2">
        <SendPanel
          message={buildContactMessage(c)}
          valid={valid}
          onInvalid={onInvalid}
          whatsappNumber={whatsappNumber}
          email={email}
          subject={`Website enquiry: ${c.topic}`}
          label="Send on WhatsApp"
        />
      </div>
    </form>
  );
}
