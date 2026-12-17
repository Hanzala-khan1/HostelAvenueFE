'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';

import { PasswordInput } from '@/components/features/auth/password-input';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardTitle } from '@/components/ui/card';
import { Field, fieldAria } from '@/components/ui/field';
import { useToast } from '@/components/ui/toast';
import { queryKeys } from '@/hooks/query-keys';
import { useErrorMessage } from '@/hooks/use-error-message';
import { useFieldError } from '@/hooks/use-form-helpers';
import { authApi } from '@/lib/api/endpoints/auth';
import { isApiError } from '@/lib/api/errors';
import { changePasswordSchema, type ChangePasswordForm } from '@/lib/forms/auth-schemas';

export function ChangePasswordCard({ icon }: { icon: React.ReactNode }) {
  const t = useTranslations('account');
  const toast = useToast();
  const qc = useQueryClient();
  const errorMessage = useErrorMessage();
  const form = useForm<ChangePasswordForm>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirm: '' },
  });
  const err = useFieldError(form.formState.errors);
  const change = useMutation({
    mutationFn: (v: ChangePasswordForm) =>
      authApi.changePassword({ currentPassword: v.currentPassword, newPassword: v.newPassword }),
    onSuccess: () => {
      form.reset();
      toast(t('passwordChanged'));
      qc.invalidateQueries({ queryKey: queryKeys.me });
    },
    onError: (error) => {
      if (isApiError(error, 'INVALID_CREDENTIALS')) {
        form.setError('currentPassword', { message: errorMessage(error) });
      }
    },
  });

  return (
    <Card>
      <CardTitle className="flex items-center gap-2">
        {icon}
        {t('changePassword')}
      </CardTitle>
      <form onSubmit={form.handleSubmit((v) => change.mutate(v))} noValidate className="space-y-4">
        <Field id="currentPassword" label={t('currentPassword')} error={err('currentPassword')}>
          <PasswordInput
            {...fieldAria('currentPassword', err('currentPassword'))}
            {...form.register('currentPassword')}
            autoComplete="current-password"
          />
        </Field>
        <Field id="newPassword" label={t('newPassword')} error={err('newPassword')}>
          <PasswordInput
            {...fieldAria('newPassword', err('newPassword'))}
            {...form.register('newPassword')}
            autoComplete="new-password"
          />
        </Field>
        <Field id="confirmNew" label={t('confirmPassword')} error={err('confirm')}>
          <PasswordInput
            {...fieldAria('confirmNew', err('confirm'))}
            {...form.register('confirm')}
            autoComplete="new-password"
          />
        </Field>
        {change.isError && !isApiError(change.error, 'INVALID_CREDENTIALS') && (
          <Alert tone="error">{errorMessage(change.error)}</Alert>
        )}
        <Button type="submit" loading={change.isPending}>
          {t('changePassword')}
        </Button>
      </form>
    </Card>
  );
}
