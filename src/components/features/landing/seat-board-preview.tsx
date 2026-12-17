import { BadgeCheck, BedSingle, Snowflake, Wifi } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { seatTone } from '@/components/features/hostel/seat-tile';
import type { SeatStatus } from '@/lib/api/types';
import { cn } from '@/lib/utils/cn';

const ROOMS: { no: string; seater: number; rent: string; seats: SeatStatus[] }[] = [
  { no: '101', seater: 3, rent: 'Rs 15,000', seats: ['AVAILABLE', 'OCCUPIED', 'NEXT_MONTH'] },
  { no: '102', seater: 2, rent: 'Rs 18,000', seats: ['OCCUPIED', 'AVAILABLE'] },
  {
    no: '201',
    seater: 4,
    rent: 'Rs 12,000',
    seats: ['OCCUPIED', 'OCCUPIED', 'AVAILABLE', 'OCCUPIED'],
  },
];

/** Decorative example of the room-by-room view (clearly labelled as an example). */
export function SeatBoardPreview() {
  const t = useTranslations('home');
  return (
    <div aria-hidden className="relative motion-safe:animate-[float_7s_ease-in-out_infinite]">
      <div className="bg-accent/10 absolute -inset-12 rounded-full blur-3xl" />
      <div className="bg-surface text-fg shadow-overlay relative rounded-[var(--radius-card)] border border-white/10 p-5">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <p className="font-display flex items-center gap-1.5 text-[1.25rem] font-medium">
              {t('previewName')}
              <BadgeCheck className="text-accent size-4" />
            </p>
            <p className="text-muted text-xs">{t('previewArea')}</p>
          </div>
          <span className="bg-accent-soft text-accent-text rounded-full px-2.5 py-1 text-[0.6875rem] font-semibold">
            {t('previewExample')}
          </span>
        </div>
        <div className="space-y-2.5">
          {ROOMS.map((room) => (
            <div
              key={room.no}
              className="border-border bg-bg/60 rounded-[var(--radius-card)] border p-3"
            >
              <div className="mb-2.5 flex items-center justify-between text-xs">
                <span className="font-semibold">
                  {room.no} · {t('previewSeater', { count: room.seater })}
                </span>
                <span className="text-muted flex items-center gap-2">
                  <Snowflake className="size-3.5" />
                  <Wifi className="size-3.5" />
                  <span className="text-fg font-semibold">{room.rent}</span>
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {room.seats.map((s, i) => (
                  <span
                    key={i}
                    className={cn(
                      'grid h-10 place-items-center rounded-[var(--radius-control)] border',
                      seatTone[s],
                    )}
                  >
                    <BedSingle className="size-4" />
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="bg-surface text-fg shadow-raised absolute -start-10 -bottom-6 hidden items-center gap-2.5 rounded-[var(--radius-card)] px-3.5 py-2.5 ring-1 ring-black/5 xl:flex">
        <span className="bg-seat-available ring-seat-available-soft size-2.5 rounded-full ring-4" />
        <span className="text-xs font-semibold">{t('previewToast')}</span>
      </div>
    </div>
  );
}
