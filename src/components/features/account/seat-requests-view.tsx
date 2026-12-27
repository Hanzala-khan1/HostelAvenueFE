'use client';

import { ArrowLeft } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Alert } from '@/components/ui/alert';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useRequireStudent } from '@/hooks/use-require-student';
import { Link } from '@/i18n/navigation';
import { dashboardUrl } from '@/lib/utils/links';

import { SeatRequestsList } from './seat-requests-list';

export function SeatRequestsView() {
  const t = useTranslations('account');
  const { me, isPending, isStudent } = useRequireStudent();

  return (
    <div className="space-y-6">
      <header>
        <Link
          href="/account"
          className="text-small text-primary-text inline-flex items-center gap-1.5 font-medium hover:underline"
        >
          <ArrowLeft aria-hidden className="size-4 rtl:rotate-180" />
          {t('title')}
        </Link>
        <h1 className="text-h1 text-heading mt-3">{t('myRequests')}</h1>
      </header>
      {isPending || !me ? (
        <Skeleton className="h-48" />
      ) : isStudent ? (
        <Card>
          <SeatRequestsList />
        </Card>
      ) : (
        <Alert>
          {t('notStudent')}{' '}
          <a href={dashboardUrl()} className="font-medium underline">
            {t('openDashboard')}
          </a>
        </Alert>
      )}
    </div>
  );
}
