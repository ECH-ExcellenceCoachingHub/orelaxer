"use client";

import { useActionState, useId } from "react";
import { Button, TextField } from "@/components/orx";
import { restoreSitePhoto, saveSitePhoto } from "@/lib/admin/actions";
import { fill } from "@/lib/mall/text";
import type { SitePhoto } from "@/lib/site-photo";
import type { adminEn } from "@/i18n/dictionaries/admin-en";
import { ConfirmAction } from "./ConfirmAction";
import { FormMessage } from "./fields";

/** Replace one website photo, change its text, or put the original back. */
export function SitePhotoForm({
  photoKey,
  replaced,
  original,
  t,
}: {
  photoKey: string;
  replaced: SitePhoto | null;
  original: { caption: string; alt: string };
  t: typeof adminEn;
}) {
  const [state, action, pending] = useActionState(saveSitePhoto.bind(null, photoKey), null);
  const p = t.photos;
  const fileId = useId();

  return (
    <div className="flex flex-col gap-5">
      <form action={action} className="flex flex-col gap-5">
        <FormMessage state={state} />
        <div className="flex flex-col gap-2">
          <label htmlFor={fileId} className="text-body-small font-semibold text-fg">
            {p.upload}
          </label>
          <input
            id={fileId}
            type="file"
            name="file"
            accept="image/jpeg,image/png,image/webp"
            required={!replaced}
            aria-describedby={`${fileId}-hint`}
            className="text-body-small text-fg file:mr-3 file:min-h-touch file:cursor-pointer file:rounded-sm file:border file:border-control-border file:bg-card file:px-3 file:text-body-small file:text-fg hover:file:bg-mist-white"
          />
          <p id={`${fileId}-hint`} className="text-caption text-fg-muted">
            {p.uploadHint} {replaced ? p.uploadOptional : ""}
          </p>
        </div>
        <TextField name="caption" label={p.caption} hint={fill(p.captionHint, { text: original.caption })} maxLength={200} defaultValue={replaced?.caption ?? ""} />
        <TextField name="alt" label={p.alt} hint={fill(p.altHint, { text: original.alt })} maxLength={300} defaultValue={replaced?.alt ?? ""} />
        <TextField name="credit" label={p.credit} hint={p.creditHint} maxLength={200} defaultValue={replaced?.credit ?? ""} />
        <div>
          <Button type="submit" loading={pending}>
            {pending ? p.saving : p.save}
          </Button>
        </div>
      </form>
      {replaced && (
        <div>
          <ConfirmAction
            label={p.restore}
            question={p.restoreConfirm}
            confirmLabel={p.restore}
            keepLabel={p.keep}
            icon="trash"
            action={restoreSitePhoto.bind(null, photoKey)}
          />
        </div>
      )}
    </div>
  );
}
