import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { site, isEmailConfigured, isWhatsAppConfigured } from "@/config/site";
import { Suspense } from "react";
import { Header, HeaderView } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppFloat } from "@/components/layout/WhatsAppFloat";
import { PrivacyNotice } from "@/components/layout/PrivacyNotice";
import { JsonLd, organizationJsonLd, websiteJsonLd } from "@/lib/seo";
import { contextMessage, contextSubject, mailtoUrl, whatsappUrl } from "@/lib/whatsapp";
import { tokens } from "@/design-tokens/tokens";

/* Brand fonts, self-hosted (SIL OFL), subset to Latin + Latin Extended
   so English, French and Kinyarwanda all render correctly. */
const cormorant = localFont({
  src: [
    { path: "../fonts/CormorantGaramond-Variable.woff2", style: "normal", weight: "300 700" },
    { path: "../fonts/CormorantGaramond-Italic-Variable.woff2", style: "italic", weight: "300 700" },
  ],
  variable: "--font-cormorant",
  display: "swap",
  fallback: ["Georgia", "serif"],
});

const manrope = localFont({
  src: [{ path: "../fonts/Manrope-Variable.woff2", style: "normal", weight: "200 800" }],
  variable: "--font-manrope",
  display: "swap",
  fallback: ["Arial", "sans-serif"],
});

/* Search Console / Bing Webmaster Tools ownership codes (the "content" value of
   their HTML-tag method). Set in the hosting dashboard; empty = no tag. */
const googleVerification = (process.env.GOOGLE_SITE_VERIFICATION ?? "").trim();
const bingVerification = (process.env.BING_SITE_VERIFICATION ?? "").trim();

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "ORELAXER | Rwanda tour operator: gorilla trekking, safaris & stays",
    template: "%s | ORELAXER",
  },
  description: site.description,
  applicationName: site.name,
  keywords: [
    "Rwanda tour operator",
    "Rwanda travel company",
    "Rwanda tours",
    "Rwanda holiday",
    "visit Rwanda",
    "gorilla trekking Rwanda",
    "Rwanda gorilla tour",
    "Rwanda safari",
    "Akagera safari",
    "Nyungwe National Park",
    "Lake Kivu holidays",
    "Kigali tours",
    "Rwanda airport transfers",
    "Rwanda car hire with driver",
    "Rwanda accommodation",
    "things to do in Rwanda",
  ],
  category: "travel",
  openGraph: { siteName: site.name, locale: "en_GB", type: "website" },
  formatDetection: { telephone: false, email: false, address: false },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  ...(googleVerification || bingVerification
    ? {
        verification: {
          ...(googleVerification ? { google: googleVerification } : {}),
          ...(bingVerification ? { other: { "msvalidate.01": bingVerification } } : {}),
        },
      }
    : {}),
};

export const viewport: Viewport = {
  themeColor: tokens.color.volcanicInk,
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const generalWhatsApp = isWhatsAppConfigured ? whatsappUrl(contextMessage({ kind: "general" })) : null;
  const generalEmail = isEmailConfigured ? mailtoUrl(site.contact.email, contextSubject({ kind: "general" }), contextMessage({ kind: "general" })) : null;
  return (
    // Browser extensions add attributes to <html> before React loads. This ignores those only, not mismatches inside the page.
    <html lang={site.locale} className={`${cormorant.variable} ${manrope.variable}`} suppressHydrationWarning>
      <body className="min-h-dvh">
        <Suspense fallback={<HeaderView whatsappHref={generalWhatsApp} pathname={null} />}>
          <Header whatsappHref={generalWhatsApp} />
        </Suspense>
        <main id="main">{children}</main>
        <Footer />
        <Suspense fallback={null}>
          <WhatsAppFloat href={generalWhatsApp} emailHref={generalEmail} />
        </Suspense>
        <PrivacyNotice />
        <JsonLd data={[organizationJsonLd(), websiteJsonLd()]} />
      </body>
    </html>
  );
}
