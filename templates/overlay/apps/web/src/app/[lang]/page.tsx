import { pick } from "@__APP_SLUG__/core";
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

import { LanguageSwitch } from "@/components/language-switch";
import { alternatesFor, localeFrom, localePath, type LangParams } from "@/lib/i18n";
import { APP_NAME } from "@/lib/site";

import { strings } from "./strings";

export async function generateMetadata({ params }: { params: LangParams }): Promise<Metadata> {
  const locale = localeFrom((await params).lang);
  return { alternates: alternatesFor(locale, "/") };
}

/**
 * Placeholder home page: name, tagline, links. `/appforge:site` replaces it
 * with the real page (screenshots, the app's promise, download link).
 */
export default async function HomePage({ params }: { params: LangParams }) {
  const locale = localeFrom((await params).lang);
  const s = pick(strings, locale).home;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col px-5 sm:px-10">
      <header className="flex h-16 items-center justify-between sm:h-20">
        <p className="text-xl font-semibold tracking-tight">{APP_NAME}</p>
        <span className="inline-flex min-h-11 items-center rounded-full border border-line px-4 text-sm whitespace-nowrap text-muted">
          {s.soon}
        </span>
      </header>

      <main className="flex flex-1 flex-col justify-center py-16">
        <div className="animate-rise">
          <h1 className="text-[clamp(2.75rem,8vw,5rem)] leading-[1] font-bold tracking-tight text-balance [overflow-wrap:anywhere]">
            {APP_NAME}
          </h1>
          <p className="mt-6 text-2xl leading-snug text-balance text-accent sm:text-3xl">{s.tagline}</p>
          <p className="mt-6 max-w-[34rem] text-lg leading-relaxed text-pretty text-muted">{s.body}</p>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-dim">
            {s.facts.map((fact) => (
              <li key={fact} className="flex items-center gap-2">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
                {fact}
              </li>
            ))}
          </ul>
        </div>
      </main>

      <footer className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-t border-line py-8 text-sm text-dim">
        <p>
          © __YEAR__ {APP_NAME}
        </p>
        <nav className="-mx-2 flex flex-wrap">
          <FooterLink href={localePath(locale, "/support")}>{s.support}</FooterLink>
          <FooterLink href={localePath(locale, "/privacy")}>{s.privacy}</FooterLink>
          <FooterLink href={localePath(locale, "/terms")}>{s.terms}</FooterLink>
          <LanguageSwitch locale={locale} path="/" />
        </nav>
      </footer>
    </div>
  );
}

function FooterLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-11 items-center px-2 whitespace-nowrap transition-colors duration-200 hover:text-fg"
    >
      {children}
    </Link>
  );
}
