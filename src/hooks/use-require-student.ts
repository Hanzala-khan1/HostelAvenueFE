'use client';

import { useEffect } from 'react';

import { usePathname, useRouter } from '@/i18n/navigation';

import { useMe } from './use-me';

/** Guard for student-only pages: guests go to /login?next=<this page>. */
export function useRequireStudent() {
  const state = useMe();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (state.isGuest) {
      router.replace({ pathname: '/login', query: { next: pathname } });
    }
  }, [state.isGuest, router, pathname]);

  return state;
}
