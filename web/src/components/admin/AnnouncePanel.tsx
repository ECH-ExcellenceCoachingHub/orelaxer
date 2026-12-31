"use client";

import Image from "next/image";
import { useActionState, useState } from "react";
import { Banner, Button, TextField } from "@/components/orx";
import { announceProduct } from "@/lib/admin/actions";
import { adminText, fill, productImage } from "@/lib/mall/text";
import type { AnnouncementStatus } from "@/lib/mall/types";
import { CheckField, FormMessage, TextAreaField } from "./fields";

const KIGALI = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Kigali" });
const when = (iso: string | null) => (iso ? KIGALI.format(new Date(iso)) : "");

/** Writes and sends one new-product notification, with a preview of how phones show it. */
export function AnnouncePanel({ productId, name, status }: { productId: string; name: string; status: AnnouncementStatus }) {
  const a = adminText().announce;
  const [title, setTitle] = useState(status.suggestedTitle);
  const [body, setBody] = useState(status.suggestedBody);
  const [state, action, pending] = useActionState(announceProduct.bind(null, productId), null);
  const image = productImage(status.imageUrl, name);
  const sent = state?.ok === true;

  if (!status.canAnnounce) {
    return (
      <div className="flex flex-col gap-3">
        <p className="text-body-small text-fg-muted">{a.intro}</p>
        <Banner tone="warning" title={a.blocked}>
          {status.blockedReason}
        </Banner>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <form action={action} className="flex flex-col gap-5">
        <p className="text-body-small text-fg-muted">{a.intro}</p>
        {!image && <Banner tone="info">{a.noPhoto}</Banner>}
        {status.quietHours && <Banner tone="warning">{a.quiet}</Banner>}
        {status.warning && !sent && (
          <Banner tone="warning">{status.warning === "same_product" ? fill(a.sameProduct, { when: when(status.productAnnouncedAt) }) : fill(a.recent, { when: when(status.lastAnnouncementAt) })}</Banner>
        )}
        <TextField name="title" label={a.title} hint={a.titleHint} required minLength={3} maxLength={65} value={title} onChange={(e) => setTitle(e.target.value)} />
        <TextAreaField name="body" label={a.body} hint={a.bodyHint} required minLength={3} maxLength={180} value={body} onChange={(e) => setBody(e.target.value)} />
        <fieldset className="flex flex-col gap-5 rounded-md border border-hairline p-4">
          <legend className="px-1 text-body-small font-semibold text-fg">{a.rwSection}</legend>
          <p className="text-caption text-fg-muted">{a.rwIntro}</p>
          <TextField name="titleRw" label={a.titleRw} lang="rw" maxLength={65} />
          <TextAreaField name="bodyRw" label={a.bodyRw} lang="rw" maxLength={180} />
        </fieldset>
        {status.warning && <CheckField name="confirmRepeat" label={a.confirm} />}
        <FormMessage state={state} />
        <div>
          <Button type="submit" loading={pending} disabled={status.quietHours || sent}>
            {pending ? a.sending : a.send}
          </Button>
        </div>
      </form>
      <figure className="flex flex-col gap-2 self-start">
        <figcaption className="text-body-small font-semibold text-fg">{a.preview}</figcaption>
        <div className="flex flex-col gap-2 rounded-lg bg-volcanic-ink p-3 text-mist-white shadow-elevation-2">
          <p className="text-caption opacity-80">{a.previewApp}</p>
          <p className="text-body-small font-semibold [overflow-wrap:anywhere]">{title || "…"}</p>
          <p className="text-caption opacity-90 [overflow-wrap:anywhere]">{body || "…"}</p>
          {image && <Image src={image.src} alt="" width={320} height={180} sizes="320px" className="aspect-video w-full rounded-sm bg-mist-white object-cover" />}
        </div>
      </figure>
    </div>
  );
}
