'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { FormProvider, useForm } from 'react-hook-form';

import { OccupationFields } from '@/components/features/auth/occupation-fields';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/components/ui/toast';
import { useErrorMessage } from '@/hooks/use-error-message';
import { applyApiFieldErrors } from '@/hooks/use-form-helpers';
import { useUniversityGroups, useUpdateStudentProfile } from '@/hooks/use-student-profile';
import type { StudentProfile } from '@/lib/api/types';
import {
  occupationInput,
  occupationSchema,
  UNLISTED_UNIVERSITY,
  type OccupationForm,
} from '@/lib/forms/auth-schemas';
import type { UniversityGroup } from '@/lib/utils/universities';

/** FR-100: occupation, university / company and its location. Gender only via support (A20). */
export function EditProfileDialog({
  open,
  onClose,
  profile,
}: {
  open: boolean;
  onClose: () => void;
  profile: StudentProfile;
}) {
  const t = useTranslations('account');
  return (
    <Dialog open={open} onClose={onClose} title={t('editProfile')} description={t('editText')}>
      {open && <EditProfileLoader profile={profile} onClose={onClose} />}
    </Dialog>
  );
}

function EditProfileLoader({ profile, onClose }: { profile: StudentProfile; onClose: () => void }) {
  const tc = useTranslations('common');
  const errorMessage = useErrorMessage();
  const universities = useUniversityGroups();

  // The form needs the list: without it, saving would silently unlink a listed university.
  if (universities.data) {
    return (
      <EditProfileForm profile={profile} universityGroups={universities.data} onClose={onClose} />
    );
  }
  if (universities.isError) {
    return (
      <div className="space-y-4 pb-5">
        <Alert tone="error">{errorMessage(universities.error)}</Alert>
        <Button
          variant="outline"
          loading={universities.isFetching}
          onClick={() => universities.refetch()}
        >
          {tc('retry')}
        </Button>
      </div>
    );
  }
  return (
    <div className="space-y-5 pb-5">
      <Skeleton className="h-20" />
      <Skeleton className="h-48" />
      <Skeleton className="h-12" />
    </div>
  );
}

function defaults(profile: StudentProfile, groups: UniversityGroup[]): OccupationForm {
  const listed = groups.some((g) => g.universities.some((u) => u.id === profile.universityId));
  return {
    occupation: profile.occupation,
    universityId:
      profile.occupation !== 'STUDENT'
        ? ''
        : listed && profile.universityId
          ? profile.universityId
          : UNLISTED_UNIVERSITY,
    organizationName: profile.organizationName ?? '',
    organizationLocation: profile.organizationLocation ?? '',
    occupationNote: profile.occupationNote ?? '',
  };
}

function EditProfileForm({
  profile,
  universityGroups,
  onClose,
}: {
  profile: StudentProfile;
  universityGroups: UniversityGroup[];
  onClose: () => void;
}) {
  const t = useTranslations('account');
  const tc = useTranslations('common');
  const toast = useToast();
  const errorMessage = useErrorMessage();
  const update = useUpdateStudentProfile();
  const form = useForm<OccupationForm>({
    resolver: zodResolver(occupationSchema),
    defaultValues: defaults(profile, universityGroups),
  });

  const submit = form.handleSubmit((v) =>
    update.mutate(occupationInput(v), {
      onSuccess: () => {
        toast(t('profileSaved'));
        onClose();
      },
      onError: (error) =>
        applyApiFieldErrors(error, form.setError, [
          'occupation',
          'universityId',
          'organizationName',
          'organizationLocation',
          'occupationNote',
        ]),
    }),
  );

  return (
    <FormProvider {...form}>
      <form onSubmit={submit} noValidate className="space-y-5 pb-5">
        <OccupationFields universityGroups={universityGroups} />
        {update.isError && <Alert tone="error">{errorMessage(update.error)}</Alert>}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="ghost" onClick={onClose}>
            {tc('cancel')}
          </Button>
          <Button type="submit" loading={update.isPending}>
            {t('saveProfile')}
          </Button>
        </div>
      </form>
    </FormProvider>
  );
}
