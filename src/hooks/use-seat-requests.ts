'use client';

import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { studentApi } from '@/lib/api/endpoints/student';
import type { CreateSeatRequestInput } from '@/lib/api/types';

import { queryKeys } from './query-keys';

/** FR-101 "My requests". Always refetched on visit: the hostel changes the status, not the student. */
export function useSeatRequests() {
  return useInfiniteQuery({
    queryKey: queryKeys.seatRequests,
    queryFn: ({ pageParam, signal }) => studentApi.seatRequests(pageParam, signal),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    staleTime: 0,
  });
}

export function useCreateSeatRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateSeatRequestInput) => studentApi.createSeatRequest(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.seatRequests }),
  });
}

export function useCancelSeatRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => studentApi.cancelSeatRequest(id),
    // Also after an error: a 409 means the hostel answered meanwhile, so show the new status.
    onSettled: () => qc.invalidateQueries({ queryKey: queryKeys.seatRequests }),
  });
}
