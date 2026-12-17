/** Only allow internal paths in `?next=` (no open redirects). */
export function safeNextPath(next: string | null | undefined, fallback = '/hostels'): string {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.includes('\\')) {
    return fallback;
  }
  // Strip a locale prefix — the locale-aware router adds the current one.
  return next.replace(/^\/(ur|en)(?=\/|$)/, '') || '/';
}
