import createMiddleware from 'next-intl/middleware';

import { routing } from './i18n/routing';

/**
 * Locale routing only: picks the locale from the URL, then the cookie, then Accept-Language
 * (FR-68). Auth is NOT checked here: the access cookie lives on the API domain and expires
 * every 15 min while the refresh cookie is only sent to the API — so pages that need a login
 * ask the API (`GET /me`) and redirect to /login?next=... themselves (`useRequireStudent`).
 */
export default createMiddleware(routing);

export const config = {
  // Everything except API routes, Next internals, generated icons and files with an extension.
  matcher: ['/((?!api|_next|_vercel|icon|apple-icon|.*\\..*).*)'],
};
