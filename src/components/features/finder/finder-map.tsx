'use client';

import 'leaflet/dist/leaflet.css';

import { CRS, divIcon, latLng, latLngBounds, type LatLngBounds, type Map } from 'leaflet';
import { useTranslations } from 'next-intl';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Circle,
  CircleMarker,
  MapContainer,
  Marker,
  Polygon,
  Popup,
  TileLayer,
  useMap,
  useMapEvents,
} from 'react-leaflet';

import { Alert } from '@/components/ui/alert';
import { publicEnv } from '@/config/env';
import { useErrorMessage } from '@/hooks/use-error-message';
import { useMapPins } from '@/hooks/use-map-pins';
import { Link } from '@/i18n/navigation';
import type { FinderCard, FinderQuery, MapPin } from '@/lib/api/types';
import {
  areaParams,
  parseArea,
  POLYGON_CORNERS,
  RADIUS_KM,
  type Point,
  type SearchArea,
} from '@/lib/finder/area';
import { clusterPins } from '@/lib/finder/cluster';
import { cn } from '@/lib/utils/cn';
import { formatRent } from '@/lib/utils/format';

import { AreaTools } from './area-tools';

const MAX_ZOOM = 17;
const START_ZOOM = 12;
/** Wait after the last map move before asking for pins. */
const MOVE_DEBOUNCE_MS = 300;
/** Pins closer than this (px) share one marker: about the size of a price label. */
const PIN_GAP = { x: 88, y: 34 };

/** Same seat colours as tiles and badges (FR-63), each with its own symbol (colour-blind users). */
const PIN_STYLE = {
  GREEN: { className: 'bg-seat-available', symbol: '●', label: 'availableNow' },
  YELLOW: { className: 'bg-seat-next', symbol: '◐', label: 'nextMonth' },
  GREY: { className: 'bg-seat-occupied', symbol: '○', label: 'full' },
} as const satisfies Record<MapPin['pinColor'], unknown>;

// react-leaflet only applies `className` as a direct prop, not inside `pathOptions`.
const SHAPE_CLASS = 'stroke-night fill-night';
const SHAPE = { weight: 2, fillOpacity: 0.12 };

function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

/** `minLng,minLat,maxLng,maxLat`, rounded outwards and kept inside the world. */
function toBbox(b: LatLngBounds): string {
  const down = (n: number, min: number) => Math.max(min, Math.floor(n * 1e4) / 1e4);
  const up = (n: number, max: number) => Math.min(max, Math.ceil(n * 1e4) / 1e4);
  return [
    down(b.getWest(), -180),
    down(b.getSouth(), -90),
    up(b.getEast(), 180),
    up(b.getNorth(), 90),
  ].join(',');
}

function areaBounds(area: SearchArea): LatLngBounds {
  return area.type === 'radius'
    ? latLng(area.center).toBounds(area.km * 2000)
    : latLngBounds(area.points);
}

/** What the map should show first: the searched area, else the found hostels, else the city. */
function startBounds(area: SearchArea | null, hostels: FinderCard[], cityCenter: Point | null) {
  if (area) return areaBounds(area).pad(0.1);
  const points = hostels.flatMap((h) =>
    h.location ? [[h.location.lat, h.location.lng] as Point] : [],
  );
  if (points.length) return latLngBounds(points).pad(0.2);
  return cityCenter && latLng(cityCenter).toBounds(10_000);
}

