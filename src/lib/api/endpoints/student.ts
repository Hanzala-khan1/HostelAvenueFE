import { api } from '../browser';
import type { ContactSource, OwnerContact } from '../types';

// `/student/*` — role STUDENT (APPLICATION_FLOWS FR-62, FR-101).

export const studentApi = {
  /** FR-62: reveals owner phone / WhatsApp; logs CONTACT_REVEALED; 429 after the daily limit. */
  revealContact: (slug: string, source: ContactSource = 'DIRECT') =>
    api.get<OwnerContact>(`/student/hostels/${encodeURIComponent(slug)}/contact`, {
      query: { source },
    }),

  // FR-101 seat requests (POST/GET /student/seat-requests, POST .../:id/cancel) are added here
  // once backend task 4.3 ships and `npm run api:types` picks them up.
};
