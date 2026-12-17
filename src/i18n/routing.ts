import { defineRouting } from 'next-intl/routing';

// English only for now (decided 2026-12-18). URLs carry no locale prefix (/hostels, /h/slug).
// All strings still live in messages/en.json, so another language can be added later by adding
// a locale here and a second message file — no component changes.
export const routing = defineRouting({
  locales: ['en'],
  defaultLocale: 'en',
  localePrefix: 'never',
});

export type Locale = (typeof routing.locales)[number];
