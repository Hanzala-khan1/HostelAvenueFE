'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Briefcase, GraduationCap, Shapes } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';

import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field, fieldAria } from '@/components/ui/field';
import { Checkbox, Input, Select } from '@/components/ui/input';
import { publicEnv } from '@/config/env';
import { useRegisterStudent } from '@/hooks/use-auth';
import { useErrorMessage } from '@/hooks/use-error-message';
import { applyApiFieldErrors, useFieldError } from '@/hooks/use-form-helpers';
import { Link, useRouter } from '@/i18n/navigation';
import { isApiError } from '@/lib/api/errors';
import type { City, Landmark, RegisterStudentInput } from '@/lib/api/types';
import { signupSchema, type SignupForm } from '@/lib/forms/auth-schemas';
import { cn } from '@/lib/utils/cn';
import { localName } from '@/lib/utils/format';
import { safeNextPath } from '@/lib/utils/safe-next';

import { PasswordInput } from './password-input';

const OTHER_UNI = 'other';

export interface UniversityGroup {
  city: City;
  universities: Landmark[];
}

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
  const occupation = form.watch('occupation');
  const gender = form.watch('gender');
  const universityId = form.watch('universityId');

  const pickUniversity = (id: string) => {
    form.setValue('universityId', id);
    for (const group of universityGroups) {
      const uni = group.universities.find((u) => u.id === id);
      if (uni) {
        form.setValue('organizationName', localName(uni), { shouldValidate: true });
        form.setValue('organizationLocation', localName(group.city), { shouldValidate: true });
        return;
      }
    }
    form.setValue('organizationName', '');
  };

  const onSubmit = form.handleSubmit((v) => {
    const listed = v.occupation === 'STUDENT' && v.universityId && v.universityId !== OTHER_UNI;
    const input: RegisterStudentInput = {
      name: v.name,
      phone: v.phone,
      email: v.email || undefined,
      password: v.password,
      gender: v.gender,
      occupation: v.occupation,
      acceptTerms: true,
      termsVersion: publicEnv.termsVersion,
      ...(v.occupation === 'OTHER'
        ? { occupationNote: v.occupationNote }
        : {
            organizationName: v.organizationName,
            organizationLocation: v.organizationLocation,
            universityId: listed ? v.universityId : undefined,
          }),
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
            'organizationName',
            'organizationLocation',
            'occupationNote',
          ]);
      },
    });
  });

  const occupations = [
    { value: 'STUDENT', label: t('occStudent'), Icon: GraduationCap },
    { value: 'JOB', label: t('occJob'), Icon: Briefcase },
    { value: 'OTHER', label: t('occOther'), Icon: Shapes },
  ] as const;

  return (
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

      <fieldset>
        <legend className="text-small mb-1.5 font-medium">{t('occupation')}</legend>
        <div className="grid grid-cols-3 gap-2">
          {occupations.map(({ value, label, Icon }) => (
            <label
              key={value}
              className={cn(
                'text-small flex cursor-pointer flex-col items-center gap-1 rounded-[var(--radius-control)] border px-2 py-2.5 font-medium transition-colors',
                'has-[:focus-visible]:outline-primary has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2',
                occupation === value
                  ? 'border-primary bg-primary text-on-primary shadow-card'
                  : 'border-border-strong hover:bg-subtle',
              )}
            >
              <input
                type="radio"
                value={value}
                {...form.register('occupation')}
                className="sr-only"
              />
              <Icon aria-hidden className="size-5" />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="bg-subtle space-y-4 rounded-[var(--radius-card)] p-4">
        {occupation === 'STUDENT' && (
          <Field id="universityId" label={t('university')}>
            <Select
              id="universityId"
              value={universityId}
              onChange={(e) => pickUniversity(e.target.value)}
            >
              <option value="">{t('pickUniversity')}</option>
              {universityGroups.map((group) => (
                <optgroup key={group.city.id} label={localName(group.city)}>
                  {group.universities.map((u) => (
                    <option key={u.id} value={u.id}>
                      {localName(u)}
                    </option>
                  ))}
                </optgroup>
              ))}
              <option value={OTHER_UNI}>{t('universityNotListed')}</option>
            </Select>
          </Field>
        )}
        {occupation !== 'OTHER' &&
          (occupation === 'JOB' || universityId === OTHER_UNI || !universityId) && (
            <Field
              id="organizationName"
              label={occupation === 'JOB' ? t('company') : t('universityName')}
              error={err('organizationName')}
            >
              <Input
                {...fieldAria('organizationName', err('organizationName'))}
                {...form.register('organizationName')}
                autoComplete="organization"
              />
            </Field>
          )}
        {occupation !== 'OTHER' && (
          <Field
            id="organizationLocation"
            label={t('orgLocation')}
            error={err('organizationLocation')}
            hint={t('orgLocationHint')}
          >
            <Input
              {...fieldAria('organizationLocation', err('organizationLocation'), true)}
              {...form.register('organizationLocation')}
            />
          </Field>
        )}
        {occupation === 'OTHER' && (
          <Field id="occupationNote" label={t('occupationNote')} error={err('occupationNote')}>
            <Input
              {...fieldAria('occupationNote', err('occupationNote'))}
              {...form.register('occupationNote')}
            />
          </Field>
        )}
      </div>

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
  );
}
