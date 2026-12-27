import type { ContactSource } from '@/lib/api/types';

export const SOURCE_PARAM = 'from';

const SOURCES: Record<string, ContactSource> = {
  finder: 'FINDER',
  map: 'MAP',
  share: 'SHARE_LINK',
};

/**
 * The known source in the current URL, or null. Our own links add `?from=finder|map|share`;
 * `?src=share` is the form in the API docs (FR-11). Browser only.
 */
export function sourceParam(): string | null {
  const params = new URLSearchParams(window.location.search);
  const value = params.get(SOURCE_PARAM) ?? params.get('src');
  return value !== null && Object.hasOwn(SOURCES, value) ? value : null;
}

/** Where the visitor came from (FR-70). Browser only. */
export function currentSource(): ContactSource {
  const value = sourceParam();
  return (value && SOURCES[value]) || 'DIRECT';
}
