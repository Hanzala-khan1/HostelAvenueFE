'use client';

import { useTranslations } from 'next-intl';

import { ApiError } from '@/lib/api/errors';

/** API error `code` → translated message (APPLICATION_FLOWS §0.2). */
export function useErrorMessage() {
  const t = useTranslations('errors');
  return (error: unknown): string => {
    if (error instanceof ApiError) {
      return t.has(error.code) ? t(error.code) : t('INTERNAL_ERROR');
    }
    return t('INTERNAL_ERROR');
  };
}
