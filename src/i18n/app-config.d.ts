import type en from '../messages/en.json';
import type { routing } from './routing';

// Typed strings: a key missing from en.json fails `npm run typecheck`.
declare module 'next-intl' {
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    Messages: typeof en;
  }
}
