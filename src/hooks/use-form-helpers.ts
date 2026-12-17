'use client';

import { useTranslations } from 'next-intl';
import type { FieldErrors, FieldValues, Path, UseFormSetError } from 'react-hook-form';

import { ApiError } from '@/lib/api/errors';
import type { Msg } from '@/lib/forms/auth-schemas';

/** Translate a form field error (schema messages are `validation.*` keys). */
export function useFieldError<T extends FieldValues>(errors: FieldErrors<T>) {
  const t = useTranslations('validation');
  return (name: Path<T>): string | undefined => {
    const message = (errors as Record<string, { message?: string } | undefined>)[name]?.message;
    if (!message) return undefined;
    return t.has(message as Msg) ? t(message as Msg) : message;
  };
}

/**
 * `400 VALIDATION_ERROR` → set the API's field messages on the form (APPLICATION_FLOWS §0.2).
 * Returns true when at least one field was matched.
 */
export function applyApiFieldErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fields: readonly Path<T>[],
): boolean {
  if (!(error instanceof ApiError)) return false;
  let matched = false;
  for (const [path, message] of Object.entries(error.fieldErrors())) {
    const field = fields.find((f) => f === path);
    if (field) {
      setError(field, { message });
      matched = true;
    }
  }
  return matched;
}
