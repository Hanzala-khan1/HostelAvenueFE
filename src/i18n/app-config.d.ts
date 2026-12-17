import type en from '../messages/en.json';
import type { routing } from './routing';

// Typed translations: a key missing from en.json fails `npm run typecheck`.
// `npm run i18n:check` makes sure ur.json has exactly the same keys.
declare module 'next-intl' {
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    Messages: typeof en;
  }
}