/** Reports the visible box and zoom, and taps. */
function MapWatcher({
  onView,
  onTap,
}: {
  onView: (view: { bbox?: string; zoom: number }) => void;
  onTap: (point: Point) => void;
}) {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const map = useMapEvents({
    click: (e) => onTap([e.latlng.lat, e.latlng.lng]),
    zoomend: () => onView({ zoom: map.getZoom() }),
    moveend: () => {
      clearTimeout(timer.current);
      timer.current = setTimeout(
        () => onView({ bbox: toBbox(map.getBounds()), zoom: map.getZoom() }),
        MOVE_DEBOUNCE_MS,
      );
    },
  });
  useEffect(() => {
    onView({ bbox: toBbox(map.getBounds()), zoom: map.getZoom() });
    return () => clearTimeout(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- first view only; moves use the events
  }, [map]);
  return null;
}

function PinDetails({ pin }: { pin: MapPin }) {
  const t = useTranslations('finder');
  const style = PIN_STYLE[pin.pinColor];
  return (
    <div className="space-y-1">
      <div className="text-fg text-sm font-semibold">{pin.name}</div>
      <div className="text-muted flex flex-wrap items-center gap-x-2 text-xs">
        <span className="text-fg inline-flex items-center gap-1.5 font-medium">
          <span aria-hidden className={cn('size-2 rounded-full', style.className)} />
          {t(style.label)}
        </span>
        {pin.rentMin !== null && (
          <span>{t.rich('fromRent', { rent: () => <Rent amount={pin.rentMin!} /> })}</span>
        )}
      </div>
      {/* `!`: leaflet.css is not in a layer, so its link colour would win. */}
      <Link
        href={{ pathname: `/h/${pin.slug}`, query: { from: 'map' } }}
        className="text-primary-text! inline-block py-1 text-xs font-semibold underline"
      >
        {t('viewHostel')}
      </Link>
    </div>
  );
}

const Rent = ({ amount }: { amount: number }) => (
  <span className="ltr-nums">{formatRent(amount)}</span>
);

function Pins({ pins, zoom }: { pins: MapPin[]; zoom: number }) {
  const t = useTranslations('finder');
  const map = useMap();
  const clusters = useMemo(
    () => clusterPins(pins, (p) => CRS.EPSG3857.latLngToPoint(latLng(p.lat, p.lng), zoom), PIN_GAP),
    [pins, zoom],
  );

  return clusters.map(({ key, items }) => {
    const [pin] = items;
    if (!pin) return null;

    if (items.length > 1) {
      const bounds = latLngBounds(items.map((p) => [p.lat, p.lng] as Point));
      const label = t('clusterLabel', { count: items.length });
      const canZoom = zoom < MAX_ZOOM;
      const zoomIn = () =>
        map.setView(
          bounds.getCenter(),
          Math.min(MAX_ZOOM, Math.max(zoom + 1, map.getBoundsZoom(bounds.pad(0.3)))),
          { animate: !window.matchMedia('(prefers-reduced-motion: reduce)').matches },
        );
      return (
        <Marker
          // The number of pins and the click action are fixed when Leaflet creates the marker.
          key={`${key}-${items.length}-${canZoom}`}
          position={bounds.getCenter()}
          title={label}
          icon={divIcon({
            className: '-translate-x-1/2 -translate-y-1/2 rounded-full',
            iconSize: undefined,
            popupAnchor: [0, -22],
            html: `<span class="bg-night text-night-fg grid size-11 place-items-center rounded-full border-2 border-white text-sm font-semibold shadow-raised"><span aria-hidden="true">${items.length}</span><span class="sr-only">${escapeHtml(label)}</span></span>`,
          })}
          eventHandlers={
            canZoom
              ? {
                  click: zoomIn,
                  // Leaflet only opens popups with Enter, so the zoom needs its own key.
                  keydown: ({ originalEvent }) => {
                    if (originalEvent.key !== 'Enter') return;
                    zoomIn();
                    // This marker is about to be replaced: keep the focus on the map.
                    map.getContainer().focus({ preventScroll: true });
                  },
                }
              : undefined
          }
        >
          {!canZoom && (
            <Popup>
              <div className="max-h-60 min-w-44 space-y-3 overflow-y-auto">
                {items.map((p) => (
                  <PinDetails key={p.id} pin={p} />
                ))}
              </div>
            </Popup>
          )}
        </Marker>
      );
    }

    const style = PIN_STYLE[pin.pinColor];
    const text = pin.rentMin === null ? pin.name : formatRent(pin.rentMin);
    return (
      <Marker
        key={key}
        position={[pin.lat, pin.lng]}
        title={pin.name}
        icon={divIcon({
          // `translate` is separate from Leaflet's own `transform`, so the focus ring fits the pin.
          className: '-translate-x-1/2 -translate-y-full rounded-full',
          iconSize: undefined,
          popupAnchor: [0, -30],
          html: `<span class="flex items-center gap-1.5 whitespace-nowrap rounded-full border-2 border-white px-2.5 py-1 text-xs font-semibold text-white shadow-raised ${style.className}"><span aria-hidden="true" class="text-base leading-none">${style.symbol}</span>${escapeHtml(text)}<span class="sr-only">, ${escapeHtml(`${pin.name}, ${t(style.label)}`)}</span></span>`,
        })}
      >
        <Popup>
          <div className="min-w-44">
            <PinDetails pin={pin} />
          </div>
        </Popup>
      </Marker>
    );
  });
}

function AreaShape({ area, corners }: { area: SearchArea; corners?: boolean }) {
  const points = area.type === 'radius' ? [area.center] : area.points;
  return (
    <>
      {area.type === 'radius' ? (
        <Circle
          center={area.center}
          radius={area.km * 1000}
          className={SHAPE_CLASS}
          pathOptions={SHAPE}
          interactive={false}
        />
      ) : (
        <Polygon
          positions={area.points}
          className={SHAPE_CLASS}
          pathOptions={SHAPE}
          interactive={false}
        />
      )}
      {(corners || area.type === 'radius') &&
        points.map((p, i) => (
          <CircleMarker
            key={i}
            center={p}
            radius={5}
            className="fill-night stroke-white"
            pathOptions={{ weight: 2, fillOpacity: 1 }}
            interactive={false}
          />
        ))}
    </>
  );
}

/**
 * Map of every matching hostel in view (FR-63) with radius / draw-area search (FR-64).
 * Pins come from `GET /public/hostels/map` and are asked for again when the map moves.
 */
export function FinderMap({
  hostels,
  query,
  cityCenter,
  pending,
  onAreaChange,
}: {
  /** First results of the list: they decide where the map starts. */
  hostels: FinderCard[];
  query: FinderQuery;
  cityCenter: Point | null;
  /** The new area is being searched. */
  pending: boolean;
  onAreaChange: (area: SearchArea) => void;
}) {
  const t = useTranslations('finder');
  const errorMessage = useErrorMessage();
  const [map, setMap] = useState<Map | null>(null);
  const [view, setView] = useState<{ bbox: string | null; zoom: number }>({
    bbox: null,
    zoom: START_ZOOM,
  });
  const [draft, setDraft] = useState<SearchArea | null>(null);

  const { near, radiusKm, polygon, ...filters } = query;
  const area = useMemo(() => parseArea({ near, radiusKm, polygon }), [near, radiusKm, polygon]);
  // While a new area is drawn, show the hostels around it too.
  const pins = useMapPins(draft ? filters : query, view.bbox);

  // The drawn draft is replaced by the searched area once the URL has it.
  const areaKey = JSON.stringify(area);
  useEffect(() => setDraft(null), [areaKey]);

  // Another city, area or landmark: move there. Other filters keep the student's view.
  const placeKey = [query.city, query.area, query.university, query.metro].join('|');
  const shownPlace = useRef(placeKey);
  useEffect(() => {
    if (!map || shownPlace.current === placeKey) return;
    shownPlace.current = placeKey;
    const bounds = startBounds(area, hostels, cityCenter);
    if (bounds) map.fitBounds(bounds, { maxZoom: MAX_ZOOM - 2 });
  }, [map, placeKey, area, hostels, cityCenter]);

  const start = (type: SearchArea['type']) => {
    if (area?.type === type) return setDraft(area);
    if (type === 'polygon') return setDraft({ type, points: [] });
    const center = map?.getCenter();
    if (center) setDraft({ type, center: [center.lat, center.lng], km: RADIUS_KM.initial });
  };
  const addPoint = (point: Point) =>
    setDraft((d) => {
      if (!d) return d;
      if (d.type === 'radius') return { ...d, center: point };
      return d.points.length < POLYGON_CORNERS.max ? { ...d, points: [...d.points, point] } : d;
    });
  const apply = () => {
    if (!draft) return;
    const next = areaParams(draft);
    const same =
      area &&
      new URLSearchParams(next).toString() === new URLSearchParams(areaParams(area)).toString();
    if (same) setDraft(null);
    else onAreaChange(draft);
  };

  const [initialBounds] = useState(() => startBounds(area, hostels, cityCenter));
  const shown = pins.data?.data ?? [];

  return (
    <div>
      <AreaTools
        draft={draft}
        pending={pending}
        onStart={start}
        onChange={setDraft}
        onCancel={() => setDraft(null)}
        onApply={apply}
        onUseCenter={() => {
          const center = map?.getCenter();
          if (center) addPoint([center.lat, center.lng]);
        }}
      />

      <div
        className={cn(
          // `isolate` keeps Leaflet's high z-indexes below the sticky filter bar.
          'border-border shadow-card relative isolate overflow-hidden rounded-[var(--radius-card)] border',
          draft &&
            '[&_.leaflet-container]:cursor-crosshair [&_.leaflet-marker-icon]:pointer-events-none!',
        )}
      >
        <MapContainer
          ref={setMap}
          {...(initialBounds
            ? { bounds: initialBounds, boundsOptions: { maxZoom: MAX_ZOOM - 2 } }
            : { center: [0, 0] as Point, zoom: 2 })}
          maxZoom={MAX_ZOOM}
          scrollWheelZoom={false}
          className="h-[70dvh] min-h-80 w-full"
          attributionControl
        >
          <TileLayer
            url={publicEnv.mapTileUrl}
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          />
          <MapWatcher
            onTap={addPoint}
            onView={({ bbox, zoom }) => setView((v) => ({ bbox: bbox ?? v.bbox, zoom }))}
          />
          {draft ? <AreaShape area={draft} corners /> : area && <AreaShape area={area} />}
          <Pins pins={shown} zoom={view.zoom} />
        </MapContainer>
        {draft && (
          <span
            aria-hidden
            className="text-night pointer-events-none absolute inset-0 z-[500] grid place-items-center text-2xl leading-none"
          >
            +
          </span>
        )}
      </div>

      <div className="text-small text-muted mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <p role="status">
          {pins.data &&
            (pins.data.truncated
              ? t('mapTruncated', { count: shown.length })
              : t('mapCount', { count: shown.length }))}
        </p>
        <ul className="flex flex-wrap gap-x-4 gap-y-1" aria-label={t('legend')}>
          {Object.values(PIN_STYLE).map((s) => (
            <li key={s.label} className="inline-flex items-center gap-1.5">
              <span
                aria-hidden
                className={cn(
                  'grid size-5 place-items-center rounded-full text-sm leading-none text-white',
                  s.className,
                )}
              >
                {s.symbol}
              </span>
              {t(s.label)}
            </li>
          ))}
        </ul>
      </div>

      {pins.isError && (
        <Alert tone="error" className="mt-3">
          {errorMessage(pins.error)}
        </Alert>
      )}
    </div>
  );
}
