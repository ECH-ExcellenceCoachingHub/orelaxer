import type { Metadata } from "next";
import Link from "next/link";
import { faqGroups, allFaqs } from "@/content/faqs";
import { SimpleHero } from "@/components/ui/PageHero";
import { WhatsAppLink } from "@/components/ui/WhatsAppLink";
import { EmailLink } from "@/components/ui/EmailLink";
import { JsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Rwanda travel FAQs: gorilla permits, stays, transport & booking",
  description: "Answers to common questions about travelling in Rwanda with ORELAXER: the best time to visit, gorilla trekking, accommodation, transport, booking and payments.",
  path: "/faq",
});

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export default function FaqPage() {
  return (
    <>
      <SimpleHero
        eyebrow="Questions & answers"
        title="Good to know before you go."
        intro="Straight answers to the questions travellers ask us most. Can't find yours? Ask us directly."
        crumbs={[{ name: "FAQ", path: "/faq" }]}
      />
      <section className="section-y">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <nav aria-label="FAQ topics" className="lg:col-span-3">
            <ul className="space-y-1 lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
              {faqGroups.map((g) => (
                <li key={g.title}>
                  <a href={`#${slugify(g.title)}`} className="block border-l-2 border-line py-2 pl-4 text-body text-stone hover:border-kivu hover:text-ink">{g.title}</a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="space-y-16 lg:col-span-8 lg:col-start-5">
            {faqGroups.map((g) => (
              <section key={g.title} id={slugify(g.title)} aria-labelledby={`${slugify(g.title)}-h`} className="scroll-mt-[calc(var(--header-h)+2rem)]">
                <h2 id={`${slugify(g.title)}-h`} className="t-title text-kivu">{g.title}</h2>
                <div className="mt-6 border-t border-line">
                  {g.items.map((f) => (
                    <details key={f.q} className="group border-b border-line">
                      <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 text-subtitle font-semibold [&::-webkit-details-marker]:hidden">
                        {f.q}
                        <span aria-hidden="true" className="mt-1 grid size-6 shrink-0 place-items-center rounded-full border border-line text-kivu transition-transform duration-300 group-open:rotate-45">+</span>
                      </summary>
                      <p className="t-body max-w-[65ch] pb-6 text-stone">{f.a}</p>
                    </details>
                  ))}
                </div>
              </section>
            ))}
            <div className="bg-sand-soft p-8">
              <p className="t-title">Still have a question?</p>
              <p className="t-body mt-3 text-stone">We&rsquo;re happy to help, even if you&rsquo;re only just starting to think about Rwanda.</p>
              <div className="mt-6 flex flex-wrap gap-4">
                <WhatsAppLink variant="primary">Ask on WhatsApp</WhatsAppLink>
                <EmailLink variant="outline">Ask by email</EmailLink>
                <Link href="/contact" className="btn btn-outline">Contact us</Link>
              </div>
            </div>
          </div>
        </div>
      </section>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: allFaqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
        }}
      />
    </>
  );
}
