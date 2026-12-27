'use client';

import { ClipboardList, KeyRound, UserRound } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useRequireStudent } from '@/hooks/use-require-student';
import { formatPhone } from '@/lib/utils/format';
import { dashboardUrl, supportWhatsappUrl } from '@/lib/utils/links';

import { ChangePasswordCard } from './change-password-card';
import { DeleteAccountCard } from './delete-account-card';
import { DetailRow } from './detail-row';
import { EditProfileDialog } from './edit-profile-dialog';
import { MyHostelCard } from './my-hostel-card';
import { SeatRequestsList } from './seat-requests-list';

export function AccountView() {
  const t = useTranslations('account');
  const tc = useTranslations('auth');
  const { me, isPending, isStudent } = useRequireStudent();
  const [editing, setEditing] = useState(false);

  if (isPending || !me) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-56" />
        <Skeleton className="h-48" />
        <Skeleton className="h-32" />
      </div>
    );
  }

  if (!isStudent) {
    return (
      <Alert>
        {t('notStudent')}{' '}
        <a href={dashboardUrl()} className="font-medium underline">
          {t('openDashboard')}
        </a>
      </Alert>
    );
  }

  const profile = me.studentProfile;
  const support = supportWhatsappUrl(t('supportMessage'));
  const occupation = profile
    ? { STUDENT: tc('occStudent'), JOB: tc('occJob'), OTHER: tc('occOther') }[profile.occupation]
    : null;

  return (
    <div className="space-y-6">
      <header className="border-border flex items-center gap-5 border-b pb-8">
        <span className="bg-night font-display text-accent ring-accent/30 grid size-16 shrink-0 place-items-center rounded-full text-[1.75rem] ring-1 ring-offset-4 ring-offset-[var(--bg)]">
          {me.user.name.slice(0, 1).toUpperCase()}
        </span>
        <div className="min-w-0">
          <p className="text-eyebrow text-accent-text flex items-center gap-3">
            <span aria-hidden className="gold-rule" />
            {t('title')}
          </p>
          <h1 className="text-h1 text-heading mt-2 truncate">{me.user.name}</h1>
          <p className="text-small text-muted">{t('subtitle')}</p>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardTitle className="flex items-center gap-2">
            <UserRound aria-hidden className="text-primary-text size-5" />
            {t('profile')}
          </CardTitle>
          <dl className="divide-border text-small divide-y">
            <DetailRow label={t('phone')} value={<span>{formatPhone(me.user.phone)}</span>} />
            <DetailRow
              label={t('email')}
              value={me.user.email ? <span>{me.user.email}</span> : '—'}
            />
            {profile && (
              <>
                <DetailRow
                  label={t('gender')}
                  value={profile.gender === 'MALE' ? tc('male') : tc('female')}
                />
                <DetailRow label={t('occupation')} value={occupation} />
                {profile.occupation === 'OTHER' ? (
                  <DetailRow label={t('occupationNote')} value={profile.occupationNote ?? '—'} />
                ) : (
                  <DetailRow
                    label={t('organization')}
                    value={
                      <>
                        {profile.organizationName ?? '—'}
                        {profile.organizationLocation && (
                          <span className="text-muted block text-xs">
                            {profile.organizationLocation}
                          </span>
                        )}
                      </>
                    }
                  />
                )}
              </>
            )}
          </dl>
          {profile && (
            <>
              <Button variant="soft" className="mt-4" onClick={() => setEditing(true)}>
                {t('editProfile')}
              </Button>
              <EditProfileDialog
                open={editing}
                onClose={() => setEditing(false)}
                profile={profile}
              />
            </>
          )}
          <p className="text-muted mt-4 text-xs">
            {t('fixedDetails')}{' '}
            {support && (
              <a
                href={support}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary-text font-medium underline"
              >
                {tc('supportWhatsapp')}
              </a>
            )}
          </p>
        </Card>

        <MyHostelCard stay={me.currentStay} />
      </div>

      <Card>
        <CardTitle className="flex items-center gap-2">
          <ClipboardList aria-hidden className="text-primary-text size-5" />
          {t('myRequests')}
        </CardTitle>
        <SeatRequestsList preview={3} />
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <ChangePasswordCard icon={<KeyRound aria-hidden className="text-primary-text size-5" />} />
        <DeleteAccountCard />
      </div>
    </div>
  );
}
