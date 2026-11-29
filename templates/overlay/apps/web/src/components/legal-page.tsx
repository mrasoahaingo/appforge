import { defineStrings, getLocaleTag, pick } from "@__APP_SLUG__/core";
import Link from "next/link";
import type { ReactNode } from "react";

import { LanguageSwitch } from "@/components/language-switch";
import { localePath, type Locale } from "@/lib/i18n";
import { LEGAL, isPlaceholder } from "@/lib/legal";
import { APP_NAME } from "@/lib/site";

const strings = defineStrings({
  en: {
    terms: "Terms",
    privacy: "Privacy",
    support: "Support",
    updated: (date: string) => `Last updated: ${date}`,
    contact: "Contact:",
    toFill: "To be filled in src/lib/legal.ts",
  },
  fr: {
    terms: "Conditions",
    privacy: "Confidentialité",
    support: "Assistance",
    updated: (date: string) => `Dernière mise à jour : ${date}`,
    contact: "Contact :",
    toFill: "À compléter dans src/lib/legal.ts",
  },
});

/** "November 27, 2026", "27 novembre 2026". */
function formatUpdatedAt(locale: Locale): string {
  const [year, month, day] = LEGAL.updatedAt.split("-").map(Number);
  return new Intl.DateTimeFormat(getLocaleTag(locale), {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

/**
 * Layout of the legal and support pages: readable on a phone (people arrive
 * from the app or the App Store), one column.
 */
export function LegalPage({
  locale,
  path,
  title,
  intro,
  showUpdated = true,
  children,
}: {
  locale: Locale;
  /** Page address without the language prefix, for the link to the other language. */
  path: `/${string}`;
  title: string;
  intro: string;
  /** The update date of legal pages; support doesn't show it. */
  showUpdated?: boolean;
  children: ReactNode;
}) {
  const s = pick(strings, locale);
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col px-5 sm:px-8">
      <header className="flex h-16 items-center justify-between sm:h-20">
        <Link href={localePath(locale, "/")} className="text-xl font-semibold tracking-tight">
          {APP_NAME}
        </Link>
        <nav className="-mr-2 flex text-sm font-medium text-muted">
          <Link
            href={localePath(locale, "/terms")}
            className="inline-flex min-h-11 items-center px-2 transition-colors hover:text-fg"
          >
            {s.terms}
          </Link>
          <Link
            href={localePath(locale, "/privacy")}
            className="inline-flex min-h-11 items-center px-2 transition-colors hover:text-fg"
          >
            {s.privacy}
          </Link>
        </nav>
      </header>

      <main className="pb-16">
        <h1 className="mt-6 text-[2.4rem] leading-[1.05] font-bold tracking-tight text-balance sm:text-5xl">
          {title}
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-pretty text-muted">{intro}</p>
        {showUpdated && <p className="mt-3 text-sm text-dim">{s.updated(formatUpdatedAt(locale))}</p>}
        <div className="mt-10 space-y-10">{children}</div>
      </main>

      <footer className="mt-auto flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-t border-line py-8 text-sm text-dim">
        <p>
          <Fill value={LEGAL.publisher} locale={locale} /> · {s.contact}{" "}
          <Fill value={LEGAL.contactEmail} locale={locale} email />
        </p>
        <nav className="-mx-2 flex">
          <Link
            href={localePath(locale, "/support")}
            className="inline-flex min-h-11 items-center px-2 transition-colors hover:text-fg"
          >
            {s.support}
          </Link>
          <LanguageSwitch locale={locale} path={path} />
        </nav>
      </footer>
    </div>
  );
}

export function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-6">
      <h2 id={`${id}-title`} className="text-2xl font-semibold tracking-tight">
        {title}
      </h2>
      <div className="mt-4 space-y-4 leading-relaxed text-pretty text-muted [&_strong]:font-medium [&_strong]:text-fg">
        {children}
      </div>
    </section>
  );
}

/** A plain bulleted list, in the pages' tone. */
export function List({ children }: { children: ReactNode }) {
  return <ul className="list-disc space-y-2 pl-5 marker:text-dim">{children}</ul>;
}

/**
 * A legal value: shown as is once filled in, and highlighted while it isn't,
 * so a page with holes doesn't get published.
 */
export function Fill({
  value,
  locale,
  email = false,
}: {
  value: string;
  locale: Locale;
  email?: boolean;
}) {
  if (isPlaceholder(value)) {
    return (
      <mark className="rounded bg-accent/15 px-1 text-accent" title={pick(strings, locale).toFill}>
        {value}
      </mark>
    );
  }
  if (email) {
    return (
      <a href={`mailto:${value}`} className="text-accent underline underline-offset-4">
        {value}
      </a>
    );
  }
  return <>{value}</>;
}
