import { BedSingle, Snowflake, Wifi } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { seatTone } from '@/components/features/hostel/seat-tile';
import type { SeatStatus } from '@/lib/api/types';
import { cn } from '@/lib/utils/cn';

const ROOMS: { no: string; seater: number; seats: SeatStatus[] }[] = [
  { no: '101', seater: 3, seats: ['AVAILABLE', 'OCCUPIED', 'NEXT_MONTH'] },
  { no: '102', seater: 2, seats: ['OCCUPIED', 'AVAILABLE'] },
  { no: '201', seater: 4, seats: ['OCCUPIED', 'OCCUPIED', 'AVAILABLE', 'OCCUPIED'] },
];

/** Decorative example of the room-by-room view (clearly labelled as an example). */
export function SeatBoardPreview() {
  const t = useTranslations('home');
  return (
    <div aria-hidden className="relative">
      <div className="absolute -inset-6 rounded-[28px] bg-white/10 blur-2xl" />
      <div className="relative rotate-[-1.5deg] rounded-[var(--radius-card)] border border-white/20 bg-surface p-4 text-fg shadow-overlay sm:p-5 rtl:rotate-[1.5deg]">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <p className="text-h4">{t('previewName')}</p>
            <p className="text-xs text-muted">{t('previewArea')}</p>
          </div>
          <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[0.6875rem] font-semibold text-on-accent dark:text-accent">
            {t('previewExample')}
          </span>
        </div>
        <div className="space-y-2.5">
          {ROOMS.map((room) => (
            <div key={room.no} className="rounded-[var(--radius-control)] border border-border p-2.5">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-semibold">
                  <span className="ltr-nums">{room.no}</span> · {t('previewSeater', { count: room.seater })}
                </span>
                <span className="flex items-center gap-1.5 text-muted">
                  <Snowflake className="size-3.5" />
                  <Wifi className="size-3.5" />
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {room.seats.map((s, i) => (
                  <span
                    key={i}
                    className={cn('grid h-9 place-items-center rounded-[8px] border', seatTone[s])}
                  >
                    <BedSingle className="size-4" />
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
