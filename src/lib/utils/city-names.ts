import type { HostelCity } from '@/lib/api/types';

import { localName } from './format';

const SHOWN = 3;

/** "Islamabad · Rawalpindi" — the cities with the most hostels; null when there are none. */
export function cityLine(cities: HostelCity[]): string | null {
  return cities.slice(0, SHOWN).map(localName).join(' · ') || null;
}

/** "Islamabad and Rawalpindi" for a sentence; `more` ends the list when there are more cities. */
export function citySentence(cities: HostelCity[], more: string): string | null {
  if (cities.length === 0) return null;
  const names = cities.slice(0, SHOWN).map(localName);
  if (cities.length > SHOWN) names.push(more);
  return new Intl.ListFormat('en', { type: 'conjunction', style: 'long' }).format(names);
}
