'use client';

import { SlidersHorizontal } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';

import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { Dialog } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Input, Select } from '@/components/ui/input';
import { useMe } from '@/hooks/use-me';
import { usePathname, useRouter } from '@/i18n/navigation';
import type { Area, City, FacilityOption, HostelCity, Landmark } from '@/lib/api/types';
import { ANY, activeFilterCount, type FilterKey } from '@/lib/finder/url';
import { cn } from '@/lib/utils/cn';
import { localName } from '@/lib/utils/format';

import { CityOptions } from './city-options';

type Params = Partial<Record<FilterKey, string>>;

const SEATERS = ['1', '2', '3', '4', '5'];

export function FinderFilters({
  params,
  cities,
  hostelCities,
  citySlug,
  areas,
  universities,
  facilities,
}: {
  params: Params;
  cities: City[];
  hostelCities: HostelCity[];
  /** The city of the results (the URL may not name one). */
  citySlug: string | undefined;
  areas: Area[];
  universities: Landmark[];
  facilities: FacilityOption[];
}) {
  const t = useTranslations('finder');
  const tc = useTranslations('common');
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Params>(params);
  const { me } = useMe();
  const view = useSearchParams().get('view');

  const navigate = (next: Params) => {
    // The list / map choice is not a filter, but it stays while filters change.
    const query = Object.fromEntries(
      Object.entries({ ...next, view }).filter(([, v]) => v),
    ) as Record<string, string>;
    startTransition(() => router.push({ pathname, query }, { scroll: false }));
  };
  const patch = (changes: Params) => navigate({ ...params, ...changes });

  // FR-101: the finder defaults to the student's own gender (they can switch to "Any").
  const studentGender = me?.studentProfile?.gender;
  useEffect(() => {
    if (studentGender && !params.gender) {
      const query = {
        ...params,
        gender: studentGender === 'MALE' ? 'BOYS' : 'GIRLS',
        ...(view && { view }),
      };
      router.replace({ pathname, query: query as Record<string, string> }, { scroll: false });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once the profile is known
  }, [studentGender]);

  useEffect(() => setDraft(params), [params]);

  const set = (key: FilterKey, value: string | undefined) =>
    setDraft((d) => ({ ...d, [key]: value || undefined }));
  const toggleFacility = (code: string) => {
    const list = new Set((draft.facilities ?? '').split(',').filter(Boolean));
    if (list.has(code)) list.delete(code);
    else list.add(code);
    set('facilities', [...list].join(','));
  };
  const count = activeFilterCount(params);
  const gender = params.gender;

  return (
    <div className={cn('transition-opacity', pending && 'opacity-70')} aria-busy={pending}>
      <div className="flex flex-wrap items-center gap-2">
        <label className="sr-only" htmlFor="city-quick">
          {t('city')}
        </label>
        <div className="w-40">
          <Select
            id="city-quick"
            value={citySlug ?? ''}
            onChange={(e) => navigate({ city: e.target.value, gender: params.gender })}
            className="text-small h-9 rounded-full"
          >
            {!citySlug && <option value="">{t('city')}</option>}
            <CityOptions cities={cities} hostelCities={hostelCities} />
          </Select>
        </div>
        <Chip
          selected={gender === 'BOYS'}
          onClick={() => patch({ gender: gender === 'BOYS' ? ANY : 'BOYS' })}
        >
          {tc('boys')}
        </Chip>
        <Chip
          selected={gender === 'GIRLS'}
          onClick={() => patch({ gender: gender === 'GIRLS' ? ANY : 'GIRLS' })}
        >
          {tc('girls')}
        </Chip>
        <Chip
          selected={params.availability === 'now'}
          onClick={() => patch({ availability: params.availability === 'now' ? undefined : 'now' })}
        >
          {t('availableNow')}
        </Chip>
        <Button
          variant="outline"
          size="sm"
          className="rounded-full"
          onClick={() => setOpen(true)}
          aria-haspopup="dialog"
        >
          <SlidersHorizontal aria-hidden className="size-4" />
          {t('filters')}
          {count > 0 && (
            <span className="bg-primary text-on-primary grid size-5 place-items-center rounded-full text-[0.6875rem]">
              {count}
            </span>
          )}
        </Button>
        <div className="ms-auto w-full sm:w-48">
          <label className="sr-only" htmlFor="sort">
            {t('sort')}
          </label>
          <Select
            id="sort"
            value={params.sort ?? ''}
            onChange={(e) => patch({ sort: e.target.value || undefined })}
            className="text-small h-9 rounded-full"
          >
            <option value="">{t('sortRecommended')}</option>
            <option value="RENT_ASC">{t('sortRent')}</option>
            {(params.university || params.metro || params.near) && (
              <option value="DISTANCE">{t('sortDistance')}</option>
            )}
          </Select>
        </div>
      </div>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title={t('filters')}
        footer={
          <>
            <Button
              variant="ghost"
              onClick={() => {
                setOpen(false);
                navigate({ city: params.city, gender: ANY });
              }}
            >
              {t('reset')}
            </Button>
            <Button
              onClick={() => {
                setOpen(false);
                navigate(draft);
              }}
            >
              {t('apply')}
            </Button>
          </>
        }
      >
        <div className="space-y-6 pb-2">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="f-area" label={t('area')}>
              <Select
                id="f-area"
                value={draft.area ?? ''}
                onChange={(e) => set('area', e.target.value)}
              >
                <option value="">{t('any')}</option>
                {areas.map((a) => (
                  <option key={a.id} value={a.slug}>
                    {localName(a)}
                  </option>
                ))}
              </Select>
            </Field>
            <Field id="f-uni" label={t('nearUniversity')}>
              <Select
                id="f-uni"
                value={draft.university ?? ''}
                onChange={(e) => set('university', e.target.value)}
              >
                <option value="">{t('any')}</option>
                {universities.map((u) => (
                  <option key={u.id} value={u.slug}>
                    {localName(u)}
                  </option>
                ))}
              </Select>
            </Field>
          </div>

          <fieldset>
            <legend className="text-small mb-2 font-medium">{t('gender')}</legend>
            <div className="flex flex-wrap gap-2">
              {[
                [ANY, t('any')],
                ['BOYS', tc('boys')],
                ['GIRLS', tc('girls')],
              ].map(([value, label]) => (
                <Chip
                  key={value}
                  selected={(draft.gender ?? ANY) === value}
                  onClick={() => set('gender', value)}
                >
                  {label}
                </Chip>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-small mb-2 font-medium">{t('rent')}</legend>
            <div className="grid grid-cols-2 gap-3">
              <Field id="f-rmin" label={<span className="text-muted text-xs">{t('rentMin')}</span>}>
                <Input
                  id="f-rmin"
                  inputMode="numeric"
                  pattern="[0-9]*"

                  value={draft.rentMin ?? ''}
                  onChange={(e) => set('rentMin', e.target.value.replace(/\D/g, ''))}
                  placeholder="8000"
                />
              </Field>
              <Field id="f-rmax" label={<span className="text-muted text-xs">{t('rentMax')}</span>}>
                <Input
                  id="f-rmax"
                  inputMode="numeric"
                  pattern="[0-9]*"

                  value={draft.rentMax ?? ''}
                  onChange={(e) => set('rentMax', e.target.value.replace(/\D/g, ''))}
                  placeholder="25000"
                />
              </Field>
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-small mb-2 font-medium">{t('seater')}</legend>
            <div className="flex flex-wrap gap-2">
              {SEATERS.map((n) => (
                <Chip
                  key={n}
                  selected={draft.seater === n}
                  onClick={() => set('seater', draft.seater === n ? undefined : n)}
                >
                  {tc('seater', { count: Number(n) })}
                </Chip>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-small mb-2 font-medium">{t('availability')}</legend>
            <div className="flex flex-wrap gap-2">
              <Chip selected={!draft.availability} onClick={() => set('availability', undefined)}>
                {t('any')}
              </Chip>
              <Chip
                selected={draft.availability === 'now'}
                onClick={() => set('availability', 'now')}
              >
                {t('availableNow')}
              </Chip>
              <Chip
                selected={draft.availability === 'next_month'}
                onClick={() => set('availability', 'next_month')}
              >
                {t('nextMonth')}
              </Chip>
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-small mb-2 font-medium">{t('facilities')}</legend>
            <div className="flex flex-wrap gap-2">
              <Chip
                selected={draft.ac === '1'}
                onClick={() => set('ac', draft.ac === '1' ? undefined : '1')}
              >
                {t('acRooms')}
              </Chip>
              {facilities
                .filter((f) => f.code !== 'AC')
                .map((f) => (
                  <Chip
                    key={f.code}
                    selected={(draft.facilities ?? '').split(',').includes(f.code)}
                    onClick={() => toggleFacility(f.code)}
                  >
                    {localName(f)}
                  </Chip>
                ))}
            </div>
          </fieldset>
        </div>
      </Dialog>
    </div>
  );
}
