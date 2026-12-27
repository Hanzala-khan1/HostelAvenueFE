'use client';

import { Bath, DoorOpen, Snowflake, StickyNote } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';

import { Chip } from '@/components/ui/chip';
import { EmptyState } from '@/components/ui/empty-state';
import type { GenderType, PublicRoom, PublicSeat } from '@/lib/api/types';
import { cn } from '@/lib/utils/cn';
import { formatRent } from '@/lib/utils/format';

import { SeatLegend, SeatTile } from './seat-tile';
import { SeatSheet } from './seat-sheet';

/**
 * FR-61: rooms grouped by floor, filter per room type + "only rooms with free seats".
 * Tapping a free / next-month seat opens the seat sheet ("Request this seat", FR-101).
 */
export function RoomsExplorer({
  rooms,
  slug,
  genderType,
}: {
  rooms: PublicRoom[];
  slug: string;
  genderType: GenderType;
}) {
  const t = useTranslations();
  const [seater, setSeater] = useState<number | null>(null);
  const [onlyFree, setOnlyFree] = useState(false);
  const [selected, setSelected] = useState<{ room: PublicRoom; seat: PublicSeat } | null>(null);

  const types = useMemo(
    () => [...new Set(rooms.map((r) => r.seater))].sort((a, b) => a - b),
    [rooms],
  );

  const floors = useMemo(() => {
    const visible = rooms.filter(
      (room) =>
        (seater === null || room.seater === seater) &&
        (!onlyFree || room.seats.some((s) => s.status !== 'OCCUPIED')),
    );
    const groups = new Map<string, PublicRoom[]>();
    for (const room of visible) {
      groups.set(room.floor, [...(groups.get(room.floor) ?? []), room]);
    }
    return [...groups.entries()];
  }, [rooms, seater, onlyFree]);

  return (
    <div>
      <div
        className="mb-4 flex flex-wrap items-center gap-2"
        role="group"
        aria-label={t('hostel.filterRooms')}
      >
        <Chip selected={seater === null} onClick={() => setSeater(null)}>
          {t('hostel.allTypes')}
        </Chip>
        {types.map((n) => (
          <Chip key={n} selected={seater === n} onClick={() => setSeater(seater === n ? null : n)}>
            {t('common.seater', { count: n })}
          </Chip>
        ))}
        <span aria-hidden className="bg-border mx-1 hidden h-6 w-px sm:block" />
        <Chip selected={onlyFree} onClick={() => setOnlyFree((v) => !v)}>
          {t('hostel.onlyFree')}
        </Chip>
      </div>
      <SeatLegend className="mb-5" />

      {floors.length === 0 ? (
        <EmptyState icon={DoorOpen} title={t('hostel.noRooms')} className="py-8" />
      ) : (
        <div className="space-y-8">
          {floors.map(([floor, floorRooms]) => (
            <section key={floor} aria-labelledby={`floor-${floor}`}>
              <h3 id={`floor-${floor}`} className="text-h4 mb-3 flex items-center gap-3">
                {t('hostel.floor', { floor })}
                <span aria-hidden className="bg-border h-px flex-1" />
              </h3>
              <ul className="grid gap-3 sm:grid-cols-2">
                {floorRooms.map((room) => {
                  const free = room.seats.filter((s) => s.status === 'AVAILABLE').length;
                  const rents = room.seats.map((s) => s.monthlyRent);
                  const minRent = Math.min(...rents);
                  return (
                    <li
                      key={room.id}
                      className="border-border bg-surface shadow-card rounded-[var(--radius-card)] border p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-h4">
                            {t('hostel.room', { number: room.roomNumber })}
                            <span className="text-small text-muted ms-2 font-normal">
                              {t('common.seater', { count: room.seater })}
                            </span>
                          </p>
                          <p className="text-muted mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                            {room.hasAc && (
                              <span className="inline-flex items-center gap-1">
                                <Snowflake aria-hidden className="size-3.5" />
                                {t('hostel.acRoom')}
                              </span>
                            )}
                            {room.hasAttachedBath && (
                              <span className="inline-flex items-center gap-1">
                                <Bath aria-hidden className="size-3.5" />
                                {t('hostel.attachedBath')}
                              </span>
                            )}
                            <span
                              className={cn(
                                'font-medium',
                                free > 0 ? 'text-seat-available-fg' : 'text-muted',
                              )}
                            >
                              {t('hostel.freeOf', { free, total: room.seats.length })}
                            </span>
                          </p>
                        </div>
                        {rents.length > 0 && (
                          <p className="shrink-0 text-end">
                            <span className="block font-semibold">{formatRent(minRent)}</span>
                            <span className="text-muted text-xs">{t('common.perSeat')}</span>
                          </p>
                        )}
                      </div>
                      {room.notes && (
                        <p className="bg-accent-soft/70 text-fg mt-3 flex gap-2 rounded-[var(--radius-control)] px-3 py-2 text-xs">
                          <StickyNote
                            aria-hidden
                            className="text-accent-text mt-0.5 size-3.5 shrink-0"
                          />
                          {room.notes}
                        </p>
                      )}
                      <ul className="mt-3 grid grid-cols-3 gap-2 min-[400px]:grid-cols-4">
                        {room.seats.map((seat) => (
                          <li key={seat.id}>
                            <SeatTile
                              label={seat.label}
                              status={seat.status}
                              availableFrom={seat.availableFrom}
                              photoCount={seat.photos.length}
                              selected={selected?.seat.id === seat.id}
                              onSelect={() => setSelected({ room, seat })}
                            />
                          </li>
                        ))}
                      </ul>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}

      <SeatSheet
        selection={selected}
        slug={slug}
        genderType={genderType}
        onClose={() => setSelected(null)}
      />
    </div>
  );
}
