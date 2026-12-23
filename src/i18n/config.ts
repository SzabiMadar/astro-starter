/** Új nyelv felvétele: README, „Új nyelv” fejezet. */
export const locales = ['hu', 'en'] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'hu';

export const localeMeta: Record<Locale, { label: string; og: string }> = {
  hu: { label: 'Magyar', og: 'hu_HU' },
  en: { label: 'English', og: 'en_GB' },
};

/** Egy útvonalminta nyelve: '/en/blog/[slug]' → 'en', '/blog/[slug]' → az alapértelmezett. */
export const localeOfPath = (path: string): Locale => {
  const first = path.split('/').filter(Boolean)[0];
  return isLocale(first) ? first : defaultLocale;
};

export const isLocale = (value: unknown): value is Locale => locales.includes(value as Locale);
