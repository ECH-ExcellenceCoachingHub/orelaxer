import type { Metadata } from "next";
import Link from "next/link";
import { site, isWhatsAppConfigured, isEmailConfigured } from "@/config/site";
import { SimpleHero } from "@/components/ui/PageHero";
import { BrandIcon, WhatsAppGlyph } from "@/components/ui/BrandIcon";
import { Eyebrow, ReflectionBars } from "@/components/ui/Brand";
import { ContactForm } from "@/components/contact/ContactForm";
import { pageMetadata } from "@/lib/seo";
import { whatsappUrl, contextMessage } from "@/lib/whatsapp";

export const metadata: Metadata = pageMetadata({
  title: "Contact ORELAXER",
  description: "Talk to ORELAXER about your Rwanda journey: gorilla trekking, safaris, Lake Kivu, accommodation and transport. Message us on WhatsApp or send an enquiry.",
  path: "/contact",
});

export default function ContactPage() {
  const c = site.contact;
  const telDigits = c.phoneDisplay.replace(/[^\d+]/g, "");
  const address = [c.addressLine, c.city, c.country].filter(Boolean).join(", ");

  return (
    <>
      <SimpleHero
        eyebrow="Contact"
        title="We'd love to hear about your journey."
        intro="Ask a question, share an idea or tell us your dates. A member of our team replies personally."
        crumbs={[{ name: "Contact", path: "/contact" }]}
      />

      <section className="section-y">
        <div className="container-x grid gap-16 lg:grid-cols-12">
          <aside className="lg:col-span-4">
            <Eyebrow>Reach us</Eyebrow>
            <ul className="mt-8 space-y-7">
              <li>
                {isWhatsAppConfigured ? (
                  <a href={whatsappUrl(contextMessage({ kind: "general" })) ?? "#"} target="_blank" rel="noopener noreferrer" className="group flex gap-4">
                    <WhatsAppGlyph size={24} className="mt-0.5 text-kivu" />
                    <span>
                      <span className="t-label block text-teal">WhatsApp</span>
                      <span className="mt-1 block text-[1.0625rem] group-hover:text-kivu">{c.phoneDisplay || "Chat with us"}</span>
                    </span>
                  </a>
                ) : (
                  <Link href="/plan" className="group flex gap-4">
                    <WhatsAppGlyph size={24} className="mt-0.5 text-kivu" />
                    <span>
                      <span className="t-label block text-teal">Travel request</span>
                      <span className="mt-1 block text-[1.0625rem] group-hover:text-kivu">Use the journey planner</span>
                    </span>
                  </Link>
                )}
              </li>
              {isEmailConfigured && (
                <li>
                  <a href={`mailto:${c.email}`} className="group flex gap-4">
                    <BrandIcon name="mail" size={24} className="mt-0.5 text-kivu" />
                    <span>
                      <span className="t-label block text-teal">Email</span>
                      <span className="mt-1 block break-all text-[1.0625rem] group-hover:text-kivu">{c.email}</span>
                    </span>
                  </a>
                </li>
              )}
              {c.phoneDisplay && (
                <li>
                  <a href={`tel:${telDigits}`} className="group flex gap-4">
                    <BrandIcon name="phone" size={24} className="mt-0.5 text-kivu" />
                    <span>
                      <span className="t-label block text-teal">Phone</span>
                      <span className="mt-1 block text-[1.0625rem] group-hover:text-kivu">{c.phoneDisplay}</span>
                    </span>
                  </a>
                </li>
              )}
              <li className="flex gap-4">
                <BrandIcon name="location" size={24} className="mt-0.5 text-kivu" />
                <span>
                  <span className="t-label block text-teal">Based in</span>
                  <span className="mt-1 block text-[1.0625rem]">{address}</span>
                </span>
              </li>
              {c.hours && (
                <li className="flex gap-4">
                  <BrandIcon name="calendar" size={24} className="mt-0.5 text-kivu" />
                  <span>
                    <span className="t-label block text-teal">Hours</span>
                    <span className="mt-1 block text-[1.0625rem]">{c.hours}</span>
                  </span>
                </li>
              )}
            </ul>
            {site.social.length > 0 && (
              <div className="mt-10 border-t border-line pt-6">
                <p className="t-label text-teal">Follow</p>
                <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
                  {site.social.map((s) => (
                    <li key={s.label}><a href={s.href} target="_blank" rel="noopener noreferrer me" className="underline-offset-4 hover:underline">{s.label}</a></li>
                  ))}
                </ul>
              </div>
            )}
            <div className="mt-12 bg-sand-soft p-6">
              <ReflectionBars tone="tan" />
              <p className="mt-4 text-[0.9375rem] leading-relaxed">
                Planning a full trip? The <Link href="/plan" className="font-semibold text-kivu underline underline-offset-4">journey planner</Link> builds a complete brief in a few minutes.
              </p>
            </div>
          </aside>

          <div className="lg:col-span-7 lg:col-start-6">
            <h2 className="t-heading">Send us a message</h2>
            <p className="t-body mt-4 mb-10 text-stone">
              Your message opens in WhatsApp (or your email app) so you can review it before sending. We don&rsquo;t store anything you type here.
            </p>
            <ContactForm whatsappNumber={c.whatsappNumber} email={c.email} />
          </div>
        </div>
      </section>
    </>
  );
}
