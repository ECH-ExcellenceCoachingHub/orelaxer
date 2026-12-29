import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/config/site";
import { LegalPage } from "@/components/ui/LegalPage";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Delete your ORELAXER account",
  description: "How to delete your ORELAXER Mall account, in the app or by asking us, and what happens to your information.",
  path: "/delete-account",
});

const UPDATED = process.env.NEXT_PUBLIC_LEGAL_UPDATED || "December 2026";

/** Linked from the Play Store listing (account deletion requirement) and the privacy policy. */
export default function DeleteAccountPage() {
  const contactLine = site.contact.email ? <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a> : <Link href="/contact">our contact page</Link>;

  return (
    <LegalPage
      eyebrow="Your account"
      title="Delete your ORELAXER account"
      intro="You can delete your ORELAXER Mall account at any time, in the app or by asking us."
      crumbs={[{ name: "Delete your account", path: "/delete-account" }]}
      updated={UPDATED}
      sections={[
        {
          heading: "In the ORELAXER app",
          body: (
            <ol>
              <li>Open the ORELAXER app and go to the Orders tab.</li>
              <li>Tap the menu (&#8942;) at the top right, then Delete account.</li>
              <li>Confirm. You are signed out straight away.</li>
            </ol>
          ),
        },
        {
          heading: "Without the app",
          body: (
            <p>
              Contact us via {contactLine} from the mobile number on your account and ask us to delete it. We will confirm once it is done, usually within 7
              days.
            </p>
          ),
        },
        {
          heading: "What is deleted",
          body: (
            <ul>
              <li>Your mobile number, name and email address.</li>
              <li>Your basket, and your sign-in sessions on every device.</li>
              <li>Your weekly baskets are cancelled.</li>
            </ul>
          ),
        },
        {
          heading: "What is kept",
          body: (
            <p>
              Past orders and payments are kept for accounting and tax, as the law requires, but are no longer linked to your name or number. If you have a
              payment in progress or an order on its way, you can delete your account once it has been delivered. Signing in again with the same number later
              starts a new, empty account.
            </p>
          ),
        },
      ]}
    />
  );
}
