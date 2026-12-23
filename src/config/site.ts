/**
 * Az oldal központi adatai. Új projektnél ez az első fájl, amit ki kell tölteni.
 * Az üresen hagyott mező sehol nem jelenik meg.
 */
export const site = {
  name: 'Astro Starter',
  /** Az éles domain, záró perjel nélkül. Ebből készül a canonical, a sitemap és az RSS. */
  url: 'https://example.com',
  /** 'light dark' = a látogató rendszerbeállítását követi; 'light' vagy 'dark' = rögzített. */
  colorScheme: 'light dark' as 'light dark' | 'light' | 'dark',
  /** Kereső és közösségi megosztás: a szervezet adatai a strukturált adatokhoz. */
  organization: {
    type: 'Organization',
    email: '',
    phone: '',
    street: '',
    city: '',
    postalCode: '',
    country: 'HU',
    /** Közösségi profilok teljes URL-lel. */
    profiles: [] as string[],
  },
};
