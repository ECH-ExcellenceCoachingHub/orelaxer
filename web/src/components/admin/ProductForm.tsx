"use client";

import { useActionState, useId } from "react";
import { Button, TextField } from "@/components/orx";
import { saveProduct } from "@/lib/admin/actions";
import type { AdminCategory, AdminProduct, AdminSupplier } from "@/lib/mall/types";
import type { adminEn } from "@/i18n/dictionaries/admin-en";
import { CheckField, FormMessage } from "./fields";

const control =
  "min-h-touch w-full rounded-sm border border-control-border bg-card px-4 py-3 text-body text-fg focus:border-focus focus:outline-2 focus:-outline-offset-1 focus:outline-focus";

/** A product's name, price, unit, category, supplier and visibility. Photos are handled separately. */
export function ProductForm({
  product,
  categories,
  suppliers,
  t,
}: {
  product: AdminProduct | null;
  categories: AdminCategory[];
  suppliers: AdminSupplier[];
  t: typeof adminEn;
}) {
  const [state, action, pending] = useActionState(saveProduct.bind(null, product?.id ?? null), null);
  const p = t.products;
  const ids = { category: useId(), supplier: useId(), description: useId(), descriptionRw: useId(), rw: useId() };
  // A single supplier needs no choice.
  const onlySupplier = suppliers.length === 1 ? suppliers[0].id : "";

  return (
    <form action={action} className="flex flex-col gap-5">
      <FormMessage state={state} />
      <TextField name="name" label={p.name} hint={p.nameHint} required minLength={2} maxLength={120} defaultValue={product?.name ?? ""} />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField name="priceRwf" label={p.priceRwf} hint={p.priceHint} type="number" inputMode="numeric" min={1} step={1} required defaultValue={product?.priceRwf ?? ""} />
        <TextField name="unit" label={p.unit} hint={p.unitHint} required maxLength={40} defaultValue={product?.unit ?? ""} />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <label htmlFor={ids.category} className="text-body-small font-semibold text-fg">
            {p.category}
          </label>
          <select id={ids.category} name="categoryId" required defaultValue={product?.categoryId ?? ""} className={control}>
            <option value="" disabled>
              {p.chooseCategory}
            </option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
                {c.active ? "" : ` (${p.hidden})`}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor={ids.supplier} className="text-body-small font-semibold text-fg">
            {p.supplier}
          </label>
          <select id={ids.supplier} name="supplierId" required defaultValue={product?.supplierId ?? onlySupplier} className={control}>
            <option value="" disabled>
              {p.chooseSupplier}
            </option>
            {suppliers.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor={ids.description} className="text-body-small font-semibold text-fg">
          {p.description}
        </label>
        <textarea
          id={ids.description}
          name="description"
          rows={3}
          maxLength={2000}
          defaultValue={product?.description ?? ""}
          aria-describedby={`${ids.description}-hint`}
          className={`${control} min-h-24 resize-y`}
        />
        <p id={`${ids.description}-hint`} className="text-caption text-fg-muted">
          {p.descriptionHint}
        </p>
      </div>
      <fieldset aria-describedby={ids.rw} className="flex flex-col gap-5 rounded-md border border-hairline p-4">
        <legend className="px-1 text-body-small font-semibold text-fg">{p.rwSection}</legend>
        <p id={ids.rw} className="text-caption text-fg-muted">
          {p.rwIntro}
        </p>
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField name="nameRw" label={p.nameRw} hint={p.nameRwHint} lang="rw" maxLength={120} defaultValue={product?.nameRw ?? ""} />
          <TextField name="unitRw" label={p.unitRw} hint={p.unitRwHint} lang="rw" maxLength={40} defaultValue={product?.unitRw ?? ""} />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor={ids.descriptionRw} className="text-body-small font-semibold text-fg">
            {p.descriptionRw}
          </label>
          <textarea
            id={ids.descriptionRw}
            name="descriptionRw"
            lang="rw"
            rows={3}
            maxLength={2000}
            defaultValue={product?.descriptionRw ?? ""}
            className={`${control} min-h-24 resize-y`}
          />
        </div>
      </fieldset>
      <TextField name="slug" label={p.slug} hint={p.slugHint} maxLength={80} pattern="[a-z0-9]+(-[a-z0-9]+)*" defaultValue={product?.slug ?? ""} />
      <CheckField name="active" label={p.active} hint={p.activeHint} defaultChecked={product?.active ?? true} />
      <CheckField name="inStock" label={p.inStockField} hint={p.inStockHint} defaultChecked={product?.inStock ?? true} />
      <div>
        <Button type="submit" loading={pending}>
          {pending ? t.saving : product ? p.save : p.create}
        </Button>
      </div>
    </form>
  );
}
