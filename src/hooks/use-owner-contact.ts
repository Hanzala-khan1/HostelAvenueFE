'use client';

import { useMutation } from '@tanstack/react-query';

import { studentApi } from '@/lib/api/endpoints/student';
import type { ContactSource } from '@/lib/api/types';

/** FR-62: a mutation, not a query — every reveal is a counted event on the API (daily limit). */
export function useRevealContact(slug: string) {
  return useMutation({
    mutationFn: (source: ContactSource) => studentApi.revealContact(slug, source),
  });
}
