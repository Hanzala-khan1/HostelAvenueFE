import { useTranslations } from 'next-intl';

import type { PublicRoomType } from '@/lib/api/types';
import { cn } from '@/lib/utils/cn';
import { formatRentRange } from '@/lib/utils/format';

/** FR-59: compact "2-seater · 1 free · Rs 18,000" rows for hostel cards. */
export function RoomTypeChips({ types, max = 3 }: { types: PublicRoomType[]; max?: number }) {
  const t = useTranslations();
  const shown = types.slice(0, max);
  return (
    <ul className="space-y-1.5">
      {shown.map((type) => {
        const free = type.availableSeats;
        const next = type.nextMonthSeats;
        return (
          <li key={type.seater} className="text-small flex items-center justify-between gap-3">
            <span className="flex min-w-0 items-center gap-2">
              <span
                aria-hidden
                className={cn(
                  'size-2 shrink-0 rounded-full',
                  free > 0 ? 'bg-seat-available' : next > 0 ? 'bg-seat-next' : 'bg-seat-occupied',
                )}
              />
              <span className="text-fg font-medium">
                {t('common.seater', { count: type.seater })}
              </span>
              <span
                className={cn(
                  'truncate',
                  free > 0
                    ? 'text-seat-available-fg'
                    : next > 0
                      ? 'text-seat-next-fg'
                      : 'text-muted',
                )}
              >
                {free > 0
                  ? t('hostel.freeCount', { count: free })
                  : next > 0
                    ? t('hostel.nextCount', { count: next })
                    : t('hostel.full')}
              </span>
            </span>
            <span className="text-fg shrink-0 font-medium">
              {formatRentRange(type.minRent, type.maxRent)}
            </span>
          </li>
        );
      })}
      {types.length > max && (
        <li className="text-muted text-xs">
          {t('hostel.moreTypes', { count: types.length - max })}
        </li>
      )}
    </ul>
  );
}
