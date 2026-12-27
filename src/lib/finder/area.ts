import type { FinderQuery } from '@/lib/api/types';

// Area search (FR-64): the map tools ⇄ the API's `near` + `radiusKm` or `polygon`.
// The API validates and applies the area; this file only reads and writes the format.

/** `[lat, lng]`, the order of Leaflet and of the API. */
export type Point = [number, number];
export type SearchArea =
  { type: 'radius'; center: Point; km: number } | { type: 'polygon'; points: Point[] };
export type AreaParams = Pick<FinderQuery, 'near' | 'radiusKm' | 'polygon'>;

/** What the tools offer: the ranges documented in the API spec for `radiusKm` and `polygon`. */
export const RADIUS_KM = { min: 0.5, max: 5, step: 0.5, initial: 1.5 } as const;
export const POLYGON_CORNERS = { min: 3, max: 50 } as const;

const pointText = (p: Point) => p.map((n) => Number(n.toFixed(5))).join(',');

function parsePoint(text: string): Point | null {
  const [lat, lng, ...rest] = text.split(',').map(Number);
  if (lat === undefined || lng === undefined || rest.length) return null;
  return Number.isFinite(lat) && Number.isFinite(lng) ? [lat, lng] : null;
}

/** The area in the query, or null when there is none (or it cannot be drawn). */
export function parseArea({ near, radiusKm, polygon }: AreaParams): SearchArea | null {
  if (near && radiusKm) {
    const center = parsePoint(near);
    return center && { type: 'radius', center, km: radiusKm };
  }
  if (polygon) {
    const points = polygon.split(';').map(parsePoint);
    return points.every((p) => p !== null) ? { type: 'polygon', points } : null;
  }
  return null;
}

/** URL params of an area; `null` clears all three. */
export function areaParams(
  area: SearchArea | null,
): Partial<Record<'near' | 'radiusKm' | 'polygon', string>> {
  if (!area) return {};
  return area.type === 'radius'
    ? { near: pointText(area.center), radiusKm: String(area.km) }
    : { polygon: area.points.map(pointText).join(';') };
}
