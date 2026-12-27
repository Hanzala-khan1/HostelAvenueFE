import { useTranslations } from 'next-intl';

import type { City, HostelCity } from '@/lib/api/types';
import { localName } from '@/lib/utils/format';

/** `<option>`s of a city picker: cities that have hostels first, then every other active city. */
export function CityOptions({
  cities,
  hostelCities,
}: {
  cities: City[];
  hostelCities: HostelCity[];
}) {
  const t = useTranslations('common');
  const listed = new Set(hostelCities.map((c) => c.id));
  const others = cities.filter((c) => !listed.has(c.id));
  const options = (rows: { id: string; slug: string; nameEn: string }[]) =>
    rows.map((c) => (
      <option key={c.id} value={c.slug}>
        {localName(c)}
      </option>
    ));

  if (hostelCities.length === 0 || others.length === 0) {
    return options(hostelCities.length > 0 ? hostelCities : others);
  }
  return (
    <>
      <optgroup label={t('citiesWithHostels')}>{options(hostelCities)}</optgroup>
      <optgroup label={t('otherCities')}>{options(others)}</optgroup>
    </>
  );
}
