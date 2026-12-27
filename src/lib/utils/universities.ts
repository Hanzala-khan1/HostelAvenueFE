import type { UniversityOption } from '@/lib/api/types';

export interface UniversityGroup {
  city: UniversityOption['city'];
  universities: UniversityOption[];
}

/** The API sorts by city, so each city is one run of rows. */
export function groupByCity(universities: UniversityOption[]): UniversityGroup[] {
  const groups = new Map<string, UniversityGroup>();
  for (const u of universities) {
    const group = groups.get(u.city.id);
    if (group) group.universities.push(u);
    else groups.set(u.city.id, { city: u.city, universities: [u] });
  }
  return [...groups.values()];
}
