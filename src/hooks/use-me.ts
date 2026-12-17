'use client';

import { useQuery } from '@tanstack/react-query';

import { authApi } from '@/lib/api/endpoints/auth';
import { isApiError } from '@/lib/api/errors';

import { queryKeys } from './query-keys';

/**
 * The logged-in user, or `null` for a guest. A 401 (after the silent refresh failed) means
 * "guest", not an error.
 */
export function useMe() {
  const query = useQuery({
    queryKey: queryKeys.me,
    queryFn: async () => {
      try {
        return await authApi.me();
      } catch (error) {
        if (isApiError(error) && error.status === 401) return null;
        throw error;
      }
    },
    staleTime: 60_000,
    retry: false,
  });
  const me = query.data ?? null;
  return {
    ...query,
    me,
    isGuest: query.isSuccess && me === null,
    isStudent: me?.user.role === 'STUDENT',
  };
}
