const hu = {
  nav: {
    home: 'Kezdőlap',
    breadcrumbs: 'Morzsamenü',
    label: 'Fő navigáció',
    open: 'Menü',
    skip: 'Ugrás a tartalomra',
    language: 'Nyelv',
  },
  footer: { label: 'Lábléc' },
  gallery: { enlarge: 'Kép nagyítása', close: 'Bezárás' },
  details: {
    phone: 'Telefon',
    email: 'E-mail',
    address: 'Cím',
    map: 'Megnyitás térképen',
    hours: 'Nyitvatartás',
  },
  home: {
    title: 'Kész alap az új Astro oldaladhoz',
    description: 'Kétnyelvű Astro sablon tartalomkezeléssel, kapcsolati űrlappal és design systemmel.',
    lead: 'Két nyelv, blog, működő kapcsolati űrlap és egy design system. Cseréld le a szövegeket, és kezdheted az építést.',
    primary: 'Komponensek megnyitása',
    secondary: 'Űrlap kipróbálása',
    planLabel: 'Az oldal felépítése és a hozzá tartozó fájlok',
    featuresTitle: 'Mi hol van',
    features: [
      {
        title: 'Cégadatok és domain',
        text: 'Egy helyen töltöd ki, onnan olvassa minden oldal.',
        file: 'src/config/site.json',
      },
      { title: 'Nyelvek', text: 'Magyar és angol, lefordított címekkel és hreflang jelöléssel.', file: 'src/i18n/' },
      {
        title: 'Tartalom',
        text: 'Cikkek és szöveges oldalak Markdownban, ellenőrzött mezőkkel.',
        file: 'src/content/',
      },
      {
        title: 'API',
        text: 'A kapcsolati űrlap a Resenden át küld levelet, JavaScript nélkül is.',
        file: 'src/pages/api/',
      },
      {
        title: 'Design system',
        text: 'Szín, betű, térköz és mozgás tokenekből, világos és sötét módban.',
        file: 'src/styles/',
      },
      {
        title: 'Oldalváltás',
        text: 'A böngésző saját view transitionje, külön JavaScript nélkül.',
        file: 'src/styles/base/_transitions.scss',
      },
    ],
    postsTitle: 'Friss cikkek',
    ctaTitle: 'Próbáld ki az űrlapot',
    ctaText: 'Beállítás nélkül is működik: fejlesztés közben a levél a terminálba íródik ki.',
  },
  blog: {
    title: 'Blog',
    description: 'Cikkek a sablon használatáról.',
    empty: 'Még nincs cikk. Az első helye: src/content/blog/hu/.',
    published: 'Megjelent:',
    updated: 'Frissítve:',
  },
  contact: {
    title: 'Kapcsolat',
    description: 'Írj nekünk az űrlapon.',
    lead: 'Írd meg, miben segíthetünk, és e-mailben válaszolunk.',
    name: 'Név',
    email: 'E-mail-cím',
    message: 'Üzenet',
    honeypot: 'Ezt a mezőt hagyd üresen',
    privacyBefore: 'Az adataidat csak a válaszhoz használjuk. Részletek:',
    submit: 'Üzenet küldése',
    sending: 'Küldés…',
    errors: {
      name: 'Írd be a neved (legfeljebb 100 karakter).',
      email: 'Írj be egy működő e-mail-címet, például nev@example.com.',
      message: 'Írj legalább 10, legfeljebb 5000 karaktert.',
      invalid: 'Az üzenet nem ment el. Javítsd a jelölt mezőket, és küldd el újra.',
      server: 'Az üzenet nem ment el, mert a levélküldés most nem működik. Próbáld újra néhány perc múlva.',
    },
  },
  thanks: {
    title: 'Megkaptuk az üzeneted',
    description: 'Az üzenet elküldve.',
    text: 'E-mailben válaszolunk arra a címre, amelyet megadtál.',
    back: 'Vissza a kezdőlapra',
  },
  notFound: {
    title: 'Ez az oldal nem található',
    text: 'Lehet, hogy elköltözött, vagy hibás a cím.',
    back: 'Vissza a kezdőlapra',
  },
};

export type Dictionary = typeof hu;
export default hu;
