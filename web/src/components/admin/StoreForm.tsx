"use client";

import { useActionState } from "react";
import { Button, TextField } from "@/components/orx";
import { saveStore } from "@/lib/admin/actions";
import type { AdminSupplier } from "@/lib/mall/types";
import type { adminEn } from "@/i18n/dictionaries/admin-en";
import { CheckField, FormMessage, TextAreaField } from "./fields";

/** A store's name, area, description and whether customers see it. Logo and cover are handled separately. */
export function StoreForm({ store, t }: { store: AdminSupplier | null; t: typeof adminEn }) {
  const [state, action, pending] = useActionState(saveStore.bind(null, store?.id ?? null), null);
  const s = t.stores;
  return (
    <form action={action} className="flex flex-col gap-5">
      <FormMessage state={state} />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField name="name" label={s.name} hint={s.nameHint} required minLength={2} maxLength={120} defaultValue={store?.name ?? ""} />
        <TextField name="area" label={s.area} hint={s.areaHint} maxLength={80} defaultValue={store?.area ?? ""} />
      </div>
      <TextAreaField name="description" label={s.description} hint={s.descriptionHint} maxLength={600} defaultValue={store?.description ?? ""} />
      <TextAreaField name="descriptionRw" label={s.descriptionRw} hint={s.descriptionRwHint} lang="rw" maxLength={600} defaultValue={store?.descriptionRw ?? ""} />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField name="phone" label={s.phone} hint={s.phoneHint} type="tel" inputMode="tel" minLength={9} maxLength={20} defaultValue={store?.phone ?? ""} />
        <TextField name="slug" label={s.slug} hint={s.slugHint} maxLength={60} pattern="[a-z0-9]+(-[a-z0-9]+)*" defaultValue={store?.slug ?? ""} />
      </div>
      <CheckField name="active" label={s.active} hint={s.activeHint} defaultChecked={store?.active ?? true} />
      <div>
        <Button type="submit" loading={pending}>
          {pending ? t.saving : store ? s.save : s.create}
        </Button>
      </div>
    </form>
  );
}
