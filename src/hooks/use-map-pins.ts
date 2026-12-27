import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { finderApi } from '@/lib/api/endpoints/finder';
import type { FinderQuery } from '@/lib/api/types';

import { queryKeys } from './query-keys';

/** Pins inside the visible box (FR-63). The old pins stay on the map while new ones load. */
export function useMapPins(query: FinderQuery, bbox: string | null) {
  // The map endpoint takes the filters but has no order.
  const filters: FinderQuery = { ...query, sort: undefined };
  return useQuery({
    queryKey: queryKeys.mapPins(filters, bbox),
    queryFn: ({ signal }) => finderApi.map({ ...filters, bbox: bbox! }, signal),
    enabled: bbox !== null,
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });
}
