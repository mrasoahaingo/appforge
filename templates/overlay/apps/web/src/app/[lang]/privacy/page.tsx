import { defineStrings, pick } from "@__APP_SLUG__/core";
import type { Metadata } from "next";

import { LegalPage } from "@/components/legal-page";
import { alternatesFor, localeFrom, type LangParams } from "@/lib/i18n";

import { PrivacyEn } from "./content-en";
import { PrivacyFr } from "./content-fr";

const strings = defineStrings({
  en: {
    title: "Privacy",
    description: "The data __APP_NAME__ uses, where it stays, and how to erase it.",
    intro:
      "__APP_NAME__ works without an account, without ads and without trackers. Here is what the app keeps, where, and how to erase it all.",
  },
  fr: {
    title: "Confidentialité",
    description: "Les données qu’utilise __APP_NAME__, où elles restent, et comment les effacer.",
    intro:
      "__APP_NAME__ fonctionne sans compte, sans publicité et sans traceur. Voici ce que l’app garde, où, et comment tout effacer.",
  },
});

export async function generateMetadata({ params }: { params: LangParams }): Promise<Metadata> {
  const locale = localeFrom((await params).lang);
  const s = pick(strings, locale);
  return {
    title: s.title,
    description: s.description,
    alternates: alternatesFor(locale, "/privacy"),
  };
}

/**
 * Privacy policy, required by the App Store. It describes what the code
 * really does: data on the device, the website on Vercel. Update both
 * `content-en.tsx` and `content-fr.tsx` whenever a service is added
 * (`LEGAL.features`).
 */
export default async function PrivacyPage({ params }: { params: LangParams }) {
  const locale = localeFrom((await params).lang);
  const s = pick(strings, locale);
  return (
    <LegalPage locale={locale} path="/privacy" title={s.title} intro={s.intro}>
      {locale === "fr" ? <PrivacyFr /> : <PrivacyEn />}
    </LegalPage>
  );
}
