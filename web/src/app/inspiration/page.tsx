import type { Metadata } from "next";
import Link from "next/link";
import { articles } from "@/content/articles";
import { SimpleHero } from "@/components/ui/PageHero";
import { Photo } from "@/components/ui/Photo";
import { Reveal } from "@/components/ui/Reveal";
import { pageMetadata } from "@/lib/seo";
import { cn } from "@/lib/cn";

export const metadata: Metadata = pageMetadata({
  title: "Rwanda travel inspiration & guides",
  description: "Guides and stories for planning Rwanda: mountain gorillas, Lake Kivu, the thousand hills, safaris in Akagera and Rwanda's cultural heritage.",
  path: "/inspiration",
});

export default function InspirationPage() {
  const [lead, ...rest] = articles;
  return (
    <>
      <SimpleHero
        eyebrow="Travel inspiration"
        title="Stories from the land of a thousand hills."
        intro="Practical, honest guides to help you imagine and plan your time in Rwanda."
        crumbs={[{ name: "Inspiration", path: "/inspiration" }]}
      />
      <section className="section-y">
        <div className="container-x">
          <article className="group grid items-end gap-8 lg:grid-cols-12">
            <Link href={`/inspiration/${lead.slug}`} className="relative block aspect-[16/10] overflow-hidden bg-sand lg:col-span-8" tabIndex={-1} aria-hidden="true">
              <Photo image={lead.hero} fill priority sizes="(min-width:1024px) 64vw, 100vw" imgClassName="transition-transform duration-[1800ms] group-hover:scale-[1.03]" />
            </Link>
            <div className="lg:col-span-4">
              <p className="t-label text-teal">{lead.category} · {lead.readingMinutes} min read</p>
              <h2 className="t-heading mt-4">
                <Link href={`/inspiration/${lead.slug}`} className="hover:text-kivu">{lead.title}</Link>
              </h2>
              <p className="t-body mt-4 text-stone">{lead.dek}</p>
              <Link href={`/inspiration/${lead.slug}`} className="btn-ghost-link mt-6 text-kivu">Read the guide <span aria-hidden="true">→</span></Link>
            </div>
          </article>

          <ul className="mt-24 grid gap-x-8 gap-y-16 md:grid-cols-2">
            {rest.map((a, i) => (
              <Reveal as="li" key={a.slug} className={cn(i % 2 === 1 && "md:mt-20")}>
                <article className="group">
                  <Link href={`/inspiration/${a.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-sand" tabIndex={-1} aria-hidden="true">
                    <Photo image={a.hero} fill sizes="(min-width:768px) 48vw, 100vw" imgClassName="transition-transform duration-[1800ms] group-hover:scale-[1.03]" />
                  </Link>
                  <p className="t-label mt-6 text-teal">{a.category} · {a.readingMinutes} min read</p>
                  <h2 className="t-title mt-3">
                    <Link href={`/inspiration/${a.slug}`} className="hover:text-kivu">{a.title}</Link>
                  </h2>
                  <p className="t-body mt-3 text-stone">{a.dek}</p>
                </article>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
