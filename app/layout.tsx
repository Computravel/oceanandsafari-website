import type { Metadata } from "next";
import { Playfair_Display, Jost } from "next/font/google";
import "./globals.css";
import "./mobile.css";
import WhatsAppButton from "@/app/components/WhatsAppButton";
import JsonLd from "@/app/components/JsonLd";
import { VisitorProvider } from "@/app/components/Visitor";
import Analytics from "@/app/components/Analytics";
import Script from "next/script";
import { gaBootstrap } from "@/app/lib/analytics";
import { organizationSchema, websiteSchema, SITE_URL } from "@/app/lib/jsonld";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-cormorant",
  display: "swap",
});

const jost = Jost({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-jost",
  display: "swap",
});

export const metadata: Metadata = {
  // Lets relative canonical / Open Graph URLs resolve to absolute ones.
  metadataBase: new URL(SITE_URL),
  applicationName: "Ocean & Safari",
  title: "Ocean & Safari | Luxury Travel Specialists",
  description:
    "Bespoke ocean island holidays, African safaris and luxury cruises. Your journey begins the moment you enquire.",
  icons: {
    icon: [
      { url: "/icon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/apple-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${playfair.variable} ${jost.variable}`}>
        {/* Consent Mode defaults must run before gtag.js loads */}
        <Script id="ga-bootstrap" strategy="beforeInteractive">{gaBootstrap}</Script>
        <JsonLd data={organizationSchema()} />
        <JsonLd data={websiteSchema()} />
        <VisitorProvider>
          {children}
        </VisitorProvider>
          <WhatsAppButton />
        <Analytics />
      </body>
    </html>
  );
}