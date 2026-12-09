import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { site, isWhatsAppConfigured } from "@/config/site";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppFloat } from "@/components/layout/WhatsAppFloat";
import { PrivacyNotice } from "@/components/layout/PrivacyNotice";
import { JsonLd, organizationJsonLd } from "@/lib/seo";
import { contextMessage, whatsappUrl } from "@/lib/whatsapp";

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

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "ORELAXER | Rwanda travel, gorilla trekking, safaris & stays",
    template: "%s | ORELAXER",
  },
  description: site.description,
  applicationName: site.name,
  keywords: [
    "Rwanda travel company",
    "Rwanda tour operator",
    "gorilla trekking Rwanda",
    "Rwanda safari",
    "Lake Kivu holidays",
    "Rwanda airport transfers",
    "Rwanda accommodation",
    "things to do in Rwanda",
  ],
  openGraph: { siteName: site.name, locale: "en_GB", type: "website" },
  formatDetection: { telephone: false, email: false, address: false },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#16282F",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const generalWhatsApp = isWhatsAppConfigured ? whatsappUrl(contextMessage({ kind: "general" })) : null;
  return (
    <html lang={site.locale} className={`${cormorant.variable} ${manrope.variable}`}>
      <body className="min-h-dvh">
        <Header whatsappHref={generalWhatsApp} />
        <main id="main">{children}</main>
        <Footer />
        <WhatsAppFloat href={generalWhatsApp} />
        <PrivacyNotice />
        <JsonLd data={organizationJsonLd()} />
      </body>
    </html>
  );
}
