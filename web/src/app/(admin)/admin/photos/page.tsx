import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Section } from "@/components/admin/fields";
import { Banner, Skeleton, Tag } from "@/components/orx";
import { photo, type ImageKey } from "@/content/images";
import { homePagePhotos, photoSections } from "@/content/photo-groups";
import { getAdminSitePhotos } from "@/lib/mall/account";
import { adminText } from "@/lib/mall/text";
import { withReplacement, type SitePhoto } from "@/lib/site-photo";

const t = adminText();
const p = t.photos;

export const metadata: Metadata = { title: p.title };

/** Every website photo, by section, with a way to replace each one. */
export default function PhotosPage() {
  return (
    <>
      <header className="flex flex-col gap-1">
        <h1 className="text-headline font-semibold text-fg">{p.title}</h1>
        <p className="max-w-3xl text-body-small text-fg-muted">{p.intro}</p>
      </header>
      <Suspense fallback={<Skeleton className="h-96 w-full rounded-md" />}>
        <Photos />
      </Suspense>
    </>
  );
}

async function Photos() {
  const replaced = new Map((await getAdminSitePhotos()).map((x) => [x.key, x]));
  return (
    <>
      {!process.env.NEXT_PUBLIC_PRODUCT_IMAGE_URL && <Banner tone="warning">{p.notSetUp}</Banner>}
      <Section title={p.homeSection}>
        <PhotoGrid keys={homePagePhotos} replaced={replaced} />
      </Section>
      {photoSections.map((s) => (
        <Section key={s.title} title={s.title}>
          <PhotoGrid keys={s.keys} replaced={replaced} />
        </Section>
      ))}
    </>
  );
}

function PhotoGrid({ keys, replaced }: { keys: ImageKey[]; replaced: Map<string, SitePhoto> }) {
  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {keys.map((key) => {
        const shown = withReplacement(photo(key), replaced.get(key));
        return (
          <li key={key}>
            <Link href={`/admin/photos/${key}`} className="group flex flex-col gap-2 rounded-sm focus-visible:outline-2 focus-visible:outline-focus">
              <span className="relative block aspect-[4/3] overflow-hidden rounded-sm border border-hairline bg-mist-white">
                <Image src={shown.src} alt="" fill sizes="(min-width:1024px) 15vw, (min-width:640px) 28vw, 45vw" quality={60} className="object-cover" />
              </span>
              <span className="text-body-small font-semibold text-action group-hover:underline">{shown.caption}</span>
              <span className="flex flex-wrap items-center gap-2 text-caption text-fg-muted">
                {key}
                {replaced.has(key) && <Tag tone="info" icon="check" label={p.replaced} />}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
