import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { dark } from "@clerk/themes";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Nav } from "@/components/nav";
import { Statusbar } from "@/components/statusbar";
import { JsonLd } from "@/components/json-ld";
import { siteUrl } from "@/lib/env";
import "./globals.css";

const SITE = siteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: {
    default: "patternlab — pattern-first interview practice",
    template: "%s · patternlab",
  },
  description:
    "Track your DSA, system design, and behavioral practice. Built around patterns, not raw problem grinding. Read your notes anywhere — phone, laptop, browser.",
  applicationName: "patternlab",
  keywords: [
    "interview prep",
    "leetcode",
    "neetcode 150",
    "dsa patterns",
    "system design",
    "google interview",
    "FAANG interview",
  ],
  authors: [{ name: "patternlab" }],
  alternates: { canonical: SITE },
  openGraph: {
    type: "website",
    url: SITE,
    siteName: "patternlab",
    title: "patternlab — pattern-first interview practice",
    description:
      "DSA, system design, and behavioral notes — readable on any device. Practice patterns, not problems.",
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "patternlab",
    description:
      "Pattern-first interview prep. Notes, attempts, public progress. Built for the long haul.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider
      appearance={{
        baseTheme: dark,
        variables: {
          colorPrimary: "#3fb950",
          colorBackground: "#161b22",
          colorText: "#e6edf3",
          colorTextSecondary: "#8d96a0",
          borderRadius: "4px",
          fontFamily: "var(--font-geist-mono)",
        },
      }}
    >
      <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
        <body className="font-sans">
          <JsonLd
            data={{
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: "patternlab",
              url: SITE,
              description:
                "Pattern-first interview practice. DSA, system design, behavioral.",
            }}
          />
          <Nav />
          <main className="pb-10">{children}</main>
          <Statusbar />
        </body>
      </html>
    </ClerkProvider>
  );
}
