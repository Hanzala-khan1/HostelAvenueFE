'use client';

import { Briefcase, GraduationCap, Shapes } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useFormContext } from 'react-hook-form';

import { Field, fieldAria } from '@/components/ui/field';
import { Input, Select } from '@/components/ui/input';
import { useFieldError } from '@/hooks/use-form-helpers';
import type { City, Landmark } from '@/lib/api/types';
import { UNLISTED_UNIVERSITY, type OccupationForm } from '@/lib/forms/auth-schemas';
import { cn } from '@/lib/utils/cn';
import { localName } from '@/lib/utils/format';

export interface UniversityGroup {
  city: City;
  universities: Landmark[];
}

/**
 * The occupation block of a student profile (FR-100), shared by signup and profile edit.
 * Must be rendered inside a `FormProvider` whose form contains the `OccupationForm` fields.
 */
export function OccupationFields({ universityGroups }: { universityGroups: UniversityGroup[] }) {
  const t = useTranslations('auth');
  const form = useFormContext<OccupationForm>();
  const { errors, defaultValues } = form.formState;
  const err = useFieldError(errors);
  const occupation = form.watch('occupation');
  const universityId = form.watch('universityId');

  // A university must not be carried over as the "company" (or the other way round). Going back
  // to the starting occupation brings its values back.
  // The three radios share one registration, so read the choice from the event.
  const changeOccupation = (e: React.ChangeEvent<HTMLInputElement>) => {
    const restore = e.target.value === defaultValues?.occupation;
    for (const field of [
      'universityId',
      'organizationName',
      'organizationLocation',
      'occupationNote',
    ] as const) {
      form.setValue(field, restore ? (defaultValues?.[field] ?? '') : '');
      form.clearErrors(field);
    }
  };

  const pickUniversity = (id: string) => {
    form.setValue('universityId', id);
    form.clearErrors('universityId');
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

  const occupations = [
    { value: 'STUDENT', label: t('occStudent'), Icon: GraduationCap },
    { value: 'JOB', label: t('occJob'), Icon: Briefcase },
    { value: 'OTHER', label: t('occOther'), Icon: Shapes },
  ] as const;

  return (
    <>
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
                {...form.register('occupation', { onChange: changeOccupation })}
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
          <Field id="universityId" label={t('university')} error={err('universityId')}>
            <Select
              {...fieldAria('universityId', err('universityId'))}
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
              <option value={UNLISTED_UNIVERSITY}>{t('universityNotListed')}</option>
            </Select>
          </Field>
        )}
        {occupation !== 'OTHER' &&
          (occupation === 'JOB' || universityId === UNLISTED_UNIVERSITY || !universityId) && (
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
    </>
  );
}
