// Display helpers only — no business rules here (TECH_STACK §13.7).

const intlLocale = (locale: string) => (locale === 'ur' ? 'ur-PK' : 'en-PK');

/** "Rs 15,000" — always Latin digits so prices read the same in both languages. */
export function formatRent(amount: number, locale: string): string {
  const n = new Intl.NumberFormat(intlLocale(locale), { numberingSystem: 'latn' }).format(amount);
  return locale === 'ur' ? `${n} روپے` : `Rs ${n}`;
}

export function formatRentRange(min: number, max: number, locale: string): string {
  return min === max
    ? formatRent(min, locale)
    : `${formatRent(min, locale)} – ${formatRent(max, locale)}`;
}

/** "1 Feb" / "1 فروری" from an ISO date (yyyy-mm-dd) or datetime. */
export function formatShortDate(iso: string, locale: string): string {
  return new Intl.DateTimeFormat(intlLocale(locale), {
    day: 'numeric',
    month: 'short',
    timeZone: 'Asia/Karachi',
    numberingSystem: 'latn',
  }).format(new Date(iso));
}

/** "0300 1234567" from E.164 "+923001234567" (display only). */
export function formatPhone(e164: string): string {
  const m = /^\+92(\d{3})(\d{7})$/.exec(e164);
  return m ? `0${m[1]} ${m[2]}` : e164;
}

/** Pick the right master-data name ("nameUr" / "nameEn"). */
export function localName(item: { nameEn: string; nameUr: string }, locale: string): string {
  return locale === 'ur' ? item.nameUr : item.nameEn;
}

/** "Today" / "2 days ago" style label for "Last updated" (FR-27). */
export function formatRelativeDays(iso: string, locale: string): string {
  const days = Math.round((Date.now() - new Date(iso).getTime()) / 86_400_000);
  const rtf = new Intl.RelativeTimeFormat(intlLocale(locale), { numeric: 'auto', numberingSystem: 'latn' } as Intl.RelativeTimeFormatOptions);
  if (days < 1) {
    const hours = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 3_600_000));
    return rtf.format(-hours, 'hour');
  }
  if (days < 31) return rtf.format(-days, 'day');
  return formatShortDate(iso, locale);
}

/** "850 m" / "2.4 km". */
export function formatDistance(meters: number, locale: string): string {
  const unit = locale === 'ur' ? { m: 'میٹر', km: 'کلومیٹر' } : { m: 'm', km: 'km' };
  if (meters < 1000) return `${Math.round(meters / 10) * 10} ${unit.m}`;
  return `${(meters / 1000).toFixed(1)} ${unit.km}`;
}
