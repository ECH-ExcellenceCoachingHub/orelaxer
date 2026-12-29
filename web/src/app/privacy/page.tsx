import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/config/site";
import { LegalPage } from "@/components/ui/LegalPage";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Privacy policy",
  description: "How ORELAXER handles your information on this website, in the ORELAXER Mall and in the ORELAXER app.",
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
      intro="We keep this simple: we collect as little as possible, and only to plan your journey or deliver your shopping."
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
              <p>The travel forms don&rsquo;t need an account, and we don&rsquo;t store what you type in them on our servers. When you use the journey planner, accommodation, transport or contact forms:</p>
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
          heading: "ORELAXER Mall and the ORELAXER app",
          body: (
            <>
              <p>To shop in the Mall, on this website or in the ORELAXER app for Android, you sign in with your mobile number. We keep:</p>
              <ul>
                <li><strong>Your account</strong>: mobile number, the name you give us, and optionally an email address.</li>
                <li><strong>Your orders</strong>: items, delivery zone and address, delivery date, the delivery code, and order, payment and delivery status.</li>
                <li><strong>Payments</strong>: the mobile money number you pay from and the payment&rsquo;s result. We never see or keep your mobile money PIN.</li>
                <li><strong>Weekly baskets</strong>: the items, how often, and your delivery day.</li>
                <li><strong>Sign-in sessions</strong>: a sign-in token kept on your device (in secure storage in the app, a cookie on the website) so you stay signed in.</li>
              </ul>
              <p>The app doesn&rsquo;t use your location, contacts or photos, and doesn&rsquo;t show ads. Our drivers share their location with us only during a delivery trip, so we can show you when your order is close.</p>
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
              <li><strong>Firebase Authentication</strong> (Google): sends the sign-in code to your phone by SMS and confirms it. Google receives your mobile number for this.</li>
              <li><strong>ITEC Pay</strong>: processes mobile money payments (MTN MoMo, Airtel Money). It receives the paying number and the amount.</li>
              <li><strong>Hosting</strong>: our hosting providers (for the website, the API, the database and product photos) process standard technical logs (such as IP address and pages requested) to deliver and secure the service.</li>
            </ul>
          ),
        },
        {
          heading: "How we use your information",
          body: <p>Only to reply to your enquiry, prepare itineraries and quotations, and, if you go ahead, to arrange the services you approve: for example sharing names and dates with accommodation providers, drivers or the Rwanda Development Board for permits. For the Mall, only to take your payment, prepare and deliver your order, and tell you about it: the driver sees your name, phone number and delivery address for your delivery. We never sell your information.</p>,
        },
        {
          heading: "How long we keep it",
          body: (
            <p>
              We keep enquiry conversations for as long as needed to help you and to meet legal, accounting and tax obligations, then delete them. You can delete your Mall account at any time: see <Link href="/delete-account">deleting your account</Link>. Orders are kept for accounting, but no longer linked to your name or number.
            </p>
          ),
        },
        {
          heading: "Your rights",
          body: <p>You can ask us what information we hold about you, and ask us to correct or delete it, or stop using it. Contact us via {contactLine} and we will respond promptly.</p>,
        },
      ]}
    />
  );
}
