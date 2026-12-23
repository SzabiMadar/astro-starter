import type { AstroIntegration } from 'astro';
import { activePages } from '../config/pages';

/** A config/pages.ts bekapcsolt oldalait adja az Astróhoz. Ami ki van kapcsolva, abból semmi nem kerül a kész oldalba. */
export const pages = (): AstroIntegration => ({
  name: 'pages',
  hooks: {
    'astro:config:setup': ({ config, injectRoute, addWatchFile }) => {
      addWatchFile(new URL('src/config/site.json', config.root));
      for (const page of activePages) injectRoute(page);
    },
  },
});
