import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/config/site";
import { LegalPage } from "@/components/ui/LegalPage";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Privacy policy",
  description: "How ORELAXER handles your information when you use this website and send us a travel request.",
  path: "/privacy",
});

const UPDATED = process.env.NEXT_PUBLIC_LEGAL_UPDATED || "December 2026";

export default function PrivacyPage() {
  const contactLine = site.contact.email ? (
    <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
  ) : (
    <Link href="/contact">our contact page</Link>
  );

  return (
    <LegalPage
      eyebrow="Legal"
      title="Privacy policy"
      intro="We keep this simple: we collect as little as possible, and only to help you plan your journey."
      crumbs={[{ name: "Privacy", path: "/privacy" }]}
      updated={UPDATED}
      notice={
        <>This policy describes how this website works today. It should be reviewed by a qualified adviser against Rwanda&rsquo;s Law No. 058/2021 relating to the protection of personal data and privacy before launch.</>
      }
      sections={[
        {
          heading: "Who we are",
          body: (
            <p>
              This website is operated by {site.legalName}, a travel and tourism company based in {site.contact.city}, Rwanda (&ldquo;ORELAXER&rdquo;, &ldquo;we&rdquo;). For any privacy question, contact us via {contactLine}.
            </p>
          ),
        },
        {
          heading: "What this website collects",
          body: (
            <>
              <p>The website has no user accounts and does not store the forms you fill in on our servers. When you use the journey planner, accommodation, transport or contact forms:</p>
              <ul>
                <li>Your answers stay in your browser until you choose to send them.</li>
                <li>Pressing a WhatsApp button opens WhatsApp with a prepared message. Nothing is sent until you press send inside WhatsApp.</li>
                <li>Choosing email opens your own email app with the message prefilled.</li>
              </ul>
              <p>Once you send a message, we receive what you chose to include: typically your name, travel dates, number of travellers, preferences and any notes.</p>
            </>
          ),
        },
        {
          heading: "Storage on your device",
          body: (
            <ul>
              <li><strong>Journey planner draft</strong>: saved in your browser&rsquo;s session storage so you don&rsquo;t lose progress if you reload. It is deleted when you close the tab.</li>
              <li><strong>Privacy notice</strong>: a small local-storage entry remembers that you dismissed the notice.</li>
            </ul>
          ),
        },
        {
          heading: "Cookies and analytics",
          body: <p>We do not use advertising or tracking cookies, and no analytics are installed at present. If that changes, we will update this policy and ask for your consent where required.</p>,
        },
        {
          heading: "Third-party services",
          body: (
            <ul>
              <li><strong>WhatsApp</strong> (Meta Platforms): messages you send us on WhatsApp are subject to WhatsApp&rsquo;s own privacy policy.</li>
              <li><strong>OpenStreetMap</strong>: the interactive map loads map tiles from OpenStreetMap servers, which receive your IP address in the normal way when your browser requests them.</li>
              <li><strong>Hosting</strong>: our hosting provider processes standard technical logs (such as IP address and pages requested) to deliver and secure the site.</li>
            </ul>
          ),
        },
        {
          heading: "How we use your information",
          body: <p>Only to reply to your enquiry, prepare itineraries and quotations, and, if you go ahead, to arrange the services you approve: for example sharing names and dates with accommodation providers, drivers or the Rwanda Development Board for permits. We never sell your information.</p>,
        },
        {
          heading: "How long we keep it",
          body: <p>We keep enquiry conversations for as long as needed to help you and to meet legal, accounting and tax obligations, then delete them.</p>,
        },
        {
          heading: "Your rights",
          body: <p>You can ask us what information we hold about you, and ask us to correct or delete it, or stop using it. Contact us via {contactLine} and we will respond promptly.</p>,
        },
      ]}
    />
  );
}
