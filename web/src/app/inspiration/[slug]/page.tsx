import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { articles, getArticle } from "@/content/articles";
import { getDestination } from "@/content/destinations";
import { getExperience } from "@/content/experiences";
import { Breadcrumbs } from "@/components/ui/PageHero";
import { Photo, PhotoCredit } from "@/components/ui/Photo";
import { HorizonRule, ReflectionBars } from "@/components/ui/Brand";
import { WhatsAppLink } from "@/components/ui/WhatsAppLink";
import { EmailLink } from "@/components/ui/EmailLink";
import { CONTENT_UPDATED, JsonLd, ORG_ID, absoluteUrl, pageMetadata } from "@/lib/seo";
import { photo } from "@/content/images";
import { sitePhoto } from "@/lib/site-photos";

/**
 * Every part of this page depends on the slug, so there is no shared App Shell
 * worth prefetching across links. Each slug is still prerendered via
 * generateStaticParams and prefetched per link in production.
 */
export const instant = false;

export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/inspiration/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const a = getArticle(slug);
  if (!a) return {};
  return pageMetadata({ title: a.title, description: a.dek, path: `/inspiration/${a.slug}`, image: a.hero, type: "article" });
}

export default async function ArticlePage({ params }: PageProps<"/inspiration/[slug]">) {
  const { slug } = await params;
  const a = getArticle(slug);
  if (!a) notFound();
  const hero = await sitePhoto(a.hero);
  const dests = a.related.destinations.map(getDestination).filter((d) => d !== undefined);
  const exps = a.related.experiences.map(getExperience).filter((e) => e !== undefined);
  const more = articles.filter((x) => x.slug !== a.slug).slice(0, 2);

  return (
    <article>
      <header className="pt-[calc(var(--header-h)+2.5rem)]">
        <div className="container-x">
          <Breadcrumbs tone="light" crumbs={[{ name: "Inspiration", path: "/inspiration" }, { name: a.title, path: `/inspiration/${a.slug}` }]} />
          <div className="mx-auto max-w-3xl py-12 text-center lg:py-16">
            <p className="t-label text-teal">{a.category} · {a.readingMinutes} min read</p>
            <h1 className="t-display mt-6">{a.title}</h1>
            <p className="t-lead mx-auto mt-6 max-w-2xl text-stone">{a.dek}</p>
            <ReflectionBars className="mx-auto mt-10" />
          </div>
        </div>
        <figure className="container-x">
          <div className="relative aspect-[16/9] overflow-hidden bg-sand">
            <Photo image={a.hero} fill priority sizes="(min-width:1440px) 1360px, 100vw" quality={85} />
          </div>
          <figcaption className="t-caption mt-3 flex flex-wrap justify-between gap-x-4 text-stone">
            <span>{hero.caption}</span>
            <PhotoCredit image={a.hero} />
          </figcaption>
        </figure>
      </header>

      <div className="container-x grid gap-14 py-16 lg:grid-cols-12 lg:py-24">
        <div className="lg:col-span-7 lg:col-start-2">
          {a.body.map((s, i) => (
            <section key={i} className="mt-12 first:mt-0">
              {s.heading && <h2 className="t-title mb-5 text-kivu">{s.heading}</h2>}
              <div className="space-y-5">
                {s.paragraphs.map((p, j) => (
                  <p key={j} className={i === 0 && j === 0 ? "t-lead first-letter:float-left first-letter:mr-3 first-letter:font-display first-letter:text-display first-letter:leading-[0.8] first-letter:text-tan" : "text-subtitle leading-[1.75] text-ink/90"}>
                    {p}
                  </p>
                ))}
              </div>
            </section>
          ))}
          <div className="mt-16 border-t border-line pt-8">
            <p className="text-body">Inspired? Tell us what you&rsquo;d love to do and we&rsquo;ll shape a journey around it.</p>
            <div className="mt-6 flex flex-wrap gap-4">
              <Link href="/plan" className="btn btn-primary">Plan your journey</Link>
              <WhatsAppLink context={{ kind: "article", title: a.title }}>Ask on WhatsApp</WhatsAppLink>
              <EmailLink context={{ kind: "article", title: a.title }}>Ask by email</EmailLink>
            </div>
          </div>
        </div>

        <aside className="space-y-10 lg:col-span-3 lg:col-start-10">
          {dests.length > 0 && (
            <div>
              <p className="t-label text-teal">Places in this story</p>
              <ul className="mt-4 space-y-3">
                {dests.map((d) => (
                  <li key={d.slug}><Link href={`/discover/${d.slug}`} className="text-body underline-offset-4 hover:text-kivu hover:underline">{d.name}</Link></li>
                ))}
              </ul>
            </div>
          )}
          {exps.length > 0 && (
            <div>
              <p className="t-label text-teal">Experiences</p>
              <ul className="mt-4 space-y-3">
                {exps.map((e) => (
                  <li key={e.slug}><Link href={`/experiences/${e.slug}`} className="text-body underline-offset-4 hover:text-kivu hover:underline">{e.name}</Link></li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>

      <div className="container-x"><HorizonRule /></div>
      <section className="section-y">
        <div className="container-x">
          <p className="t-label text-teal">Keep reading</p>
          <ul className="mt-8 grid gap-10 md:grid-cols-2">
            {more.map((m) => (
              <li key={m.slug}>
                <Link href={`/inspiration/${m.slug}`} className="group grid grid-cols-[8rem_1fr] items-center gap-6 sm:grid-cols-[12rem_1fr]">
                  <div className="relative aspect-square overflow-hidden bg-sand">
                    <Photo image={m.hero} fill sizes="12rem" />
                  </div>
                  <div>
                    <p className="t-label text-stone">{m.category}</p>
                    <h3 className="t-title mt-2 group-hover:text-kivu">{m.title}</h3>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: a.title,
          description: a.dek,
          image: absoluteUrl(photo(a.hero).src),
          mainEntityOfPage: absoluteUrl(`/inspiration/${a.slug}`),
          datePublished: CONTENT_UPDATED,
          dateModified: CONTENT_UPDATED,
          inLanguage: "en",
          articleSection: a.category,
          author: { "@type": "Organization", "@id": ORG_ID, name: "ORELAXER", url: absoluteUrl("/") },
          publisher: { "@type": "Organization", "@id": ORG_ID, name: "ORELAXER", logo: { "@type": "ImageObject", url: absoluteUrl("/brand/android-chrome-512.png") } },
        }}
      />
    </article>
  );
}
