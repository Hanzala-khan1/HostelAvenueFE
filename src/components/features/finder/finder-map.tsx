'use client';

import 'leaflet/dist/leaflet.css';

import { divIcon, latLngBounds } from 'leaflet';
import { MapPinOff } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useMemo } from 'react';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';

import { EmptyState } from '@/components/ui/empty-state';
import { publicEnv } from '@/config/env';
import { Link } from '@/i18n/navigation';
import type { FinderCard } from '@/lib/api/types';
import { formatRent, localName } from '@/lib/utils/format';

/** Pin colour = same seat colours as tiles and badges (FR-63). */
function pinClass(h: FinderCard): string {
  if (h.seats.available > 0) return 'bg-seat-available';
  if (h.seats.nextMonth > 0) return 'bg-seat-next';
  return 'bg-seat-occupied';
}

function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

/**
 * Map of the hostels loaded in the list (API_GAPS G3: no bbox endpoint yet, so no clustering
 * or "search this area" — those come with GET /public/hostels/map).
 */
export function FinderMap({ hostels }: { hostels: FinderCard[] }) {
  const t = useTranslations();
  const locale = useLocale();
  const located = useMemo(() => hostels.filter((h) => h.location), [hostels]);

  const bounds = useMemo(
    () =>
      located.length
        ? latLngBounds(located.map((h) => [h.location!.lat, h.location!.lng] as [number, number])).pad(0.2)
        : null,
    [located],
  );

  if (!bounds) {
    return <EmptyState icon={MapPinOff} title={t('finder.mapEmpty')} />;
  }

  return (
    <div className="overflow-hidden rounded-[var(--radius-card)] border border-border shadow-card">
      <MapContainer
        bounds={bounds}
        maxZoom={17}
        scrollWheelZoom={false}
        className="h-[70dvh] min-h-80 w-full"
        attributionControl
      >
        <TileLayer
          url={publicEnv.mapTileUrl}
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />
        {located.map((h) => {
          const label = h.rent ? formatRent(h.rent.min, locale) : h.name;
          const icon = divIcon({
            className: '',
            iconSize: undefined,
            html: `<span class="ltr-nums inline-flex -translate-x-1/2 -translate-y-full items-center gap-1.5 whitespace-nowrap rounded-full border-2 border-white px-2.5 py-1 text-xs font-semibold text-white shadow-[0_4px_12px_rgb(15_23_42/0.25)] ${pinClass(h)}">${escapeHtml(label)}</span>`,
          });
          return (
            <Marker
              key={h.id}
              position={[h.location!.lat, h.location!.lng]}
              icon={icon}
              title={h.name}
              alt={h.name}
              keyboard
            >
              <Popup>
                <div className="min-w-44 space-y-1 font-sans">
                  <p className="text-sm font-semibold text-slate-900">{h.name}</p>
                  <p className="text-xs text-slate-500">{localName(h.area, locale)}</p>
                  <p className="text-xs font-medium text-green-700">
                    {t('hostel.freeCount', { count: h.seats.available })}
                  </p>
                  <Link
                    href={{ pathname: `/h/${h.slug}`, query: { from: 'map' } }}
                    className="inline-block pt-1 text-xs font-semibold text-teal-700 underline"
                  >
                    {t('finder.viewHostel')}
                  </Link>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
