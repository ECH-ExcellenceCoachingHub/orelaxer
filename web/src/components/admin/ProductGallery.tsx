"use client";

import Image from "next/image";
import { useActionState, useId, useState, useTransition } from "react";
import { Banner, Button, Tag } from "@/components/orx";
import { addGalleryPhoto, addVideo, removeMedia, reorderMedia, requestVideoUpload } from "@/lib/admin/actions";
import { adminText, fill, formatBytes, formatDuration, productImage } from "@/lib/mall/text";
import type { AdminMedia } from "@/lib/mall/types";
import { ConfirmAction } from "./ConfirmAction";
import { FormMessage } from "./fields";

const MAX_VIDEO_BYTES = 150 * 1024 * 1024;
const MAX_VIDEO_SECONDS = 120;
const MAX_PHOTOS = 10;

const fileInput =
  "max-w-64 text-caption text-fg file:mr-3 file:min-h-touch file:cursor-pointer file:rounded-sm file:border file:border-control-border file:bg-card file:px-3 file:text-body-small file:text-fg hover:file:bg-mist-white";

/** The product page's extra photos and its one optional video, in the order customers swipe through them. */
export function ProductGallery({ productId, name, media }: { productId: string; name: string; media: AdminMedia[] }) {
  const g = adminText().gallery;
  const [moving, startMove] = useTransition();
  const [moveError, setMoveError] = useState<string | null>(null);
  const photos = media.filter((m) => m.kind === "image").length;
  const hasVideo = media.some((m) => m.kind === "video");

  const move = (from: number, to: number) => {
    const ids = media.map((m) => m.id);
    [ids[from], ids[to]] = [ids[to], ids[from]];
    setMoveError(null);
    startMove(async () => {
      const res = await reorderMedia(productId, ids);
      if (res?.error) setMoveError(res.error);
    });
  };

  let photoNumber = 0;
  return (
    <div className="flex flex-col gap-5">
      <p className="text-body-small text-fg-muted">{g.intro}</p>
      {moveError && <Banner tone="error">{moveError}</Banner>}
      {media.length === 0 ? (
        <p className="text-body-small text-fg-muted">{g.empty}</p>
      ) : (
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy={moving}>
          {media.map((m, i) => {
            const label = m.kind === "video" ? g.video : fill(g.photo, { n: ++photoNumber });
            const src = productImage(m.url, `${name}: ${label}`);
            return (
              <li key={m.id} className="flex flex-col gap-2 rounded-md border border-hairline p-3">
                <div className="relative aspect-square w-full overflow-hidden rounded-sm bg-mist-white">
                  {src && m.kind === "image" && <Image src={src.src} alt={src.alt} fill sizes="(min-width: 1024px) 240px, 50vw" className="object-contain" />}
                  {src && m.kind === "video" && (
                    <video src={src.src} controls preload="metadata" className="size-full object-contain" aria-label={src.alt} />
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-body-small font-semibold text-fg">{label}</span>
                  {m.kind === "video" && m.durationSec !== null && <Tag tone="neutral" icon="clock" label={formatDuration(m.durationSec)} />}
                  {m.kind === "video" && m.bytes !== null && <Tag tone="neutral" icon="info" label={formatBytes(m.bytes)} />}
                </div>
                <div className="flex flex-wrap gap-1">
                  <Button variant="tertiary" icon="chevron-left" disabled={i === 0 || moving} onClick={() => move(i, i - 1)}>
                    {g.moveUp}
                  </Button>
                  <Button variant="tertiary" icon="chevron-right" disabled={i === media.length - 1 || moving} onClick={() => move(i, i + 1)}>
                    {g.moveDown}
                  </Button>
                </div>
                <ConfirmAction label={g.remove} question={g.removeQuestion} confirmLabel={g.remove} keepLabel={g.keep} icon="trash" action={removeMedia.bind(null, productId, m.id)} />
              </li>
            );
          })}
        </ol>
      )}
      <div className="grid gap-6 lg:grid-cols-2">
        {photos < MAX_PHOTOS && <PhotoForm productId={productId} />}
        {hasVideo ? <p className="text-body-small text-fg-muted">{g.oneVideo}</p> : <VideoForm productId={productId} />}
      </div>
    </div>
  );
}

function PhotoForm({ productId }: { productId: string }) {
  const g = adminText().gallery;
  const id = useId();
  const [chosen, setChosen] = useState(false);
  const [state, action, pending] = useActionState(addGalleryPhoto.bind(null, productId), null);
  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-body font-semibold text-fg">{g.addPhoto}</h3>
      <form action={action} className="flex flex-wrap items-center gap-2" onSubmit={() => setChosen(false)}>
        <label htmlFor={id} className="sr-only">
          {g.photoFile}
        </label>
        <input
          id={id}
          type="file"
          name="file"
          accept="image/jpeg,image/png,image/webp"
          aria-describedby={`${id}-hint`}
          onChange={(e) => setChosen((e.target.files?.length ?? 0) > 0)}
          className={fileInput}
        />
        <Button type="submit" variant="secondary" icon="plus" loading={pending} disabled={!chosen}>
          {pending ? g.adding : g.addPhoto}
        </Button>
      </form>
      <p id={`${id}-hint`} className="text-caption text-fg-muted">
        {g.photoHint}
      </p>
      <FormMessage state={state} />
    </div>
  );
}

/** Reads a video's length in the browser; null when it can't be played here. */
function videoSeconds(file: File): Promise<number | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    const done = (value: number | null) => {
      URL.revokeObjectURL(url);
      resolve(value);
    };
    video.preload = "metadata";
    video.onloadedmetadata = () => done(Number.isFinite(video.duration) ? video.duration : null);
    video.onerror = () => done(null);
    video.src = url;
  });
}

