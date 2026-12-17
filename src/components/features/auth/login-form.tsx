'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';

import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field, fieldAria } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { useLogin } from '@/hooks/use-auth';
import { useErrorMessage } from '@/hooks/use-error-message';
import { useFieldError } from '@/hooks/use-form-helpers';
import { Link, useRouter } from '@/i18n/navigation';
import { loginSchema, type LoginForm } from '@/lib/forms/auth-schemas';
import { dashboardUrl } from '@/lib/utils/links';
import { safeNextPath } from '@/lib/utils/safe-next';

import { PasswordInput } from './password-input';

/** FR-100: students log in with phone + password; other roles are sent to the dashboard app. */
export function LoginFormView() {
  const t = useTranslations('auth');
  const router = useRouter();
  const next = useSearchParams().get('next');
  const login = useLogin();
  const errorMessage = useErrorMessage();
  const form = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: '', password: '' },
  });
  const err = useFieldError(form.formState.errors);

  const onSubmit = form.handleSubmit((values) =>
    login.mutate(values, {
      onSuccess: ({ user }) => {
        if (user.role === 'STUDENT') router.replace(safeNextPath(next));
        else window.location.assign(dashboardUrl());
      },
    }),
  );

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <Field id="identifier" label={t('identifier')} error={err('identifier')}>
        <Input
          {...fieldAria('identifier', err('identifier'))}
          {...form.register('identifier')}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder={t('identifierPlaceholder')}
          className="ltr-nums"
          autoFocus
        />
      </Field>
      <Field id="password" label={t('password')} error={err('password')}>
        <PasswordInput
          {...fieldAria('password', err('password'))}
          {...form.register('password')}
          autoComplete="current-password"
        />
      </Field>
      <div className="flex justify-end">
        <Link href="/forgot-password" className="text-small font-medium text-primary-text hover:underline">
          {t('forgot')}
        </Link>
      </div>
      {login.isError && <Alert tone="error">{errorMessage(login.error)}</Alert>}
      <Button type="submit" size="lg" className="w-full" loading={login.isPending}>
        {t('loginButton')}
      </Button>
    </form>
  );
}
