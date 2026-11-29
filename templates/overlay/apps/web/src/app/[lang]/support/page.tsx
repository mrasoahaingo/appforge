import { pick } from "@__APP_SLUG__/core";
import type { Metadata } from "next";

import { Fill, LegalPage, Section } from "@/components/legal-page";
import { alternatesFor, localeFrom, type LangParams } from "@/lib/i18n";
import { LEGAL } from "@/lib/legal";

import { strings } from "./strings";

export async function generateMetadata({ params }: { params: LangParams }): Promise<Metadata> {
  const locale = localeFrom((await params).lang);
  const s = pick(strings, locale);
  return {
    title: s.title,
    description: s.description,
    alternates: alternatesFor(locale, "/support"),
  };
}

/**
 * Support page: the App Store listing's "Support URL". The contact comes from
 * `LEGAL.contactEmail` (highlighted until filled in), the answers from
 * `strings.ts`.
 */
export default async function SupportPage({ params }: { params: LangParams }) {
  const locale = localeFrom((await params).lang);
  const s = pick(strings, locale);
  return (
    <LegalPage locale={locale} path="/support" title={s.title} intro={s.intro} showUpdated={false}>
      <Section id="contact" title={s.contactTitle}>
        <p>
          {s.contactBody} <Fill locale={locale} value={LEGAL.contactEmail} email />
        </p>
        <p>{s.contactNote}</p>
      </Section>

      <section aria-labelledby="faq-title">
        <h2 id="faq-title" className="text-2xl font-semibold tracking-tight">
          {s.faqTitle}
        </h2>
        <dl className="mt-6 border-t border-line">
          {s.faq.map((item) => (
            <div key={item.id} id={item.id} className="scroll-mt-6 border-b border-line py-6">
              <dt className="text-lg font-medium text-fg">{item.question}</dt>
              {item.answer.map((paragraph) => (
                <dd key={paragraph} className="mt-3 leading-relaxed text-pretty text-muted">
                  {paragraph}
                </dd>
              ))}
            </div>
          ))}
        </dl>
      </section>
    </LegalPage>
  );
}
