import type { CollectionEntry } from 'astro:content';
import { site } from '@/config/site';
import type { Locale } from '@/i18n';

type Schema = Record<string, unknown>;

const absolute = (path: string) => new URL(path, site.url).href;
const organizationId = absolute('/#organization');

const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

/** Az üres mezők kimaradnak, így nem kerül hiányos adat a keresőkhöz. */
const compact = (value: Schema): Schema =>
  Object.fromEntries(Object.entries(value).filter(([, v]) => v && !(Array.isArray(v) && v.length === 0)));

export function siteSchema(locale: Locale): Schema[] {
  const { organization: org } = site;
  return [
    compact({
      '@type': org.type,
      '@id': organizationId,
      name: site.name,
      url: absolute('/'),
      email: org.email,
      telephone: org.phone,
      address:
        org.street &&
        compact({
          '@type': 'PostalAddress',
          streetAddress: org.street,
          addressLocality: org.city,
          postalCode: org.postalCode,
          addressCountry: org.country,
        }),
      openingHoursSpecification: org.hours.map(({ days, opens, closes }) => ({
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: days.map((day) => WEEKDAYS[day - 1]),
        opens,
        closes,
      })),
      sameAs: org.profiles,
    }),
    {
      '@type': 'WebSite',
      '@id': absolute('/#website'),
      name: site.name,
      url: absolute('/'),
      inLanguage: locale,
      publisher: { '@id': organizationId },
    },
  ];
}

export const breadcrumbSchema = (trail: { label: string; href: string }[]): Schema => ({
  '@type': 'BreadcrumbList',
  itemListElement: trail.map(({ label, href }, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: label,
    item: absolute(href),
  })),
});

export function postSchema(post: CollectionEntry<'blog'>, path: string, locale: Locale, image?: string): Schema {
  const { title, description, published, updated, author } = post.data;
  return compact({
    '@type': 'BlogPosting',
    headline: title,
    description,
    url: absolute(path),
    mainEntityOfPage: absolute(path),
    image: image && absolute(image),
    inLanguage: locale,
    datePublished: published.toISOString(),
    dateModified: (updated ?? published).toISOString(),
    author: author ? { '@type': 'Person', name: author } : { '@id': organizationId },
    publisher: { '@id': organizationId },
  });
}

/** A `<` escape-elése nélkül egy szövegben lévő </script> lezárná a blokkot. */
export const serializeSchema = (graph: Schema[]) =>
  JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c');
