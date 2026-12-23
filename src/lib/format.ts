import type { Locale } from '../i18n/config';

export const formatDate = (date: Date, locale: Locale) =>
  new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(date);

/** A nap neve; 1 = hétfő. 2024. január 1. hétfő volt. */
const dayName = (day: number, locale: Locale) =>
  new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2024, 0, day)));

/** Napok tömören: [1,2,3,4,5] → „hétfő–péntek”, [1,3] → „hétfő, szerda”. */
export function dayRange(days: readonly number[], locale: Locale): string {
  const sorted = [...days].sort((a, b) => a - b);
  const first = sorted[0]!;
  const last = sorted.at(-1)!;
  const contiguous = sorted.length > 2 && last - first === sorted.length - 1;
  return contiguous
    ? `${dayName(first, locale)}–${dayName(last, locale)}`
    : sorted.map((day) => dayName(day, locale)).join(', ');
}
