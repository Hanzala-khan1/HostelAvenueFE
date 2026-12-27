import { BedSingle, Camera } from 'lucide-react';
import { useTranslations } from 'next-intl';

import type { SeatStatus } from '@/lib/api/types';
import { cn } from '@/lib/utils/cn';
import { formatShortDate } from '@/lib/utils/format';

/** Seat colours — identical in tiles, map pins and badges (CLAUDE.md §5). */
export const seatTone: Record<SeatStatus | 'UNKNOWN', string> = {
  AVAILABLE: 'border-seat-available/40 bg-seat-available-soft text-seat-available-fg',
  NEXT_MONTH: 'border-seat-next/40 bg-seat-next-soft text-seat-next-fg',
  OCCUPIED: 'border-seat-occupied/25 bg-seat-occupied-soft/60 text-seat-occupied-fg',
  UNKNOWN: 'border-border bg-subtle text-muted',
};

export const seatDot: Record<SeatStatus | 'UNKNOWN', string> = {
  AVAILABLE: 'bg-seat-available',
  NEXT_MONTH: 'bg-seat-next',
  OCCUPIED: 'bg-seat-occupied',
  UNKNOWN: 'bg-seat-unknown',
};

/** One seat: colour + text (never colour alone), never who lives there (FR-61). */
export function SeatTile({
  label,
  status,
  availableFrom,
  photoCount = 0,
  onSelect,
  selected,
}: {
  label: string;
  status: SeatStatus;
  availableFrom: string | null;
  /** Shows a camera mark on seats that open a sheet with photos (FR-19). */
  photoCount?: number;
  onSelect?: () => void;
  selected?: boolean;
}) {
  const t = useTranslations('hostel');
  const text =
    status === 'AVAILABLE'
      ? t('seatAvailable')
      : status === 'NEXT_MONTH'
        ? availableFrom
          ? t('seatNextMonth', { date: formatShortDate(availableFrom) })
          : t('legendNext')
        : t('seatOccupied');

  const content = (
    <>
      <BedSingle aria-hidden className="size-4 opacity-80" />
      <span className="text-small text-fg font-semibold">{label}</span>
      <span className="text-[0.75rem] leading-tight font-medium">{text}</span>
    </>
  );
  const classes = cn(
    'flex min-h-[4.5rem] w-full flex-col items-center justify-center gap-0.5 rounded-[var(--radius-control)] border px-1.5 py-2 text-center',
    seatTone[status],
  );

  if (onSelect && status !== 'OCCUPIED') {
    return (
      <button
        type="button"
        onClick={onSelect}
        aria-pressed={selected}
        aria-label={
          photoCount > 0
            ? `${label} — ${text}, ${t('photos', { count: photoCount })}`
            : `${label} — ${text}`
        }
        className={cn(
          classes,
          'relative',
          'hover:shadow-card transition-[transform,box-shadow] duration-150 hover:-translate-y-0.5 active:translate-y-0',
          selected && 'ring-accent ring-offset-surface ring-2 ring-offset-2',
        )}
      >
        {content}
        {photoCount > 0 && <Camera aria-hidden className="absolute end-1.5 top-1.5 size-3.5" />}
      </button>
    );
  }
  return (
    <div className={classes} aria-label={`${label} — ${text}`} role="img">
      {content}
    </div>
  );
}

export function SeatLegend({ className }: { className?: string }) {
  const t = useTranslations('hostel');
  const items: [SeatStatus, string][] = [
    ['AVAILABLE', t('legendAvailable')],
    ['NEXT_MONTH', t('legendNext')],
    ['OCCUPIED', t('legendOccupied')],
  ];
  return (
    <ul className={cn('text-muted flex flex-wrap gap-x-4 gap-y-1 text-xs', className)}>
      {items.map(([status, label]) => (
        <li key={status} className="inline-flex items-center gap-1.5">
          <span aria-hidden className={cn('size-2.5 rounded-full', seatDot[status])} />
          {label}
        </li>
      ))}
    </ul>
  );
}
