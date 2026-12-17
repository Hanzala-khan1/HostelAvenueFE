'use client';

import { useTranslations } from 'next-intl';

import { ApiError } from '@/lib/api/errors';

/** API error `code` → translated message (APPLICATION_FLOWS §0.2). */
export function useErrorMessage() {
  const t = useTranslations('errors');
  return (error: unknown): string => {
    if (error instanceof ApiError) {
      // Codes without a translation fall back to a generic message.
      const key = error.code as Parameters<typeof t>[0];
      return t.has(key) ? t(key) : t('INTERNAL_ERROR');
    }
    return t('INTERNAL_ERROR');
  };
}
