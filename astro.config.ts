import mdx from '@astrojs/mdx';
import netlify from '@astrojs/netlify';
import sitemap from '@astrojs/sitemap';
import { defineConfig, envField, fontProviders } from 'astro/config';
import { site } from './src/config/site';
import { pages } from './src/integrations/pages';
import { defaultLocale } from './src/i18n/config';
import { isListed } from './src/i18n/routes';

const FONT_DIR = '@fontsource-variable/schibsted-grotesk/files/schibsted-grotesk';

export default defineConfig({
  site: site.url,
  trailingSlash: 'always',

  // Minden oldal statikus. Ami szervert igényel (src/endpoints/contact.ts), az `prerender = false`-szal jelzi.
  output: 'static',
  adapter: netlify({
    // A képek buildkor készülnek el, így az oldal helyi előnézetben és más tárhelyen is működik.
    imageCDN: false,
    devFeatures: false,
  }),

  i18n: {
    defaultLocale,
    locales: [...site.languages],
    routing: { prefixDefaultLocale: false },
  },

  // Minden <Image> alapból reszponzív: több méretben készül el, és nem nő a helyénél nagyobbra.
  image: { layout: 'constrained', responsiveStyles: true },

  integrations: [pages(), mdx(), sitemap({ filter: (url) => isListed(new URL(url).pathname) })],

  env: {
    schema: {
      RESEND_API_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      CONTACT_FROM: envField.string({ context: 'server', access: 'secret', optional: true }),
      CONTACT_TO: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },

  // Saját kiszolgálású betű. Két fájl kell: a latin-ext hozza az ő és az ű betűt.
  fonts: [
    {
      name: 'Schibsted Grotesk',
      cssVariable: '--font-base',
      provider: fontProviders.local(),
      fallbacks: ['system-ui', 'sans-serif'],
      options: {
        variants: [
          {
            weight: '400 900',
            style: 'normal',
            src: [`${FONT_DIR}-latin-wght-normal.woff2`],
            unicodeRange: [
              'U+0000-00FF',
              'U+0131',
              'U+0152-0153',
              'U+02BB-02BC',
              'U+02C6',
              'U+02DA',
              'U+02DC',
              'U+2000-206F',
              'U+20AC',
              'U+2122',
              'U+2212',
            ],
          },
          {
            weight: '400 900',
            style: 'normal',
            src: [`${FONT_DIR}-latin-ext-wght-normal.woff2`],
            unicodeRange: ['U+0100-02BA', 'U+1E00-1E9F', 'U+1EF2-1EFF', 'U+20A0-20AB', 'U+20AD-20C0'],
          },
        ],
      },
    },
  ],

  security: {
    // Az Astro oldalanként hash-eli a saját szkripteket és stílusokat.
    // Külső beágyazáshoz (térkép, videó, analitika) ide kell felvenni a domaint, pl. "frame-src https://www.google.com".
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "object-src 'none'",
        "base-uri 'none'",
        "form-action 'self'",
      ],
    },
  },

  // A Shiki inline stílusai nem férnek össze a CSP-vel, a Prism osztályokat használ.
  markdown: { syntaxHighlight: 'prism' },

  prefetch: { defaultStrategy: 'hover', prefetchAll: true },

  vite: {
    css: {
      preprocessorOptions: {
        scss: { additionalData: `@use "/src/styles/abstracts" as *;\n` },
      },
    },
  },
});
