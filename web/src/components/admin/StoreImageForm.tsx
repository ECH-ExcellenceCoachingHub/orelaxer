"use client";

import Image from "next/image";
import { useActionState, useId, useState } from "react";
import { Button } from "@/components/orx";
import { removeStoreImage, uploadStoreImage } from "@/lib/admin/actions";
import { adminText, storeImage } from "@/lib/mall/text";
import { ConfirmAction } from "./ConfirmAction";
import { FormMessage } from "./fields";

/** Upload, replace or remove a store's logo (square) or cover photo (wide). */
export function StoreImageForm({ storeId, storeName, image, url }: { storeId: string; storeName: string; image: "logo" | "cover"; url: string | null }) {
  const t = adminText();
  const s = t.stores;
  const p = t.products;
  const inputId = useId();
  const [chosen, setChosen] = useState(false);
  const [state, action, pending] = useActionState(uploadStoreImage.bind(null, storeId, image), null);
  const label = image === "logo" ? s.logo : s.cover;
  const shown = storeImage(url, `${storeName}: ${label}`);

  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-body font-semibold text-fg">{label}</h3>
      <div
        className={
          image === "logo"
            ? "relative size-32 overflow-hidden rounded-md border border-hairline bg-mist-white"
            : "relative aspect-video w-full max-w-md overflow-hidden rounded-md border border-hairline bg-mist-white"
        }
      >
        {shown ? (
          <Image src={shown.src} alt={shown.alt} fill sizes={image === "logo" ? "128px" : "448px"} className="object-cover" />
        ) : (
          <p className="flex size-full items-center justify-center p-2 text-center text-caption text-fg-muted">{image === "logo" ? s.noLogo : s.noCover}</p>
        )}
      </div>
      <form action={action} className="flex flex-wrap items-center gap-2" onSubmit={() => setChosen(false)}>
        <label htmlFor={inputId} className="sr-only">
          {label}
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
          {pending ? p.uploading : url ? p.replace : p.upload}
        </Button>
      </form>
      <p id={`${inputId}-hint`} className="text-caption text-fg-muted">
        {image === "logo" ? s.logoHint : s.coverHint}
      </p>
      <FormMessage state={state} />
      {url && (
        <div>
          <ConfirmAction
            label={p.remove}
            question={`${p.remove}: ${label}?`}
            confirmLabel={p.remove}
            keepLabel={p.keep}
            icon="trash"
            action={removeStoreImage.bind(null, storeId, image)}
          />
        </div>
      )}
    </div>
  );
}
