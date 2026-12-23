import type { ImageKey } from "@/content/images";
import { sitePhoto } from "@/lib/site-photos";
import { Photo, creditLine } from "./Photo";
import { Reveal } from "./Reveal";
import { cn } from "@/lib/cn";

const PATTERN = [
  { col: "sm:col-span-2 lg:col-span-7", ratio: "aspect-[4/3]" },
  { col: "lg:col-span-5 lg:mt-24", ratio: "aspect-[4/5]" },
  { col: "lg:col-span-5", ratio: "aspect-[4/5]" },
  { col: "lg:col-span-7 lg:mt-24", ratio: "aspect-[4/3]" },
  { col: "lg:col-span-6", ratio: "aspect-[3/2]" },
  { col: "lg:col-span-6 lg:mt-16", ratio: "aspect-[3/2]" },
];

/** Editorial gallery: a rhythm of wide and tall frames with captions and credits. */
export async function Gallery({ images, title = "Gallery" }: { images: ImageKey[]; title?: string }) {
  const metas = await Promise.all(images.map(sitePhoto));
  return (
    <section aria-label={title} className="section-y">
      <div className="container-x">
        <h2 className="t-label text-teal">{title}</h2>
        <ul className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-12">
          {images.map((img, i) => {
            const p = PATTERN[i % PATTERN.length];
            const meta = metas[i];
            return (
              <Reveal as="li" key={img} delay={(i % 2) * 120} className={p.col}>
                <figure>
                  <Reveal variant="sunrise" className={cn("relative overflow-hidden bg-sand", p.ratio)}>
                    <Photo image={img} fill sizes="(min-width:1024px) 55vw, (min-width:640px) 50vw, 100vw" />
                  </Reveal>
                  <figcaption className="t-caption mt-3 flex flex-wrap justify-between gap-x-4 text-stone">
                    <span>{meta.caption}</span>
                    <span className="opacity-80">Photo: {creditLine(meta)}</span>
                  </figcaption>
                </figure>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
