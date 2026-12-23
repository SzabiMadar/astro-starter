import { locales, type Locale } from '../i18n/config';
import { designSystemPath, routes } from '../i18n/routes';
import { site } from './site';

export type Feature = keyof typeof site.features;

interface Page {
  /** Cím nyelvenként, vagy egyetlen, nyelvtől független cím. */
  path: Record<Locale, string> | string;
  file: string;
  /** Csak akkor készül el, ha ez a funkció be van kapcsolva a site.json-ban. */
  feature?: Feature;
}

const under = (paths: Record<Locale, string>, rest: string) =>
  Object.fromEntries(locales.map((locale) => [locale, `${paths[locale]}${rest}`])) as Record<Locale, string>;

/**
 * Az oldal térképe. Egy sor = egy oldal minden bekapcsolt nyelven. A címek az i18n/routes.ts-ből jönnek.
 * Amit nem kell kapcsolni vagy fordítani, az sima fájlként a src/pages/ alá is kerülhet.
 */
const pages: Page[] = [
  { path: routes.home, file: 'src/views/HomeView.astro' },
  { path: routes.contact, file: 'src/views/ContactView.astro' },
  { path: under(routes.home, '[page]'), file: 'src/views/PageView.astro' },

  { path: routes.blog, file: 'src/views/BlogView.astro', feature: 'blog' },
  { path: under(routes.blog, '[slug]'), file: 'src/views/PostView.astro', feature: 'blog' },
  { path: under(routes.home, 'rss.xml'), file: 'src/endpoints/rss.ts', feature: 'blog' },

  { path: '/api/contact', file: 'src/endpoints/contact.ts', feature: 'contactForm' },
  { path: routes.thanks, file: 'src/views/ThanksView.astro', feature: 'contactForm' },

  { path: designSystemPath, file: 'src/views/DesignSystemView.astro', feature: 'designSystem' },
];

/** A bekapcsolt funkciók és nyelvek szerint ténylegesen elkészülő útvonalak. */
export const activePages = pages
  .filter(({ feature }) => !feature || site.features[feature])
  .flatMap(({ path, file }) =>
    (typeof path === 'string' ? [path] : site.languages.map((locale) => path[locale])).map((pattern) => ({
      pattern,
      entrypoint: `./${file}`,
    })),
  );
