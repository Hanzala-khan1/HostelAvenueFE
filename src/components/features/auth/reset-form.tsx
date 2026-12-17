'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';

import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field, fieldAria } from '@/components/ui/field';
import { useErrorMessage } from '@/hooks/use-error-message';
import { useFieldError } from '@/hooks/use-form-helpers';
import { Link } from '@/i18n/navigation';
import { authApi } from '@/lib/api/endpoints/auth';
import { resetSchema, type ResetForm } from '@/lib/forms/auth-schemas';

import { PasswordInput } from './password-input';

/** FR-4: the reset link carries `?token=` (email link or admin-issued link). */
export function ResetFormView() {
  const t = useTranslations('auth');
  const token = useSearchParams().get('token');
  const errorMessage = useErrorMessage();
  const reset = useMutation({ mutationFn: authApi.resetPassword });
  const form = useForm<ResetForm>({
    resolver: zodResolver(resetSchema),
    defaultValues: { newPassword: '', confirm: '' },
  });
  const err = useFieldError(form.formState.errors);

  if (!token) return <Alert tone="error">{t('resetMissingToken')}</Alert>;

  if (reset.isSuccess) {
    return (
      <div className="space-y-4">
        <Alert tone="success">{t('resetDone')}</Alert>
        <Button asChild size="lg" className="w-full">
          <Link href="/login">{t('loginButton')}</Link>
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={form.handleSubmit((v) => reset.mutate({ token, newPassword: v.newPassword }))}
      noValidate
      className="space-y-4"
    >
      <Field
        id="newPassword"
        label={t('newPassword')}
        error={err('newPassword')}
        hint={t('passwordHint')}
      >
        <PasswordInput
          {...fieldAria('newPassword', err('newPassword'), true)}
          {...form.register('newPassword')}
          autoComplete="new-password"
          autoFocus
        />
      </Field>
      <Field id="confirm" label={t('confirmPassword')} error={err('confirm')}>
        <PasswordInput
          {...fieldAria('confirm', err('confirm'))}
          {...form.register('confirm')}
          autoComplete="new-password"
        />
      </Field>
      {reset.isError && <Alert tone="error">{errorMessage(reset.error)}</Alert>}
      <Button type="submit" size="lg" className="w-full" loading={reset.isPending}>
        {t('resetButton')}
      </Button>
    </form>
  );
}
