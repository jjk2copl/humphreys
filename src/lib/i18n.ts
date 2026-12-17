import { ko } from '@/i18n/ko';
import { en } from '@/i18n/en';

export const LOCALES = ['ko', 'en'] as const;
export type Locale = (typeof LOCALES)[number];
export type Dictionary = typeof ko;

export function isLocale(s: string): s is Locale {
  return (LOCALES as readonly string[]).includes(s);
}

/** Accept-Language의 첫 번째 언어가 한국어면 ko, 아니면 en. */
export function pickLocale(acceptLanguage: string | null): Locale {
  const first = (acceptLanguage ?? '').split(',')[0]?.trim().toLowerCase() ?? '';
  return first.startsWith('ko') ? 'ko' : 'en';
}

/** '/ko/listings/23?x=1' → '/en/listings/23?x=1' */
export function switchLocalePath(pathname: string, to: Locale): string {
  return pathname.replace(/^\/(ko|en)(?=\/|\?|$)/, `/${to}`);
}

const dictionaries: Record<Locale, Dictionary> = { ko, en };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

export function isSitePublic(): boolean {
  return process.env.SITE_PUBLIC === 'true';
}
