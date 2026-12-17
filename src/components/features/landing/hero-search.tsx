import { Search } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';

import { Select } from '@/components/ui/input';
import type { City } from '@/lib/api/types';
import { localName } from '@/lib/utils/format';

/** FR-57 search box. A plain GET form → /hostels?city=&gender=&rentMax= (works without JS). */
export function HeroSearch({ cities }: { cities: City[] }) {
  const t = useTranslations('home');
  const tc = useTranslations('common');
  const locale = useLocale();
  return (
    <form
      action={`/${locale}/hostels`}
      method="get"
      role="search"
      className="grid gap-2 rounded-[var(--radius-card)] bg-surface p-2 shadow-overlay sm:grid-cols-[1.2fr_1fr_1fr_auto] sm:gap-0 sm:divide-x sm:divide-border sm:rtl:divide-x-reverse"
    >
      <label className="block px-2 sm:px-3">
        <span className="block pt-1 text-xs font-medium text-muted">{t('searchCity')}</span>
        <Select name="city" defaultValue={cities[0]?.slug} className="h-9 border-0 px-0 font-medium focus:ring-0">
          {cities.length === 0 && <option value="islamabad">Islamabad</option>}
          {cities.map((c) => (
            <option key={c.id} value={c.slug}>
              {localName(c, locale)}
            </option>
          ))}
        </Select>
      </label>
      <label className="block px-2 sm:px-3">
        <span className="block pt-1 text-xs font-medium text-muted">{t('searchFor')}</span>
        <Select name="gender" defaultValue="" className="h-9 border-0 px-0 font-medium focus:ring-0">
          <option value="">{t('searchAny')}</option>
          <option value="BOYS">{tc('boys')}</option>
          <option value="GIRLS">{tc('girls')}</option>
        </Select>
      </label>
      <label className="block px-2 sm:px-3">
        <span className="block pt-1 text-xs font-medium text-muted">{t('searchBudget')}</span>
        <Select name="rentMax" defaultValue="" className="ltr-nums h-9 border-0 px-0 font-medium focus:ring-0">
          <option value="">{t('searchAnyBudget')}</option>
          {[10000, 15000, 20000, 25000, 35000].map((n) => (
            <option key={n} value={n}>
              {t('upTo', { amount: n.toLocaleString('en-PK') })}
            </option>
          ))}
        </Select>
      </label>
      <div className="p-1 sm:ps-2">
        <button
          type="submit"
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-[var(--radius-control)] bg-accent px-6 font-semibold text-on-accent shadow-card transition-colors duration-150 hover:bg-accent-hover sm:h-full"
        >
          <Search aria-hidden className="size-5" />
          {t('searchButton')}
        </button>
      </div>
    </form>
  );
}
