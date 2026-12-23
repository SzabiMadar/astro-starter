import { describe, expect, it } from 'vitest';
import { activePages } from '../src/config/pages';
import { site } from '../src/config/site';
import { defaultLocale, localeOfPath, locales } from '../src/i18n/config';
import { designSystemPath, isListed, routes } from '../src/i18n/routes';
import { alternatesOf, parseId } from '../src/lib/entries';

describe('útvonalak', () => {
  const all = Object.values(routes).flatMap((route) => locales.map((locale) => ({ locale, path: route[locale] })));

  it('egyediek, és perjellel végződnek', () => {
    expect(new Set(all.map(({ path }) => path)).size).toBe(all.length);
    for (const { path } of all) expect(path).toMatch(/^\/(.*\/)?$/);
  });

  it('csak a nem alapértelmezett nyelv kap előtagot', () => {
    for (const { locale, path } of all) {
      const prefixed = locales.some((code) => path.startsWith(`/${code}/`));
      expect(prefixed).toBe(locale !== defaultLocale);
    }
  });

  it('a köszönőoldal kimarad a sitemapből', () => {
    expect(isListed(routes.thanks.hu)).toBe(false);
    expect(isListed(routes.home.hu)).toBe(true);
  });
});

describe('kapcsolók', () => {
  const patterns = activePages.map(({ pattern }) => pattern);

  it('csak a bekapcsolt nyelvekből készül oldal', () => {
    expect(new Set(patterns.map(localeOfPath))).toEqual(new Set(site.languages));
  });

  it('kikapcsolt funkcióból semmilyen útvonal nem készül', () => {
    expect(patterns.includes('/api/contact')).toBe(site.features.contactForm);
    expect(patterns.includes(routes.thanks.hu)).toBe(site.features.contactForm);
    expect(patterns.includes(routes.blog.hu)).toBe(site.features.blog);
    expect(patterns.includes('/rss.xml')).toBe(site.features.blog);
    expect(patterns.includes(designSystemPath)).toBe(site.features.designSystem);
  });
});

describe('tartalomfájlok', () => {
  const entry = (id: string, translationKey?: string) => ({ id, data: { translationKey } });
  const toPath = ({ id }: { id: string }) => `/${id}/`;

  it('a mappából olvassa a nyelvet', () => {
    expect(parseId('hu/elso-cikk')).toEqual({ locale: 'hu', slug: 'elso-cikk' });
    expect(() => parseId('xx/cikk')).toThrow(/Hibás tartalomútvonal/);
  });

  it('a translationKey alapján párosít, minden nyelven', () => {
    const all = [...locales.map((locale) => entry(`${locale}/a`, 'k')), entry('hu/b')];
    const alone = all.at(-1)!;
    const expected = Object.fromEntries(locales.map((locale) => [locale, `/${locale}/a/`]));
    expect(alternatesOf(all[0]!, all, toPath)).toEqual(expected);
    expect(alternatesOf(alone, all, toPath)).toEqual({ hu: '/hu/b/' });
  });

  it('az ismétlődő translationKey hiba', () => {
    const all = [entry('hu/a', 'k'), entry('hu/b', 'k')];
    expect(() => alternatesOf(all[0]!, all, toPath)).toThrow(/kétszer/);
  });
});
