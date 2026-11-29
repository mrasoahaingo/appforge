import { describe, expect, it } from 'vitest';

import { defineStrings, getLocale, getLocaleTag, pick, resolveLocale, setLocale, withLocale } from './i18n';

describe('resolveLocale', () => {
  it('takes the first supported language, English otherwise', () => {
    expect(resolveLocale(['fr-FR', 'en-US'])).toEqual({ locale: 'fr', tag: 'fr-FR' });
    expect(resolveLocale(['de-DE', 'fr-CA'])).toEqual({ locale: 'fr', tag: 'fr-CA' });
    expect(resolveLocale(['en-GB'])).toEqual({ locale: 'en', tag: 'en-GB' });
    expect(resolveLocale(['de-DE', 'es-ES'])).toEqual({ locale: 'en', tag: 'en-US' });
    expect(resolveLocale([])).toEqual({ locale: 'en', tag: 'en-US' });
    expect(resolveLocale([null, 'fr_BE'])).toEqual({ locale: 'fr', tag: 'fr-BE' });
  });
});

describe('pick and withLocale', () => {
  const strings = defineStrings({ en: { hi: 'Hello' }, fr: { hi: 'Bonjour' } });

  it('follows the current language or the requested one', () => {
    expect(pick(strings).hi).toBe('Hello');
    expect(pick(strings, 'fr').hi).toBe('Bonjour');
    setLocale('fr');
    expect(pick(strings).hi).toBe('Bonjour');
  });

  it('withLocale restores the previous language', () => {
    expect(withLocale('fr', () => pick(strings).hi)).toBe('Bonjour');
    expect(getLocale()).toBe('en');
  });
});

describe('getLocaleTag', () => {
  it('keeps the device tag for the current language', () => {
    setLocale('en', 'en-GB');
    expect(getLocaleTag()).toBe('en-GB');
    expect(getLocaleTag('fr')).toBe('fr-FR');
  });
});
