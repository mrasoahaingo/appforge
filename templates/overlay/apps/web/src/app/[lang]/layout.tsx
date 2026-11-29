import { pick } from "@__APP_SLUG__/core";
import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import type { ReactNode } from "react";

import { LOCALES, OG_LOCALES, localeFrom, type LangParams } from "@/lib/i18n";
import { APP_NAME, siteUrl } from "@/lib/site";

import "../globals.css";
import { strings } from "./strings";

// The same font as the app (Inter), self-hosted by Next at build time.
const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

// Both languages are known in advance: `/en/…` and `/fr/…` are prerendered at build time.
export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: LangParams }): Promise<Metadata> {
  const locale = localeFrom((await params).lang);
  const s = pick(strings, locale).meta;
  return {
    metadataBase: new URL(siteUrl),
    title: { default: s.title, template: `%s · ${APP_NAME}` },
    description: s.description,
    applicationName: APP_NAME,
    openGraph: {
      type: "website",
      siteName: APP_NAME,
      title: s.title,
      description: s.description,
      locale: OG_LOCALES[locale],
      alternateLocale: LOCALES.filter((other) => other !== locale).map((other) => OG_LOCALES[other]),
      // Declared by hand: an `openGraph` defined here replaces the root
      // segment's, so the image from `app/opengraph-image.jpg` (made by
      // `pnpm images:build`). The file is still served at this address.
      images: [
        { url: "/opengraph-image.jpg", width: 1200, height: 630, type: "image/jpeg", alt: s.ogAlt },
      ],
    },
    twitter: { card: "summary_large_image" },
  };
}

export const viewport: Viewport = {
  themeColor: "#0E0F13",
  colorScheme: "dark",
};

export default async function RootLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: LangParams;
}) {
  const locale = localeFrom((await params).lang);
  // When accounts arrive, mount the auth provider here only if `isCloudEnabled` (src/lib/cloud.ts).
  return (
    <html lang={locale} className={inter.variable}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
