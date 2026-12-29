"use client";

import { useActionState } from "react";
import { Button, TextField } from "@/components/orx";
import { saveCategory } from "@/lib/admin/actions";
import type { AdminCategory } from "@/lib/mall/types";
import type { adminEn } from "@/i18n/dictionaries/admin-en";
import { CheckField, FormMessage } from "./fields";

/** One shop category: name, web address, position and visibility. */
export function CategoryForm({ category, t }: { category: AdminCategory | null; t: typeof adminEn }) {
  const [state, action, pending] = useActionState(saveCategory.bind(null, category?.id ?? null), null);
  const c = t.categories;
  return (
    <form action={action} className="flex flex-col gap-5">
      <FormMessage state={state} />
      <TextField name="name" label={c.name} hint={c.nameHint} required minLength={2} maxLength={80} defaultValue={category?.name ?? ""} />
      <TextField name="nameRw" label={c.nameRw} hint={c.nameRwHint} lang="rw" maxLength={80} defaultValue={category?.nameRw ?? ""} />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField name="slug" label={c.slug} hint={c.slugHint} maxLength={60} pattern="[a-z0-9]+(-[a-z0-9]+)*" defaultValue={category?.slug ?? ""} />
        <TextField name="sortOrder" label={c.sortOrder} type="number" inputMode="numeric" min={0} defaultValue={category?.sortOrder ?? 0} />
      </div>
      <CheckField name="active" label={c.active} defaultChecked={category?.active ?? true} />
      <div>
        <Button type="submit" loading={pending}>
          {pending ? t.saving : category ? c.save : c.create}
        </Button>
      </div>
    </form>
  );
}
