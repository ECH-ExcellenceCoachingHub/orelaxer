"use client";

import { useActionState, useId, useRef, useState } from "react";
import { Button } from "@/components/orx";
import { removeProductImage, uploadProductImage } from "@/lib/admin/actions";
import { adminText, fill } from "@/lib/mall/text";
import { ConfirmAction } from "./ConfirmAction";
import { FormMessage } from "./fields";

/** Upload, replace or remove one product's photo. */
export function ProductPhotoForm({ productId, name, hasPhoto }: { productId: string; name: string; hasPhoto: boolean }) {
  const t = adminText();
  const p = t.products;
  const inputId = useId();
  const form = useRef<HTMLFormElement>(null);
  const [chosen, setChosen] = useState(false);
  const [state, action, pending] = useActionState(uploadProductImage.bind(null, productId), null);

  return (
    <div className="flex flex-col gap-2">
      <form ref={form} action={action} className="flex flex-wrap items-center gap-2" onSubmit={() => setChosen(false)}>
        <label htmlFor={inputId} className="sr-only">
          {fill(p.fileLabel, { name })}
        </label>
        <input
          id={inputId}
          type="file"
          name="file"
          accept="image/jpeg,image/png,image/webp"
          aria-describedby={`${inputId}-hint`}
          onChange={(e) => setChosen((e.target.files?.length ?? 0) > 0)}
          className="max-w-56 text-caption text-fg file:mr-3 file:min-h-touch file:cursor-pointer file:rounded-sm file:border file:border-control-border file:bg-card file:px-3 file:text-body-small file:text-fg hover:file:bg-mist-white"
        />
        <Button type="submit" variant="secondary" icon="plus" loading={pending} disabled={!chosen}>
          {pending ? p.uploading : hasPhoto ? p.replace : p.upload}
        </Button>
      </form>
      <p id={`${inputId}-hint`} className="text-caption text-fg-muted">
        {p.fileHint}
      </p>
      <FormMessage state={state} />
      {hasPhoto && (
        <div>
          <ConfirmAction
            label={p.remove}
            question={fill(p.removeConfirm, { name })}
            confirmLabel={p.remove}
            keepLabel={p.keep}
            icon="trash"
            action={removeProductImage.bind(null, productId)}
          />
        </div>
      )}
    </div>
  );
}
