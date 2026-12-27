'use client';

import { useEffect } from 'react';

import { trackHostelEvent } from '@/lib/utils/track';

/** FR-70: reports one page view per visit. Client-side, because the page itself is cached (ISR). */
export function PageView({ hostelId }: { hostelId: string }) {
  useEffect(() => trackHostelEvent(hostelId, 'PAGE_VIEW'), [hostelId]);
  return null;
}
