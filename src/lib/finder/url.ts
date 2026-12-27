import type { FinderAvailability, FinderQuery, FinderSort } from '@/lib/api/types';

// Finder filters live in the URL (shareable, indexable — APPLICATION_FLOWS FR-57).
// This file only maps URL params ⇄ the API query; the API validates and applies the rules.

export type SearchParams = Record<string, string | string[] | undefined>;

export const FILTER_KEYS = [
  'city',
  'area',
  'university',
  'metro',
  'gender',
  'rentMin',
  'rentMax',
  'seater',
  'ac',
  'facilities',
  'availability',
  'near',
  'radiusKm',
  'polygon',
  'sort',
] as const;
export type FilterKey = (typeof FILTER_KEYS)[number];

/** `gender=any` = the student chose "any" (stops the default to their own gender). */
export const ANY = 'any';

const first = (v: string | string[] | undefined) =>
  (Array.isArray(v) ? v[0] : v)?.trim() || undefined;
const int = (v: string | undefined) => (v && /^\d+$/.test(v) ? Number(v) : undefined);
const decimal = (v: string | undefined) => (v && /^\d+(\.\d+)?$/.test(v) ? Number(v) : undefined);

export function toFinderQuery(params: SearchParams): FinderQuery {
  const gender = first(params.gender);
  const availability = first(params.availability);
  const sort = first(params.sort);
  const university = first(params.university);
  const metro = first(params.metro);
  const near = first(params.near);
  // "Nearest" needs a place: it falls back to the default order when the place is removed.
  const hasPlace = Boolean(university || metro || near);
  return {
    city: first(params.city),
    area: first(params.area),
    university,
    metro,
    gender: gender === 'BOYS' || gender === 'GIRLS' ? gender : undefined,
    rentMin: int(first(params.rentMin)),
    rentMax: int(first(params.rentMax)),
    seater: int(first(params.seater)),
    ac: first(params.ac) === '1' ? '1' : undefined,
    facilities: first(params.facilities),
    availability:
      availability === 'now' || availability === 'next_month'
        ? (availability as FinderAvailability)
        : undefined,
    near,
    radiusKm: decimal(first(params.radiusKm)),
    polygon: first(params.polygon),
    sort:
      sort === 'RENT_ASC' || (sort === 'DISTANCE' && hasPlace) ? (sort as FinderSort) : undefined,
  };
}

/** Plain string record of the filter params present in the URL. */
export function filterParams(params: SearchParams): Partial<Record<FilterKey, string>> {
  const out: Partial<Record<FilterKey, string>> = {};
  for (const key of FILTER_KEYS) {
    const value = first(params[key]);
    if (value) out[key] = value;
  }
  return out;
}

/** Number of active filters (for the "Filters (3)" badge). City and sort don't count; a radius counts once. */
export function activeFilterCount(params: Partial<Record<FilterKey, string>>): number {
  return FILTER_KEYS.filter(
    (k) =>
      k !== 'city' &&
      k !== 'sort' &&
      k !== 'radiusKm' &&
      params[k] &&
      !(k === 'gender' && params[k] === ANY),
  ).length;
}
