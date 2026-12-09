import Link from "next/link";
import { isEmailConfigured, isWhatsAppConfigured, site } from "@/config/site";
import { contextMessage, whatsappUrl } from "@/lib/whatsapp";
import { Logo, ReflectionBars } from "@/components/ui/Brand";
import { BrandIcon, WhatsAppGlyph } from "@/components/ui/BrandIcon";

const explore = [
  { href: "/discover", label: "Discover Rwanda" },
  { href: "/experiences", label: "Experiences" },
  { href: "/accommodation", label: "Accommodation" },
  { href: "/transport", label: "Transport" },
  { href: "/inspiration", label: "Travel Inspiration" },
];
const company = [
  { href: "/services", label: "Our Services" },
  { href: "/about", label: "About ORELAXER" },
  { href: "/faq", label: "Questions & Answers" },
  { href: "/contact", label: "Contact" },
  { href: "/plan", label: "Plan Your Journey" },
];
const services = [
  { href: "/experiences/gorilla-trekking", label: "Gorilla trekking" },
  { href: "/experiences/wildlife-safari", label: "Wildlife safaris" },
  { href: "/experiences/lake-experiences", label: "Lake Kivu escapes" },
  { href: "/transport", label: "Airport transfers" },
  { href: "/accommodation", label: "Accommodation arrangements" },
];

export function Footer() {
  const wa = isWhatsAppConfigured ? whatsappUrl(contextMessage({ kind: "general" })) : null;
  return (
    <footer className="on-dark relative bg-ink text-mist">
      <div className="pattern-chevron-ink h-14 opacity-80" aria-hidden="true" />
      <div className="container-x grid gap-14 pt-16 pb-10 lg:grid-cols-12 lg:gap-8 lg:pt-20">
        <div className="lg:col-span-4">
          <Logo variant="reversed" width={190} />
          <p className="t-quote mt-6 max-w-xs text-sand">{site.promise}</p>
          <p className="t-body mt-4 max-w-sm text-mist/70">
            A one-stop travel and tourism company based in Rwanda. Destinations, experiences, stays, transport and visitor support, arranged by one trusted host.
          </p>
          <p className="mt-6 text-sm text-mist/60">Murakaza neza: welcome.</p>
        </div>

        <FooterList title="Explore" items={explore} />
        <FooterList title="Company" items={company} />
        <FooterList title="Services" items={services} />

        <div className="lg:col-span-2">
          <h2 className="t-label text-sand/80">Contact</h2>
          <ul className="mt-5 space-y-3.5 text-[0.9375rem]">
            <li>
              {wa ? (
                <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2.5 hover:text-sand">
                  <WhatsAppGlyph size={17} /> WhatsApp
                </a>
              ) : (
                <Link href="/plan" className="inline-flex items-center gap-2.5 hover:text-sand">
                  <WhatsAppGlyph size={17} /> Travel request
                </Link>
              )}
            </li>
            {isEmailConfigured && (
              <li>
                <a href={`mailto:${site.contact.email}`} className="inline-flex items-center gap-2.5 break-all hover:text-sand">
                  <BrandIcon name="mail" size={17} /> {site.contact.email}
                </a>
              </li>
            )}
            {site.contact.phoneDisplay && (
              <li>
                <a href={`tel:${site.contact.phoneDisplay.replace(/[^\d+]/g, "")}`} className="inline-flex items-center gap-2.5 hover:text-sand">
                  <BrandIcon name="phone" size={17} /> {site.contact.phoneDisplay}
                </a>
              </li>
            )}
            <li className="inline-flex items-start gap-2.5 text-mist/80">
              <BrandIcon name="location" size={17} className="mt-0.5 shrink-0" />
              <span>
                {site.contact.addressLine ? `${site.contact.addressLine}, ` : ""}
                {site.contact.city}, {site.contact.country}
              </span>
            </li>
          </ul>
          {site.social.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-x-4 gap-y-2 text-sm text-mist/70">
              {site.social.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="hover:text-sand">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="container-x">
        <div className="flex flex-col gap-5 border-t border-mist/10 py-8 text-[0.8125rem] text-mist/55 md:flex-row md:items-center md:justify-between">
          <p>
            © {COPYRIGHT_YEAR} {site.legalName}. Enquiries are requests for assistance, not confirmed bookings.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link href="/privacy" className="hover:text-mist">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-mist">Terms & Conditions</Link>
            <Link href="/credits" className="hover:text-mist">Photo credits</Link>
            <ReflectionBars tone="sand" className="ml-2 hidden md:inline-flex" />
          </div>
        </div>
      </div>
    </footer>
  );
}

/** Fixed at build: avoids reading the clock during prerender. Update yearly or via env. */
const COPYRIGHT_YEAR = process.env.NEXT_PUBLIC_COPYRIGHT_YEAR || "2026";

function FooterList({ title, items }: { title: string; items: { href: string; label: string }[] }) {
  return (
    <div className="lg:col-span-2">
      <h2 className="t-label text-sand/80">{title}</h2>
      <ul className="mt-5 space-y-3 text-[0.9375rem] text-mist/80">
        {items.map((i) => (
          <li key={i.href + i.label}>
            <Link href={i.href} className="transition-colors hover:text-sand">
              {i.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
