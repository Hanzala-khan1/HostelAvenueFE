'use client';

import { useEffect, useState } from 'react';

import { SOURCE_PARAM, sourceParam } from '@/lib/utils/contact-source';

/**
 * `?next=` target for login links on a hostel page. Keeps `?from=…`, so a contact after login is
 * still counted for the finder / map / shared link that brought the visitor (FR-70).
 * Read in an effect: during a client-side navigation the URL is updated only after rendering.
 */
export function useHostelReturnPath(slug: string): string {
  const [from, setFrom] = useState<string | null>(null);
  useEffect(() => setFrom(sourceParam()), [slug]);
  return from ? `/h/${slug}?${SOURCE_PARAM}=${from}` : `/h/${slug}`;
}
