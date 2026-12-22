"use client";

import { useActionState } from "react";
import { Button, TextField } from "@/components/orx";
import { saveSettings } from "@/lib/admin/actions";
import { localPhone } from "@/lib/mall/text";
import type { AdminSettings } from "@/lib/mall/types";
import type { adminEn } from "@/i18n/dictionaries/admin-en";
import { CheckField, FormMessage, Section } from "./fields";

/** ADM-053: deadlines, reminder, feature switch and support contacts. */
export function SettingsForm({ settings, t }: { settings: AdminSettings; t: typeof adminEn }) {
  const [state, action, pending] = useActionState(saveSettings, null);
  const s = t.settings;
  return (
    <form action={action} className="flex flex-col gap-6">
      <FormMessage state={state} />
      <Section title={s.weeklySection}>
        <CheckField name="weeklyBasketsEnabled" label={s.weeklyEnabled} hint={s.weeklyEnabledHint} defaultChecked={settings.weeklyBasketsEnabled} />
        <TextField name="recurringCutoffHours" label={s.cutoff} hint={s.cutoffHint} type="number" inputMode="numeric" min={1} max={336} required defaultValue={settings.recurringCutoffHours} />
        <TextField name="reminderHours" label={s.reminder} hint={s.reminderHint} type="number" inputMode="numeric" min={0} max={168} required defaultValue={settings.reminderHours} />
      </Section>
      <Section title={s.contactSection}>
        <TextField name="supportPhone" label={s.supportPhone} hint={s.optional} type="tel" autoComplete="off" defaultValue={settings.supportPhone ? localPhone(settings.supportPhone) : ""} />
        <TextField name="supportWhatsapp" label={s.supportWhatsapp} hint={s.optional} type="tel" autoComplete="off" defaultValue={settings.supportWhatsapp ? localPhone(settings.supportWhatsapp) : ""} />
        <TextField name="supportEmail" label={s.supportEmail} hint={s.optional} type="email" autoComplete="off" defaultValue={settings.supportEmail ?? ""} />
      </Section>
      <div>
        <Button type="submit" loading={pending}>
          {pending ? t.saving : s.save}
        </Button>
      </div>
    </form>
  );
}
