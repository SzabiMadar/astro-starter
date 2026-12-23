import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { defineCollection } from 'astro:content';

/**
 * A nyelvet a mappa adja (blog/hu/, blog/en/), a címet a fájlnév.
 * A `translationKey` köti össze ugyanannak a tartalomnak a nyelvi változatait; fordítás nélkül elhagyható.
 */
const blog = defineCollection({
  loader: glob({ pattern: '*/*.{md,mdx}', base: './src/content/blog' }),
  schema: ({ image }) =>
    z.object({
      title: z.string().max(70),
      description: z.string().max(160),
      published: z.coerce.date(),
      updated: z.coerce.date().optional(),
      author: z.string().optional(),
      cover: z.object({ src: image(), alt: z.string() }).optional(),
      translationKey: z.string().optional(),
      /** A vázlat fejlesztés közben látszik, a kész oldalba nem kerül be. */
      draft: z.boolean().default(false),
    }),
});

/** Egyszerű szöveges oldalak: adatkezelés, impresszum, ÁSZF. */
const pages = defineCollection({
  loader: glob({ pattern: '*/*.{md,mdx}', base: './src/content/pages' }),
  schema: z.object({
    title: z.string().max(70),
    description: z.string().max(160),
    updated: z.coerce.date().optional(),
    translationKey: z.string().optional(),
    /** Megjelenjen-e a láblécben. */
    footer: z.boolean().default(true),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog, pages };
