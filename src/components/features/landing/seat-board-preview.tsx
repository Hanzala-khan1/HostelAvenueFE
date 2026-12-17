import { BadgeCheck, BedSingle, Snowflake, Wifi } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { seatTone } from '@/components/features/hostel/seat-tile';
import type { SeatStatus } from '@/lib/api/types';
import { cn } from '@/lib/utils/cn';

const ROOMS: { no: string; seater: number; rent: string; seats: SeatStatus[] }[] = [
  { no: '101', seater: 3, rent: 'Rs 15,000', seats: ['AVAILABLE', 'OCCUPIED', 'NEXT_MONTH'] },
  { no: '102', seater: 2, rent: 'Rs 18,000', seats: ['OCCUPIED', 'AVAILABLE'] },
  { no: '201', seater: 4, rent: 'Rs 12,000', seats: ['OCCUPIED', 'OCCUPIED', 'AVAILABLE', 'OCCUPIED'] },
];

/** Decorative example of the room-by-room view (clearly labelled as an example). */
export function SeatBoardPreview() {
  const t = useTranslations('home');
  return (
    <div aria-hidden className="relative motion-safe:animate-[float_7s_ease-in-out_infinite]">
      <div className="bg-accent/10 absolute -inset-12 rounded-full blur-3xl" />
      <div className="relative rounded-[var(--radius-card)] border border-white/10 bg-surface p-5 text-fg shadow-overlay">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <p className="flex items-center gap-1.5 font-display text-[1.25rem] font-medium">
              {t('previewName')}
              <BadgeCheck className="size-4 text-accent" />
            </p>
            <p className="text-xs text-muted">{t('previewArea')}</p>
          </div>
          <span className="rounded-full bg-accent-soft px-2.5 py-1 text-[0.6875rem] font-semibold text-accent-text">
            {t('previewExample')}
          </span>
        </div>
        <div className="space-y-2.5">
          {ROOMS.map((room) => (
            <div key={room.no} className="rounded-[var(--radius-card)] border border-border bg-bg/60 p-3">
              <div className="mb-2.5 flex items-center justify-between text-xs">
                <span className="font-semibold">
                  {room.no} · {t('previewSeater', { count: room.seater })}
                </span>
                <span className="flex items-center gap-2 text-muted">
                  <Snowflake className="size-3.5" />
                  <Wifi className="size-3.5" />
                  <span className="font-semibold text-fg">{room.rent}</span>
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {room.seats.map((s, i) => (
                  <span
                    key={i}
                    className={cn('grid h-10 place-items-center rounded-[var(--radius-control)] border', seatTone[s])}
                  >
                    <BedSingle className="size-4" />
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="absolute -start-10 -bottom-6 hidden items-center gap-2.5 rounded-[var(--radius-card)] bg-surface px-3.5 py-2.5 text-fg shadow-raised ring-1 ring-black/5 xl:flex">
        <span className="size-2.5 rounded-full bg-seat-available ring-4 ring-seat-available-soft" />
        <span className="text-xs font-semibold">{t('previewToast')}</span>
      </div>
    </div>
  );
}
