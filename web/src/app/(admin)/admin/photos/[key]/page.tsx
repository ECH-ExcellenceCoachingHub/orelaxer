import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { Section } from "@/components/admin/fields";
import { SitePhotoForm } from "@/components/admin/SitePhotoForm";
import { Banner, Button, EmptyState, Skeleton } from "@/components/orx";
import { allPhotos, photo, type ImageKey } from "@/content/images";
import { getAdminSitePhotos } from "@/lib/mall/account";
import { adminText, fill } from "@/lib/mall/text";
import { withReplacement } from "@/lib/site-photo";

const t = adminText();
const p = t.photos;
const KEYS = new Set<string>(allPhotos().map((x) => x.key));

export const metadata: Metadata = { title: p.title };

export default function PhotoPage({ params }: PageProps<"/admin/photos/[key]">) {
  return (
    <>
      <Button href="/admin/photos" variant="tertiary" icon="chevron-left" className="self-start">
        {p.back}
      </Button>
      <Suspense fallback={<Skeleton className="h-96 w-full rounded-md" />}>
        <PhotoBody params={params} />
      </Suspense>
    </>
  );
}

async function PhotoBody({ params }: Pick<PageProps<"/admin/photos/[key]">, "params">) {
  const { key } = await params;
  if (!KEYS.has(key)) return <EmptyState title={p.notFound} action={<Button href="/admin/photos">{p.back}</Button>} />;
  const original = photo(key as ImageKey);
  const replaced = (await getAdminSitePhotos()).find((x) => x.key === key) ?? null;
  const shown = withReplacement(original, replaced ?? undefined);

  return (
    <>
      <header className="flex flex-col gap-1">
        <h1 className="text-headline font-semibold text-fg">{shown.caption}</h1>
        <p className="text-body-small text-fg-muted">{fill(p.usedOn, { key })}</p>
      </header>
      {!process.env.NEXT_PUBLIC_PRODUCT_IMAGE_URL && <Banner tone="warning">{p.notSetUp}</Banner>}
      <div className="grid gap-5 sm:grid-cols-2">
        <Frame title={p.current} src={shown.src} alt={shown.alt} credit={shown.credit} />
        {replaced && <Frame title={p.original} src={original.src} alt={original.alt} credit={original.credit} />}
      </div>
      <Section title={p.title}>
        <SitePhotoForm key={replaced ? key : `${key}-original`} photoKey={key} replaced={replaced} original={{ caption: original.caption, alt: original.alt }} t={t} />
      </Section>
    </>
  );
}

function Frame({ title, src, alt, credit }: { title: string; src: string; alt: string; credit: string }) {
  return (
    <figure className="flex flex-col gap-2">
      <figcaption className="text-body-small font-semibold text-fg">{title}</figcaption>
      <span className="relative block aspect-[4/3] overflow-hidden rounded-sm border border-hairline bg-mist-white">
        <Image src={src} alt={alt} fill sizes="(min-width:640px) 40vw, 100vw" quality={60} className="object-cover" />
      </span>
      <span className="text-caption text-fg-muted">Photo: {credit}</span>
    </figure>
  );
}
