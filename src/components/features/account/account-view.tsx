'use client';

import { BedDouble, Building2, ClipboardList, KeyRound, UserRound } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useRequireStudent } from '@/hooks/use-require-student';
import { Link } from '@/i18n/navigation';
import { formatPhone } from '@/lib/utils/format';
import { dashboardUrl } from '@/lib/utils/links';

import { ChangePasswordCard } from './change-password-card';
import { DeleteAccountCard } from './delete-account-card';

export function AccountView() {
  const t = useTranslations('account');
  const tc = useTranslations('auth');
  const { me, isPending, isStudent } = useRequireStudent();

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
            <Row label={t('phone')} value={<span>{formatPhone(me.user.phone)}</span>} />
            <Row label={t('email')} value={me.user.email ? <span>{me.user.email}</span> : '—'} />
            {profile && (
              <>
                <Row
                  label={t('gender')}
                  value={profile.gender === 'MALE' ? tc('male') : tc('female')}
                />
                <Row label={t('occupation')} value={occupation} />
                {profile.occupation === 'OTHER' ? (
                  <Row label={t('occupationNote')} value={profile.occupationNote ?? '—'} />
                ) : (
                  <Row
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
          <p className="text-muted mt-4 text-xs">{t('profileEditSoon')}</p>
        </Card>

        <Card>
          <CardTitle className="flex items-center gap-2">
            <Building2 aria-hidden className="text-primary-text size-5" />
            {t('myHostel')}
          </CardTitle>
          <div className="bg-subtle flex items-start gap-3 rounded-[var(--radius-control)] p-4">
            <BedDouble aria-hidden className="text-muted mt-0.5 size-5 shrink-0" />
            <p className="text-small text-muted">{t('myHostelEmpty')}</p>
          </div>
          <Button asChild variant="soft" className="mt-4">
            <Link href="/hostels">{t('findHostel')}</Link>
          </Button>
        </Card>
      </div>

      <Card>
        <CardTitle className="flex items-center gap-2">
          <ClipboardList aria-hidden className="text-primary-text size-5" />
          {t('myRequests')}
          <Badge tone="accent" className="ms-1">
            {t('comingSoon')}
          </Badge>
        </CardTitle>
        <p className="text-small text-muted">{t('myRequestsEmpty')}</p>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <ChangePasswordCard icon={<KeyRound aria-hidden className="text-primary-text size-5" />} />
        <DeleteAccountCard />
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 py-3">
      <dt className="text-muted">{label}</dt>
      <dd className="min-w-0 text-end font-medium break-words">{value}</dd>
    </div>
  );
}
