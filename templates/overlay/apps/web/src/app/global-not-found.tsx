import { DEFAULT_LOCALE, defineStrings, isLocale, pick, type Locale } from "@__APP_SLUG__/core";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { headers } from "next/headers";
import Link from "next/link";
import { Suspense } from "react";

import { localePath } from "@/lib/i18n";
import { LOCALE_HEADER } from "@/lib/locale-header";
import { APP_NAME, siteUrl } from "@/lib/site";

import "./globals.css";

// Not-found page for the whole site. The root layout lives under
// `app/[lang]`: an unknown address has no shared layout, hence this complete
// document (`experimental.globalNotFound` in `next.config.ts`). It doesn't
// receive the `[lang]` segment: the language comes from the header the proxy
// sets from the address. Reading a header is request-time data: with Cache
// Components on (create-next-app's default), it must sit inside <Suspense>,
// so the document shell is prerendered in English and the localized body
// streams in.

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

const strings = defineStrings({
  en: {
    title: "Nothing here.",
    body: "This page doesn’t exist, or no longer does.",
    home: `Back to ${APP_NAME}`,
  },
  fr: {
    title: "Rien par ici.",
    body: "Cette page n’existe pas, ou plus.",
    home: `Revenir à ${APP_NAME}`,
  },
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: `404 · ${APP_NAME}`,
  robots: { index: false, follow: false },
};

export default function GlobalNotFound() {
  return (
    <html lang={DEFAULT_LOCALE} className={inter.variable}>
      <body className="min-h-dvh">
        <Suspense fallback={<NotFoundBody locale={DEFAULT_LOCALE} />}>
          <LocalizedBody />
        </Suspense>
      </body>
    </html>
  );
}

async function LocalizedBody() {
  const value = (await headers()).get(LOCALE_HEADER);
  return <NotFoundBody locale={isLocale(value) ? value : DEFAULT_LOCALE} />;
}

function NotFoundBody({ locale }: { locale: Locale }) {
  const s = pick(strings, locale);
  return (
    <main lang={locale} className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-6 py-16">
      <h1 className="text-5xl leading-[1.05] font-bold tracking-tight text-balance">{s.title}</h1>
      <p className="mt-5 text-lg leading-relaxed text-pretty text-muted">{s.body}</p>
      <p className="mt-8">
        <Link
          href={localePath(locale, "/")}
          className="text-lg font-medium text-accent underline underline-offset-4"
        >
          {s.home}
        </Link>
      </p>
    </main>
  );
}
