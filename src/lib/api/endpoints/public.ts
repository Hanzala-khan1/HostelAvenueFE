import 'server-only';

import { serverGet } from '../server';
import type {
  Area,
  City,
  FacilityOption,
  FinderPage,
  FinderQuery,
  HostelCity,
  Landmark,
  PublicHostel,
  PublicPlans,
  UniversityOption,
} from '../types';

// `/public/*` — no login, used by Server Components with ISR (APPLICATION_FLOWS Module 10).

const MASTER_DATA_REVALIDATE = 3600;

export const PLANS_TAG = 'plans';
export const publicHostelTag = (slug: string) => `hostel:${slug}`;

/** FR-60 / FR-61. Throws ApiError 404 when the hostel is not listed. */
export function getPublicHostel(slug: string) {
  return serverGet<PublicHostel>(`/public/hostels/${encodeURIComponent(slug)}`, {
    revalidate: 60,
    tags: [publicHostelTag(slug)],
  });
}

/** FR-57 – FR-59: first page of the finder (later pages load in the browser). */
export function searchHostels(query: FinderQuery) {
  return serverGet<FinderPage>('/public/hostels/search', {
    query,
    revalidate: 60,
    tags: ['finder'],
  });
}

export async function getCities() {
  const res = await serverGet<{ data: City[] }>('/public/master-data/cities', {
    revalidate: MASTER_DATA_REVALIDATE,
  });
  return res.data;
}

/**
 * Cities with listed hostels, most hostels first. Shares the finder tag, so a hostel that goes
 * live shows its city at once.
 */
export async function getHostelCities() {
  const res = await serverGet<{ data: HostelCity[] }>('/public/hostels/cities', {
    revalidate: MASTER_DATA_REVALIDATE,
    tags: ['finder'],
  });
  return res.data;
}

/** Universities of every city, for the signup form. */
export async function getAllUniversities() {
  const res = await serverGet<{ data: UniversityOption[] }>('/public/master-data/universities', {
    revalidate: MASTER_DATA_REVALIDATE,
  });
  return res.data;
}

export async function getAreas(cityId: string) {
  const res = await serverGet<{ data: Area[] }>(`/public/master-data/cities/${cityId}/areas`, {
    revalidate: MASTER_DATA_REVALIDATE,
  });
  return res.data;
}

export async function getUniversities(cityId: string) {
  const res = await serverGet<{ data: Landmark[] }>(
    `/public/master-data/cities/${cityId}/universities`,
    { revalidate: MASTER_DATA_REVALIDATE },
  );
  return res.data;
}

export async function getMetroStations(cityId: string) {
  const res = await serverGet<{ data: Landmark[] }>(
    `/public/master-data/cities/${cityId}/metro-stations`,
    { revalidate: MASTER_DATA_REVALIDATE },
  );
  return res.data;
}

export async function getFacilities() {
  const res = await serverGet<{ data: FacilityOption[] }>('/public/master-data/facilities', {
    revalidate: MASTER_DATA_REVALIDATE,
  });
  return res.data;
}

/**
 * FR-94: price list of the landing page. The API revalidates `/` when an admin changes it;
 * `/api/revalidate` then drops this tag, because `revalidatePath` alone keeps the fetched data.
 */
export function getPublicPlans() {
  return serverGet<PublicPlans>('/public/plans', { revalidate: 60, tags: [PLANS_TAG] });
}
