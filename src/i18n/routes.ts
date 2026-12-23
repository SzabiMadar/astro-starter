import type { Locale } from './config';

type Localized = Record<Locale, string>;

/**
 * Az oldalak címe nyelvenként. Belső linket mindig innen vegyél, ne írd be kézzel.
 * Minden címhez tartozik egy fájl a src/pages/ alatt; ezt a build utáni ellenőrzés (check:dist) is nézi.
 */
export const routes = {
  home: { hu: '/', en: '/en/' },
  blog: { hu: '/blog/', en: '/en/blog/' },
  contact: { hu: '/kapcsolat/', en: '/en/contact/' },
  thanks: { hu: '/koszonjuk/', en: '/en/thank-you/' },
} satisfies Record<string, Localized>;

export const designSystemPath = '/design-system/';

/** Keresőben nem megjelenő oldalak: noindex meta, és kimaradnak a sitemapből. */
const unlisted: readonly string[] = [...Object.values(routes.thanks), designSystemPath];

export const isListed = (path: string) => !unlisted.includes(path);
