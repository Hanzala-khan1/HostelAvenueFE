import type { FinderQuery } from '@/lib/api/types';

/** All TanStack Query keys in one place so invalidation stays consistent. */
export const queryKeys = {
  me: ['me'] as const,
  seatRequests: ['seat-requests'] as const,
  universities: ['universities'] as const,
  mapPins: (filters: FinderQuery, bbox: string | null) => ['finder-map', filters, bbox] as const,
  ownerContact: (slug: string) => ['owner-contact', slug] as const,
};
