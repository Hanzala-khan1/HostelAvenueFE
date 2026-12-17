'use client';

import { useQuery } from '@tanstack/react-query';
import { useSyncExternalStore } from 'react';

import { authApi } from '@/lib/api/endpoints/auth';
import { isApiError } from '@/lib/api/errors';

import { queryKeys } from './query-keys';

const noopSubscribe = () => () => {};

/** `false` on the server and during hydration, `true` afterwards (and on client-side mounts). */
function useHydrated() {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

/**
 * The logged-in user, or `null` for a guest. A 401 (after the silent refresh failed) means
 * "guest", not an error.
 *
 * The server always renders the "pending" state (it can't see the session cookie), so during
 * hydration this hook also reports pending — even if `/me` already settled — to keep the first
 * client render identical to the server HTML. Without this, React throws a hydration mismatch
 * when the query resolves before a lower part of the page hydrates.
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
  const hydrated = useHydrated();
  const me = hydrated ? (query.data ?? null) : null;
  return {
    ...query,
    isPending: !hydrated || query.isPending,
    me,
    isGuest: hydrated && query.isSuccess && me === null,
    isStudent: me?.user.role === 'STUDENT',
  };
}
