import { api } from '../browser';
import type { PublicEventInput } from '../types';

export const eventsApi = {
  /**
   * FR-70: the API counts each type once per visitor and day. `keepalive` lets the request finish
   * when the click opens the dialer / WhatsApp or the visitor leaves.
   */
  record: (input: PublicEventInput) =>
    api.post<void>('/public/events', input, { skipRefresh: true, keepalive: true }),
};
