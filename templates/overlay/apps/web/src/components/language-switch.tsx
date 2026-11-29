import { LANGUAGE_NAMES, localePath, otherLocale, type Locale } from "@/lib/i18n";

/**
 * The discreet link to the same page in the other language. A plain `<a>`:
 * the page reloads entirely, `<html lang>` follows.
 * No redirect based on the browser's language: the choice is made here.
 */
export function LanguageSwitch({
  locale,
  path,
  className = "",
}: {
  locale: Locale;
  path: `/${string}`;
  className?: string;
}) {
  const target = otherLocale(locale);
  return (
    <a
      href={localePath(target, path)}
      hrefLang={target}
      lang={target}
      className={`inline-flex min-h-11 items-center px-2 transition-colors hover:text-fg ${className}`}
    >
      {LANGUAGE_NAMES[target]}
    </a>
  );
}
