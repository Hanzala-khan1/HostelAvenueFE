// Display helpers only — no business rules here (TECH_STACK §13.7). English (en-PK) for now.

const LOCALE = 'en-PK';
const TIME_ZONE = 'Asia/Karachi';

/** "Rs 15,000" */
export function formatRent(amount: number): string {
  return `Rs ${new Intl.NumberFormat(LOCALE).format(amount)}`;
}

export function formatRentRange(min: number, max: number): string {
  return min === max ? formatRent(min) : `${formatRent(min)} – ${formatRent(max)}`;
}

/** "1 Feb" from an ISO date (yyyy-mm-dd) or datetime. */
export function formatShortDate(iso: string): string {
  return new Intl.DateTimeFormat(LOCALE, {
    day: 'numeric',
    month: 'short',
    timeZone: TIME_ZONE,
  }).format(new Date(iso));
}

/** "1 Feb 2027" from an ISO date (yyyy-mm-dd) or datetime. */
export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat(LOCALE, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: TIME_ZONE,
  }).format(new Date(iso));
}

/** Today's date in Pakistan as yyyy-mm-dd (the format of date inputs and API dates). */
export function todayIso(): string {
  return new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: TIME_ZONE,
  }).format(new Date());
}

/** "0300 1234567" from E.164 "+923001234567". */
export function formatPhone(e164: string): string {
  const m = /^\+92(\d{3})(\d{7})$/.exec(e164);
  return m ? `0${m[1]} ${m[2]}` : e164;
}

/** Master-data name (the API also sends `nameUr` for later). */
export function localName(item: { nameEn: string }): string {
  return item.nameEn;
}

/** "3 hours ago" / "2 days ago" for "Last updated" (FR-27). */
export function formatRelativeDays(iso: string): string {
  const ms = Date.now() - new Date(iso).getTime();
  const rtf = new Intl.RelativeTimeFormat(LOCALE, { numeric: 'auto' });
  const days = Math.round(ms / 86_400_000);
  if (days < 1) return rtf.format(-Math.max(1, Math.round(ms / 3_600_000)), 'hour');
  if (days < 31) return rtf.format(-days, 'day');
  return formatShortDate(iso);
}

/** "850 m" / "2.4 km". */
export function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters / 10) * 10} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}
