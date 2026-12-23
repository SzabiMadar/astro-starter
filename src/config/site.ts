import { z } from 'astro/zod';
import { defaultLocale, locales } from '../i18n/config';
import data from './site.json' with { type: 'json' };

/**
 * Az oldal központi adatai. Az értékek a site.json-ban vannak: azt a beállító varázsló (npm run setup) írja,
 * de kézzel is szerkeszthető. Hibás érték esetén a build megáll. Az üresen hagyott mező sehol nem jelenik meg.
 */
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);

const schema = z.object({
  name: z.string().min(1),
  /** Az éles domain, záró perjel nélkül. Ebből készül a canonical, a sitemap és az RSS. */
  url: z.url().refine((url) => !url.endsWith('/'), 'Záró perjel nélkül add meg.'),
  /** 'light dark' = a látogató rendszerbeállítását követi; 'light' vagy 'dark' = rögzített. */
  colorScheme: z.enum(['light dark', 'light', 'dark']),
  /** A bekapcsolt nyelvek. A kikapcsolt nyelv fájljai a projektben maradnak, de nem készül belőlük oldal. */
  languages: z
    .array(z.enum(locales))
    .refine((list) => list.includes(defaultLocale), `Az alapértelmezett nyelv (${defaultLocale}) nem kapcsolható ki.`),
  /** Kapcsolók: npm run features. Mit kapcsolnak: config/pages.ts. */
  features: z.object({
    blog: z.boolean(),
    /** Kapcsolati űrlap e-mail-küldéssel. Kikapcsolva a Kapcsolat oldalon csak az elérhetőségek látszanak. */
    contactForm: z.boolean(),
    designSystem: z.boolean(),
  }),
  organization: z.object({
    /** schema.org típus, például Organization, LocalBusiness, LegalService, LodgingBusiness, Restaurant. */
    type: z.string().min(1),
    email: z.union([z.email(), z.literal('')]),
    phone: z.string(),
    street: z.string(),
    city: z.string(),
    postalCode: z.string(),
    country: z.string().length(2),
    /** Nyitvatartás; a napok száma 1 (hétfő) és 7 (vasárnap) között. */
    hours: z.array(z.object({ days: z.array(z.number().int().min(1).max(7)).min(1), opens: time, closes: time })),
    /** Közösségi profilok teljes URL-lel. */
    profiles: z.array(z.url()),
  }),
});

export const site = schema.parse(data);
export type Organization = typeof site.organization;
