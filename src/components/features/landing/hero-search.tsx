import { Search } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { CityOptions } from '@/components/features/finder/city-options';
import { Select } from '@/components/ui/input';
import type { City, HostelCity } from '@/lib/api/types';

const fieldSelect =
  'h-8 border-0 bg-transparent px-0 pe-7 text-[1rem] font-medium shadow-none focus:ring-0';
const fieldLabel =
  'block px-5 py-3.5 transition-[background-color,box-shadow] hover:bg-subtle focus-within:bg-subtle focus-within:shadow-[inset_0_0_0_2px_var(--focus-ring)] sm:py-4';

/** FR-57 search box. A plain GET form → /hostels?city=&gender=&rentMax= (works without JS). */
export function HeroSearch({
  cities,
  hostelCities,
  defaultCity,
}: {
  cities: City[];
  hostelCities: HostelCity[];
  /** Slug; undefined = the API decides. */
  defaultCity: string | undefined;
}) {
  const t = useTranslations('home');
  const tc = useTranslations('common');
  return (
    <form
      action="/hostels"
      method="get"
      role="search"
      className="bg-surface text-fg shadow-overlay grid overflow-hidden rounded-[var(--radius-card)] sm:grid-cols-2 lg:grid-cols-[1.1fr_1fr_1fr_auto]"
    >
      <label className={fieldLabel}>
        <span className="text-eyebrow text-accent-text block">{t('searchCity')}</span>
        <Select name="city" defaultValue={defaultCity ?? ''} className={fieldSelect}>
          {defaultCity === undefined && <option value="">{t('searchDefaultCity')}</option>}
          <CityOptions cities={cities} hostelCities={hostelCities} />
        </Select>
      </label>
      <label className={`${fieldLabel} border-border border-t sm:border-s sm:border-t-0`}>
        <span className="text-eyebrow text-accent-text block">{t('searchFor')}</span>
        <Select name="gender" defaultValue="" className={fieldSelect}>
          <option value="">{t('searchAny')}</option>
          <option value="BOYS">{tc('boys')}</option>
          <option value="GIRLS">{tc('girls')}</option>
        </Select>
      </label>
      <label
        className={`${fieldLabel} border-border border-t sm:col-span-2 lg:col-span-1 lg:border-s lg:border-t-0`}
      >
        <span className="text-eyebrow text-accent-text block">{t('searchBudget')}</span>
        <Select name="rentMax" defaultValue="" className={fieldSelect}>
          <option value="">{t('searchAnyBudget')}</option>
          {[10000, 15000, 20000, 25000, 35000].map((n) => (
            <option key={n} value={n}>
              {t('upTo', { amount: n.toLocaleString('en-PK') })}
            </option>
          ))}
        </Select>
      </label>
      <button
        type="submit"
        className="bg-primary text-on-primary hover:bg-primary-hover inline-flex min-h-14 items-center justify-center gap-2.5 px-8 text-[0.75rem] font-semibold tracking-[0.18em] uppercase transition-colors duration-300 sm:col-span-2 lg:col-span-1"
      >
        <Search aria-hidden className="text-accent size-4" />
        {t('searchButton')}
      </button>
    </form>
  );
}
