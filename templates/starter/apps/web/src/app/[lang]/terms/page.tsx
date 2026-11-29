import { defineStrings, pick } from "@__APP_SLUG__/core";
import type { Metadata } from "next";

import { LegalPage } from "@/components/legal-page";
import { alternatesFor, localeFrom, type LangParams } from "@/lib/i18n";

import { TermsEn } from "./content-en";
import { TermsFr } from "./content-fr";

const strings = defineStrings({
  en: {
    title: "Terms of use",
    description: "The rules for using __APP_NAME__.",
    intro: "What __APP_NAME__ offers you and what it isn’t. Written to be read.",
  },
  fr: {
    title: "Conditions d’utilisation",
    description: "Les règles d’utilisation de __APP_NAME__.",
    intro: "Ce que __APP_NAME__ te propose et ce qu’il n’est pas. Écrit pour être lu.",
  },
});

export async function generateMetadata({ params }: { params: LangParams }): Promise<Metadata> {
  const locale = localeFrom((await params).lang);
  const s = pick(strings, locale);
  return {
    title: s.title,
    description: s.description,
    alternates: alternatesFor(locale, "/terms"),
  };
}

/**
 * Terms of use. Publisher details come from `src/lib/legal.ts`. The text lives
 * in `content-en.tsx` and its translation in `content-fr.tsx`: every change
 * goes in both. When __APP_NAME__ Plus goes on sale, add the conditions of
 * sale here (required by the App Store for a subscription).
 */
export default async function TermsPage({ params }: { params: LangParams }) {
  const locale = localeFrom((await params).lang);
  const s = pick(strings, locale);
  return (
    <LegalPage locale={locale} path="/terms" title={s.title} intro={s.intro}>
      {locale === "fr" ? <TermsFr /> : <TermsEn />}
    </LegalPage>
  );
}
