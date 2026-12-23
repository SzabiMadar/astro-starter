import type { Locale } from './config';
import en from './en';
import hu, { type Dictionary } from './hu';

const dictionaries: Record<Locale, Dictionary> = { hu, en };

export const useTranslations = (locale: Locale) => dictionaries[locale];

export * from './config';
export * from './routes';
