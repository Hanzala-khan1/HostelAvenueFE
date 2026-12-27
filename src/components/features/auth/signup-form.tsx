'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { FormProvider, useForm } from 'react-hook-form';

import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field, fieldAria } from '@/components/ui/field';
import { Checkbox, Input } from '@/components/ui/input';
import { publicEnv } from '@/config/env';
import { useRegisterStudent } from '@/hooks/use-auth';
import { useErrorMessage } from '@/hooks/use-error-message';
import { applyApiFieldErrors, useFieldError } from '@/hooks/use-form-helpers';
import { Link, useRouter } from '@/i18n/navigation';
import { isApiError } from '@/lib/api/errors';
import type { RegisterStudentInput } from '@/lib/api/types';
import { occupationInput, signupSchema, type SignupForm } from '@/lib/forms/auth-schemas';
import type { UniversityGroup } from '@/lib/utils/universities';
import { cn } from '@/lib/utils/cn';
import { safeNextPath } from '@/lib/utils/safe-next';

import { OccupationFields } from './occupation-fields';
import { PasswordInput } from './password-input';

/** FR-100: student account = name, phone, password, optional email + required profile. */
export function SignupFormView({ universityGroups }: { universityGroups: UniversityGroup[] }) {
  const t = useTranslations('auth');
  const router = useRouter();
  const next = useSearchParams().get('next');
  const register = useRegisterStudent();
  const errorMessage = useErrorMessage();

  const form = useForm<SignupForm>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      name: '',
      phone: '',
      email: '',
      password: '',
      gender: undefined,
      occupation: 'STUDENT',
      universityId: '',
      organizationName: '',
      organizationLocation: '',
      occupationNote: '',
      acceptTerms: false,
    },
  });
  const err = useFieldError(form.formState.errors);
  const gender = form.watch('gender');

  const onSubmit = form.handleSubmit((v) => {
    const input: RegisterStudentInput = {
      name: v.name,
      phone: v.phone,
      email: v.email || undefined,
      password: v.password,
      gender: v.gender,
      ...occupationInput(v),
      acceptTerms: true,
      termsVersion: publicEnv.termsVersion,
    };
    register.mutate(input, {
      onSuccess: () => router.replace(safeNextPath(next)),
      onError: (error) => {
        if (isApiError(error, 'PHONE_TAKEN'))
          form.setError('phone', { message: errorMessage(error) });
        else if (isApiError(error, 'EMAIL_TAKEN'))
          form.setError('email', { message: errorMessage(error) });
        else
          applyApiFieldErrors(error, form.setError, [
            'name',
            'phone',
            'email',
            'password',
            'universityId',
            'organizationName',
            'organizationLocation',
            'occupationNote',
          ]);
      },
    });
  });

  return (
    <FormProvider {...form}>
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <Field id="name" label={t('name')} error={err('name')}>
          <Input
            {...fieldAria('name', err('name'))}
            {...form.register('name')}
            autoComplete="name"
            autoFocus
          />
        </Field>
        <Field id="phone" label={t('phone')} error={err('phone')} hint={t('phoneHint')}>
          <Input
            {...fieldAria('phone', err('phone'), true)}
            {...form.register('phone')}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder={t('identifierPlaceholder')}
          />
        </Field>
        <Field
          id="email"
          label={t('email')}
          optionalLabel={t('optional')}
          error={err('email')}
          hint={t('emailHint')}
        >
          <Input
            {...fieldAria('email', err('email'), true)}
            {...form.register('email')}
            type="email"
            autoComplete="email"
          />
        </Field>
        <Field
          id="password"
          label={t('newPassword')}
          error={err('password')}
          hint={t('passwordHint')}
        >
          <PasswordInput
            {...fieldAria('password', err('password'), true)}
            {...form.register('password')}
            autoComplete="new-password"
          />
        </Field>

        <fieldset aria-describedby="gender-hint">
          <legend className="text-small mb-1.5 font-medium">{t('gender')}</legend>
          <div className="grid grid-cols-2 gap-2">
            {(['MALE', 'FEMALE'] as const).map((g) => (
              <label
                key={g}
                className={cn(
                  'text-small flex h-12 cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-control)] border font-medium transition-colors',
                  'has-[:focus-visible]:outline-primary has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2',
                  gender === g
                    ? 'border-primary bg-primary text-on-primary shadow-card'
                    : 'border-border-strong hover:bg-subtle',
                )}
              >
                <input type="radio" value={g} {...form.register('gender')} className="sr-only" />
                {g === 'MALE' ? t('male') : t('female')}
              </label>
            ))}
          </div>
          {err('gender') ? (
            <p role="alert" className="text-small text-danger-fg mt-1.5">
              {err('gender')}
            </p>
          ) : (
            <p id="gender-hint" className="text-small text-muted mt-1.5">
              {t('genderHint')}
            </p>
          )}
        </fieldset>

        <OccupationFields universityGroups={universityGroups} />

        <div>
          <label className="text-small flex items-start gap-3">
            <Checkbox
              {...form.register('acceptTerms')}
              aria-invalid={err('acceptTerms') ? true : undefined}
              className="mt-1"
            />
            <span>
              {t.rich('acceptTerms', {
                terms: (chunks) => (
                  <Link
                    href="/terms"
                    target="_blank"
                    className="text-primary-text font-medium underline"
                  >
                    {chunks}
                  </Link>
                ),
                privacy: (chunks) => (
                  <Link
                    href="/privacy"
                    target="_blank"
                    className="text-primary-text font-medium underline"
                  >
                    {chunks}
                  </Link>
                ),
              })}
            </span>
          </label>
          {err('acceptTerms') && (
            <p role="alert" className="text-small text-danger-fg mt-1.5">
              {err('acceptTerms')}
            </p>
          )}
        </div>

        {register.isError &&
          !isApiError(register.error, 'PHONE_TAKEN') &&
          !isApiError(register.error, 'EMAIL_TAKEN') && (
            <Alert tone="error">{errorMessage(register.error)}</Alert>
          )}
        <Button type="submit" size="lg" className="w-full" loading={register.isPending}>
          {t('signupButton')}
        </Button>
      </form>
    </FormProvider>
  );
}
