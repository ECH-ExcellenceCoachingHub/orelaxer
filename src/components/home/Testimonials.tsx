import Link from "next/link";
import { testimonials } from "@/content/testimonials";
import { Eyebrow, ReflectionBars } from "@/components/ui/Brand";
import { isEmailConfigured, site } from "@/config/site";

/**
 * Empty-ready testimonials. Shows verified reviews when they exist;
 * otherwise an honest review promise. No reviews are ever invented.
 */
export function Testimonials() {
  const has = testimonials.length > 0;
  return (
    <section aria-labelledby="reviews-title" className="section-y pattern-diamond-sand relative">
      <div className="container-x">
        <div className="mx-auto max-w-3xl bg-mist px-6 py-14 text-center shadow-[0_0_0_1px_var(--color-line)] sm:px-14 sm:py-16">
          <Eyebrow className="justify-center">Guest stories</Eyebrow>
          {has ? (
            <>
              <h2 id="reviews-title" className="t-heading mt-6">In our guests&rsquo; words</h2>
              <ul className="mt-12 space-y-12 text-left">
                {testimonials.map((t) => (
                  <li key={t.name + t.date}>
                    <figure>
                      <blockquote className="t-quote text-ink">&ldquo;{t.quote}&rdquo;</blockquote>
                      <figcaption className="mt-4 text-[0.875rem] text-stone">
                        <span className="font-semibold text-ink">{t.name}</span>, {t.country} · {t.trip} ·{" "}
                        {t.sourceUrl ? (
                          <a href={t.sourceUrl} className="underline underline-offset-2" target="_blank" rel="noopener noreferrer">
                            {t.source}
                          </a>
                        ) : (
                          t.source
                        )}
                      </figcaption>
                    </figure>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <>
              <h2 id="reviews-title" className="t-heading mt-6">Real stories only.</h2>
              <p className="t-body mx-auto mt-6 max-w-xl text-stone">
                We are at the start of our journey with guests, and we will never publish invented reviews. When travellers share their experiences with ORELAXER, you&rsquo;ll read their verified words here, with the trip and date.
              </p>
              <ReflectionBars className="mt-8" />
              <p className="mt-6 text-[0.875rem] text-stone">
                Travelled with us?{" "}
                {isEmailConfigured ? (
                  <a className="font-semibold text-kivu underline underline-offset-4" href={`mailto:${site.contact.email}?subject=${encodeURIComponent("My ORELAXER journey")}`}>
                    We&rsquo;d love to hear from you.
                  </a>
                ) : (
                  <Link className="font-semibold text-kivu underline underline-offset-4" href="/contact">
                    We&rsquo;d love to hear from you.
                  </Link>
                )}
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
