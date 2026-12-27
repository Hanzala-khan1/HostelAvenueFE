import type { ContactSource } from '@/lib/api/types';

/** Where the visitor came from (FR-70): our own links add `?from=finder|map|share`. Browser only. */
export function currentSource(): ContactSource {
  const from = new URLSearchParams(window.location.search).get('from');
  if (from === 'finder') return 'FINDER';
  if (from === 'map') return 'MAP';
  if (from === 'share') return 'SHARE_LINK';
  return 'DIRECT';
}
