import { SimpleHero, type Crumb } from "./PageHero";

/** Shared layout for policy pages: readable measure, numbered sections. */
export function LegalPage({
  eyebrow,
  title,
  intro,
  crumbs,
  updated,
  sections,
  notice,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  crumbs: Crumb[];
  updated: string;
  sections: { heading: string; body: React.ReactNode }[];
  notice?: React.ReactNode;
}) {
  return (
    <>
      <SimpleHero eyebrow={eyebrow} title={title} intro={intro} crumbs={crumbs} />
      <section className="section-y">
        <div className="container-x">
          <div className="mx-auto max-w-3xl">
            <p className="t-caption text-stone">Last updated: {updated}</p>
            {notice && <div className="mt-6 border-l-2 border-tan bg-sand-soft px-5 py-4 text-[0.9375rem] leading-relaxed">{notice}</div>}
            <ol className="mt-12 space-y-12">
              {sections.map((s, i) => (
                <li key={s.heading}>
                  <h2 className="t-title flex gap-4">
                    <span className="text-tan" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                    {s.heading}
                  </h2>
                  <div className="mt-4 space-y-4 text-[1rem] leading-[1.75] text-ink/90 [&_a]:text-kivu [&_a]:underline [&_a]:underline-offset-4 [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-2">
                    {s.body}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </>
  );
}
