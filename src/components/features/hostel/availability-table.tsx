import { useTranslations } from 'next-intl';

import type { PublicRoomType } from '@/lib/api/types';
import { cn } from '@/lib/utils/cn';
import { formatRentRange } from '@/lib/utils/format';

/** FR-61: availability by room type — the student's first question, answered at a glance. */
export function AvailabilityTable({ types }: { types: PublicRoomType[] }) {
  const t = useTranslations();
  if (types.length === 0) return <p className="text-muted">{t('hostel.noRoomsYet')}</p>;

  return (
    <div className="border-border overflow-hidden rounded-[var(--radius-card)] border">
      <table className="text-small w-full">
        <caption className="sr-only">{t('hostel.availabilityTitle')}</caption>
        <thead className="bg-subtle text-muted text-start text-xs">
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
        <tbody className="divide-border divide-y">
          {types.map((type) => (
            <tr key={type.seater} className="bg-surface">
              <th scope="row" className="px-3 py-3 text-start font-semibold sm:px-4">
                <span className="whitespace-nowrap">
                  {t('common.seater', { count: type.seater })}
                </span>
                {type.hasAc && (
                  <span className="bg-accent-soft text-accent-text mt-1 block w-fit rounded px-1.5 py-0.5 text-[0.6875rem] font-medium sm:ms-1.5 sm:mt-0 sm:inline">
                    {t('hostel.acRoom')}
                  </span>
                )}
              </th>
              <td className="px-2 py-3">
                {type.availableSeats > 0 ? (
                  <Count tone="available" value={type.availableSeats} />
                ) : (
                  <span className="text-seat-occupied-fg text-xs font-medium">
                    {t('hostel.full')}
                  </span>
                )}
              </td>
              <td className="px-2 py-3">
                {type.nextMonthSeats > 0 ? (
                  <Count tone="next" value={type.nextMonthSeats} />
                ) : (
                  <span className="text-muted">—</span>
                )}
              </td>
              <td className="ltr-nums px-3 py-3 text-end font-semibold sm:px-4 sm:whitespace-nowrap">
                {formatRentRange(type.minRent, type.maxRent)}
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
        'inline-flex min-w-7 items-center justify-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold',
        tone === 'available'
          ? 'bg-seat-available-soft text-seat-available-fg'
          : 'bg-seat-next-soft text-seat-next-fg',
      )}
    >
      <span
        aria-hidden
        className={cn(
          'size-1.5 rounded-full',
          tone === 'available' ? 'bg-seat-available' : 'bg-seat-next',
        )}
      />
      {value}
    </span>
  );
}
