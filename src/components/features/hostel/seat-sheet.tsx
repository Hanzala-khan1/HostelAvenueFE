'use client';

import { CalendarClock, Info, LogIn } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';

import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { useMe } from '@/hooks/use-me';
import { Link } from '@/i18n/navigation';
import type { GenderType, PublicRoom, PublicSeat } from '@/lib/api/types';
import { formatRent, formatShortDate } from '@/lib/utils/format';

import { seatTone } from './seat-tile';

/**
 * Seat details + "Request this seat" (FR-101). The request endpoints are not in the API yet
 * (API_GAPS G1), so students see a "coming soon" note pointing to the owner contact.
 * The gender rule is enforced by the API; the web only hides the button (APPLICATION_FLOWS FR-101).
 */
export function SeatSheet({
  selection,
  slug,
  genderType,
  onClose,
}: {
  selection: { room: PublicRoom; seat: PublicSeat } | null;
  slug: string;
  genderType: GenderType;
  onClose: () => void;
}) {
  const t = useTranslations();
  const locale = useLocale();
  const { me, isPending, isStudent } = useMe();

  const seat = selection?.seat;
  const room = selection?.room;
  const genderOk =
    !me?.studentProfile ||
    (me.studentProfile.gender === 'MALE' ? genderType === 'BOYS' : genderType === 'GIRLS');

  return (
    <Dialog
      open={Boolean(selection)}
      onClose={onClose}
      title={
        seat && room
          ? t('hostel.seatTitle', { seat: seat.label, room: room.roomNumber })
          : ''
      }
      description={room ? t('common.seater', { count: room.seater }) : undefined}
    >
      {seat && room && (
        <div className="space-y-4 pb-2">
          <div className={`flex items-center justify-between rounded-[var(--radius-control)] border p-3 ${seatTone[seat.status]}`}>
            <span className="inline-flex items-center gap-2 font-medium">
              <CalendarClock aria-hidden className="size-4" />
              {seat.status === 'AVAILABLE'
                ? t('hostel.legendAvailable')
                : seat.availableFrom
                  ? t('hostel.seatNextMonth', { date: formatShortDate(seat.availableFrom, locale) })
                  : t('hostel.legendNext')}
            </span>
            <span className="text-end">
              <span className="ltr-nums block font-semibold text-fg">
                {formatRent(seat.monthlyRent, locale)}
              </span>
              <span className="text-xs text-muted">{t('common.perSeat')}</span>
            </span>
          </div>

          {isPending ? (
            <Skeleton className="h-11" />
          ) : !me ? (
            <Button asChild className="w-full">
              <Link href={{ pathname: '/login', query: { next: `/h/${slug}` } }}>
                <LogIn aria-hidden className="size-4" />
                {t('hostel.loginToRequest')}
              </Link>
            </Button>
          ) : !isStudent ? (
            <Alert>{t('hostel.studentsOnly')}</Alert>
          ) : !genderOk ? (
            <Alert>
              {t('hostel.genderMismatch', {
                type: genderType === 'BOYS' ? t('common.boys') : t('common.girls'),
              })}
            </Alert>
          ) : (
            <>
              <Button className="w-full" disabled aria-describedby="request-soon">
                {t('hostel.requestSeat')}
              </Button>
              <p id="request-soon" className="flex gap-2 text-small text-muted">
                <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
                {t('hostel.requestSoon')}
              </p>
              <Button asChild variant="outline" className="w-full" onClick={onClose}>
                <a href="#contact">{t('hostel.contactTitle')}</a>
              </Button>
            </>
          )}
        </div>
      )}
    </Dialog>
  );
}
