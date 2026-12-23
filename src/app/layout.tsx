import type { Metadata, Viewport } from "next";
import { Instrument_Serif, JetBrains_Mono, Manrope, Noto_Sans_Devanagari } from "next/font/google";
import "./globals.css";

const instrument = Instrument_Serif({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-instrument",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

const notoHindi = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  variable: "--font-noto-hi",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "ScamDecoder — Don't guess. Decode.",
    template: "%s · ScamDecoder",
  },
  description:
    "Paste a suspicious SMS, WhatsApp, or email. ScamDecoder's four AI agents show you exactly what the scammer is trying to do, what the evidence says, and what to do next — without opening a single link.",
  applicationName: "ScamDecoder",
  keywords: [
    "scam detector",
    "phishing detection",
    "SMS scam checker",
    "digital arrest scam",
    "AI cybersecurity",
    "ForgeHacks",
  ],
  authors: [{ name: "ScamDecoder" }],
  openGraph: {
    title: "ScamDecoder — Don't guess. Decode.",
    description:
      "Four AI agents decode suspicious messages, check links without opening them, and turn the findings into a calm plan you can follow.",
    type: "website",
    siteName: "ScamDecoder",
  },
  twitter: {
    card: "summary_large_image",
    title: "ScamDecoder — Don't guess. Decode.",
    description:
      "Paste a suspicious message. See the scammer's playbook, the evidence, and what to do next.",
  },
};

export const viewport: Viewport = {
  themeColor: "#f3efe7",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${instrument.variable} ${manrope.variable} ${jetbrains.variable} ${notoHindi.variable}`}>
      <body>{children}</body>
    </html>
  );
}
