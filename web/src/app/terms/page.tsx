import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/config/site";
import { LegalPage } from "@/components/ui/LegalPage";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Terms of use",
  description: "Terms for using the ORELAXER website and sending travel enquiries.",
  path: "/terms",
});

const UPDATED = process.env.NEXT_PUBLIC_LEGAL_UPDATED || "December 2026";

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Terms of use"
      intro="The short version: this website helps you plan and enquire. Bookings are only confirmed in writing, after you approve a quotation."
      crumbs={[{ name: "Terms", path: "/terms" }]}
      updated={UPDATED}
      notice={
        <>These website terms are a starting point. Booking conditions (deposits, payment schedules, cancellations and refunds) are set out in each written quotation, and should be reviewed by a qualified adviser before launch.</>
      }
      sections={[
        {
          heading: "About these terms",
          body: <p>By using this website, operated by {site.legalName} in Rwanda, you agree to these terms. If you don&rsquo;t agree, please don&rsquo;t use the site.</p>,
        },
        {
          heading: "Enquiries are not bookings",
          body: (
            <>
              <p>Messages sent through our planner, forms or WhatsApp buttons are requests for assistance. They do not reserve permits, rooms, vehicles or activities, and they do not create a contract.</p>
              <p>A booking exists only when we have confirmed it to you in writing following your approval of a quotation, and any required payment has been received.</p>
            </>
          ),
        },
        {
          heading: "Prices, permits and availability",
          body: (
            <ul>
              <li>This website does not show prices. Quotations are prepared individually and are valid for the period stated on them.</li>
              <li>Gorilla, chimpanzee and park permits are issued by the Rwanda Development Board (RDB). Their prices, rules and availability are set by RDB and may change.</li>
              <li>Accommodation, transport and activities depend on availability at the time of booking.</li>
            </ul>
          ),
        },
        {
          heading: "Information on this website",
          body: <p>We work to keep travel information accurate, but seasons, travel times, park rules and entry requirements change. Please confirm visa, health and entry requirements with official sources before you travel. Nothing on this site is legal, medical or immigration advice.</p>,
        },
        {
          heading: "Third-party providers",
          body: <p>Some services are delivered by independent providers such as lodges, hotels, airlines and park authorities. Their own terms apply to the services they provide. Photographs of places and stays are illustrative and do not represent specific partner properties.</p>,
        },
        {
          heading: "Intellectual property",
          body: (
            <p>
              The ORELAXER name, logo, patterns and website text belong to {site.legalName}. Photographs are used under their own licences, listed on our <Link href="/credits">image credits</Link> page; please respect those licences if you reuse them.
            </p>
          ),
        },
        {
          heading: "Liability",
          body: <p>We are not liable for losses arising from the use of this website or from reliance on general travel information it contains, to the extent permitted by law. Nothing in these terms limits rights you have under applicable consumer law.</p>,
        },
        {
          heading: "Governing law",
          body: <p>These terms are governed by the laws of the Republic of Rwanda.</p>,
        },
      ]}
    />
  );
}
