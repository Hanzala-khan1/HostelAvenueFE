'use client';

import { BedDouble, Building2 } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardTitle } from '@/components/ui/card';
import { Link } from '@/i18n/navigation';
import type { CurrentStay } from '@/lib/api/types';
import { formatDate } from '@/lib/utils/format';

import { DetailRow } from './detail-row';

/** FR-100 step 4: the hostel the student lives in (a live stay linked by a seat request). */
export function MyHostelCard({ stay }: { stay: CurrentStay | null }) {
  const t = useTranslations('account');
  return (
    <Card>
      <CardTitle className="flex items-center gap-2">
        <Building2 aria-hidden className="text-primary-text size-5" />
        {t('myHostel')}
      </CardTitle>
      {stay ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
            <p className="min-w-0 font-semibold break-words">{stay.hostel.name}</p>
            <Badge tone={stay.status === 'ACTIVE' ? 'available' : 'next'}>
              {t(`stayStatus.${stay.status}`)}
            </Badge>
          </div>
          <dl className="divide-border text-small divide-y">
            <DetailRow label={t('room')} value={stay.roomNumber} />
            <DetailRow label={t('seat')} value={stay.seatLabel} />
            <DetailRow
              label={t('checkIn')}
              value={<span className="ltr-nums">{formatDate(stay.checkInDate)}</span>}
            />
          </dl>
          <Button asChild variant="soft" className="mt-4">
            <Link href={`/h/${stay.hostel.slug}`}>{t('viewHostel')}</Link>
          </Button>
        </>
      ) : (
        <>
          <div className="bg-subtle flex items-start gap-3 rounded-[var(--radius-control)] p-4">
            <BedDouble aria-hidden className="text-muted mt-0.5 size-5 shrink-0" />
            <p className="text-small text-muted">{t('myHostelEmpty')}</p>
          </div>
          <Button asChild variant="soft" className="mt-4">
            <Link href="/hostels">{t('findHostel')}</Link>
          </Button>
        </>
      )}
    </Card>
  );
}
