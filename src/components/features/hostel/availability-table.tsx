import { useLocale, useTranslations } from 'next-intl';

import type { PublicRoomType } from '@/lib/api/types';
import { cn } from '@/lib/utils/cn';
import { formatRentRange } from '@/lib/utils/format';

/** FR-61: availability by room type — the student's first question, answered at a glance. */
export function AvailabilityTable({ types }: { types: PublicRoomType[] }) {
  const t = useTranslations();
  const locale = useLocale();
  if (types.length === 0) return <p className="text-muted">{t('hostel.noRoomsYet')}</p>;

  return (
    <div className="overflow-hidden rounded-[var(--radius-card)] border border-border">
      <table className="w-full text-small">
        <caption className="sr-only">{t('hostel.availabilityTitle')}</caption>
        <thead className="bg-subtle text-start text-xs text-muted">
          <tr>
            <th scope="col" className="px-3 py-2.5 text-start font-medium sm:px-4">
              {t('hostel.roomType')}
            </th>
            <th scope="col" className="px-2 py-2.5 text-start font-medium">
              {t('hostel.availableNow')}
            </th>
            <th scope="col" className="px-2 py-2.5 text-start font-medium">
              {t('hostel.nextMonth')}
            </th>
            <th scope="col" className="px-3 py-2.5 text-end font-medium sm:px-4">
              {t('hostel.rent')}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {types.map((type) => (
            <tr key={type.seater} className="bg-surface">
              <th scope="row" className="px-3 py-3 text-start font-semibold sm:px-4">
                {t('common.seater', { count: type.seater })}
                {type.hasAc && (
                  <span className="ms-1.5 rounded bg-primary-soft px-1.5 py-0.5 text-[0.6875rem] font-medium text-primary-text">
                    {t('hostel.acRoom')}
                  </span>
                )}
              </th>
              <td className="px-2 py-3">
                {type.availableSeats > 0 ? (
                  <Count tone="available" value={type.availableSeats} />
                ) : (
                  <span className="text-xs font-medium text-seat-occupied-fg">{t('hostel.full')}</span>
                )}
              </td>
              <td className="px-2 py-3">
                {type.nextMonthSeats > 0 ? (
                  <Count tone="next" value={type.nextMonthSeats} />
                ) : (
                  <span className="text-muted">—</span>
                )}
              </td>
              <td className="ltr-nums px-3 py-3 text-end font-semibold whitespace-nowrap sm:px-4">
                {formatRentRange(type.minRent, type.maxRent, locale)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Count({ tone, value }: { tone: 'available' | 'next'; value: number }) {
  return (
    <span
      className={cn(
        'ltr-nums inline-flex min-w-7 items-center justify-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold',
        tone === 'available'
          ? 'bg-seat-available-soft text-seat-available-fg'
          : 'bg-seat-next-soft text-seat-next-fg',
      )}
    >
      <span
        aria-hidden
        className={cn('size-1.5 rounded-full', tone === 'available' ? 'bg-seat-available' : 'bg-seat-next')}
      />
      {value}
    </span>
  );
}
