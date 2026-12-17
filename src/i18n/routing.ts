import { defineRouting } from 'next-intl/routing';

// FR-68: Urdu (RTL, default) + English. Every URL carries the locale: /ur/..., /en/...
export const routing = defineRouting({
  locales: ['ur', 'en'],
  defaultLocale: 'ur',
  localePrefix: 'always',
});

export type Locale = (typeof routing.locales)[number];

export const RTL_LOCALES: readonly Locale[] = ['ur'];

export function directionOf(locale: Locale): 'rtl' | 'ltr' {
  return RTL_LOCALES.includes(locale) ? 'rtl' : 'ltr';
}
