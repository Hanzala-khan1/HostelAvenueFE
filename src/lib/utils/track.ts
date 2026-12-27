import { eventsApi } from '@/lib/api/endpoints/events';
import type { PublicEventInput } from '@/lib/api/types';

import { currentSource } from './contact-source';

/** FR-70 click tracking. Never awaited; a failure must not disturb the visitor. Browser only. */
export function trackHostelEvent(hostelId: string, type: PublicEventInput['type']): void {
  eventsApi.record({ hostelId, type, source: currentSource() }).catch(() => {});
}