/** PUTs the file straight to photo storage, reporting progress; the site's own server never carries it. */
function putFile(url: string, file: File, contentType: string, onProgress: (percent: number) => void): Promise<boolean> {
  return new Promise((resolve) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.setRequestHeader("Content-Type", contentType);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => resolve(xhr.status >= 200 && xhr.status < 300);
    xhr.onerror = () => resolve(false);
    xhr.onabort = () => resolve(false);
    xhr.send(file);
  });
}

type VideoStep = { phase: "idle" } | { phase: "reading" } | { phase: "uploading"; percent: number } | { phase: "saving" } | { phase: "done" } | { phase: "error"; message: string };

function VideoForm({ productId }: { productId: string }) {
  const g = adminText().gallery;
  const id = useId();
  const [file, setFile] = useState<File | null>(null);
  const [step, setStep] = useState<VideoStep>({ phase: "idle" });
  const busy = step.phase === "reading" || step.phase === "uploading" || step.phase === "saving";

  async function upload() {
    if (!file) return;
    const fail = (message: string) => setStep({ phase: "error", message });
    if (file.type !== "video/mp4") return fail(g.videoOnlyMp4);
    if (file.size > MAX_VIDEO_BYTES) return fail(g.videoTooBig);
    setStep({ phase: "reading" });
    const seconds = await videoSeconds(file);
    if (seconds === null) return fail(g.videoUnreadable);
    if (seconds > MAX_VIDEO_SECONDS) return fail(g.videoTooLong);

    const link = await requestVideoUpload(productId, file.size);
    if (!link.upload) return fail(link.error ?? g.videoUploadFailed);
    setStep({ phase: "uploading", percent: 0 });
    const sent = await putFile(link.upload.uploadUrl, file, link.upload.contentType, (percent) => setStep({ phase: "uploading", percent }));
    if (!sent) return fail(g.videoUploadFailed);

    setStep({ phase: "saving" });
    const saved = await addVideo(productId, link.upload.key, Math.max(1, Math.round(seconds)));
    if (saved?.error) return fail(saved.error);
    setFile(null);
    setStep({ phase: "done" });
  }

  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-body font-semibold text-fg">{g.addVideo}</h3>
      <div className="flex flex-wrap items-center gap-2">
        <label htmlFor={id} className="sr-only">
          {g.videoFile}
        </label>
        <input
          id={id}
          type="file"
          accept="video/mp4"
          disabled={busy}
          aria-describedby={`${id}-hint`}
          onChange={(e) => {
            setFile(e.target.files?.[0] ?? null);
            setStep({ phase: "idle" });
          }}
          className={fileInput}
        />
        <Button variant="secondary" icon="plus" loading={busy} disabled={!file || busy} onClick={() => void upload()}>
          {g.addVideo}
        </Button>
      </div>
      <p id={`${id}-hint`} className="text-caption text-fg-muted">
        {g.videoHint}
      </p>
      <div role="status" aria-live="polite" className="flex flex-col gap-2">
        {step.phase === "reading" && <p className="text-body-small text-fg">{g.videoReading}</p>}
        {step.phase === "uploading" && (
          <>
            <p className="text-body-small text-fg">{fill(g.videoUploading, { percent: step.percent })}</p>
            <progress max={100} value={step.percent} className="h-2 w-full accent-action" aria-label={g.addVideo} />
          </>
        )}
        {step.phase === "saving" && <p className="text-body-small text-fg">{g.videoSaving}</p>}
        {step.phase === "done" && <Banner tone="success">{g.videoAdded}</Banner>}
      </div>
      {step.phase === "error" && (
        <div role="alert">
          <Banner tone="error">{step.message}</Banner>
        </div>
      )}
    </div>
  );
}
