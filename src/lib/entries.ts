import { isLocale, type Locale } from '../i18n/config';

/** A tartalomfájlok közös része; tiszta függvények, hogy Astro nélkül is tesztelhetők legyenek. */
export interface EntryLike {
  id: string;
  data: { translationKey?: string | undefined };
}

/** 'hu/elso-cikk' → { locale: 'hu', slug: 'elso-cikk' } */
export function parseId(id: string): { locale: Locale; slug: string } {
  const [locale, slug, ...rest] = id.split('/');
  if (!isLocale(locale) || !slug || rest.length > 0) {
    throw new Error(`Hibás tartalomútvonal: "${id}". Várt forma: <nyelv>/<fájlnév>, a nyelv az i18n/config.ts-ből.`);
  }
  return { locale, slug };
}

/** Egy bejegyzés összes nyelvi változatának címe. */
export function alternatesOf<T extends EntryLike>(
  entry: T,
  all: readonly T[],
  toPath: (entry: T) => string,
): Partial<Record<Locale, string>> {
  const key = entry.data.translationKey;
  const siblings = key ? all.filter((other) => other.data.translationKey === key) : [entry];
  const result: Partial<Record<Locale, string>> = {};
  for (const sibling of siblings) {
    const { locale } = parseId(sibling.id);
    if (result[locale]) throw new Error(`A(z) "${key}" translationKey kétszer szerepel ezen a nyelven: ${locale}.`);
    result[locale] = toPath(sibling);
  }
  return result;
}
