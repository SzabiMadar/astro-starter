# Astro Starter

Alap minden új Astro oldalhoz: beállító varázsló, két nyelv, tartalomkezelés, kész komponensek, működő kapcsolati űrlap, design system és automatikus ellenőrzés. Astro 7, TypeScript, SCSS, Netlify.

## Új projekt indítása

Node 22 kell hozzá (22.23.4 vagy újabb).

```sh
npm create astro@latest uj-oldal -- --template SzabiMadar/astro-starter
cd uj-oldal
npm install
npm run dev
```

Az első `npm run dev` elindítja a beállító varázslót a terminálban. Megkérdezi a nevet, a domaint, az elérhetőséget, a szükséges funkciókat, a márkaszínt és a sarkok formáját, majd ezek szerint átírja a projektet. A márkaszínből teljes, olvasható színrendszert számol világos és sötét módra. Később is futtatható: `npm run setup`.

Az oldal a `http://localhost:4321` címen nyílik meg. Az űrlap beállítás nélkül is kipróbálható: fejlesztés közben a levél a terminálba íródik ki.

Kérdések nélkül, például ügynöknek: `npm run setup -- --answers valasz.json`. A mezők listája a `scripts/setup/apply.mjs` elején van.

### Funkciók ki- és bekapcsolása

`npm run features` egy listát mutat, amelyben szóközzel jelölöd, mi kell:

| Funkció                           | Kikapcsolva                                                                                            |
| --------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Kapcsolati űrlap e-mail-küldéssel | A Kapcsolat oldalon csak az elérhetőségek látszanak. Nincs API és köszönőoldal, Resend-kulcs sem kell. |
| Blog                              | Nincs blog, cikk, RSS és menüpont.                                                                     |
| Angol nyelv                       | Nincs angol oldal és nyelvváltó.                                                                       |
| Design system oldal               | Nincs `/design-system/`. Élesítés előtt érdemes kikapcsolni.                                           |

Kikapcsoláskor semmi nem törlődik, így bármikor visszakapcsolható. A kapcsolók a `src/config/site.json` fájlban vannak, a futó fejlesztői szerver magától követi őket.

### Ami a varázsló után marad

1. `src/i18n/`: a felület és a kezdőlap szövegei.
2. `src/content/`: a mintacikkek törlése, az adatkezelési tájékoztató kitöltése.
3. `public/`: `favicon.svg`, `apple-touch-icon.png` (180×180) és `og.png` (1200×630).
4. Betűtípus, ha másik kell: `astro.config.ts`, `fonts`.
5. `npx @astrojs/upgrade`: frissítés a legújabb Astróra.
6. `npm run check:launch`: felsorolja, mi maradt még mintaadat.

## Parancsok

| Parancs                | Mit csinál                                                                                        |
| ---------------------- | ------------------------------------------------------------------------------------------------- |
| `npm run dev`          | Fejlesztői szerver                                                                                |
| `npm run build`        | Kész oldal a `dist/` mappába                                                                      |
| `npm run preview`      | A kész oldal helyben, az API-val együtt                                                           |
| `npm run setup`        | Beállító varázsló                                                                                 |
| `npm run features`     | Funkciók ki- és bekapcsolása                                                                      |
| `npm run verify`       | Minden ellenőrzés egyben: típusok, szabályok, tesztek, build, linkek, böngészős teszt             |
| `npm run guidance`     | A Google Modern Web Guidance legfrissebb változata, például `npm run guidance -- search "dialog"` |
| `npm run check:launch` | Élesítés előtti lista a kitöltetlen adatokról                                                     |
| `npm run format`       | Kódformázás                                                                                       |

A `verify` minden pull requestnél lefut a GitHubon is. A böngészős teszthez telepített Google Chrome kell.

## Mi hol van

| Hely                       | Tartalom                                                                                     |
| -------------------------- | -------------------------------------------------------------------------------------------- |
| `src/config/site.json`     | Cégadatok, domain, nyitvatartás, bekapcsolt funkciók                                         |
| `src/i18n/`                | Nyelvek, felületi szövegek, az oldalak címe nyelvenként                                      |
| `src/content/`             | Cikkek (`blog/`) és szöveges oldalak (`pages/`), nyelvenként egy mappában                    |
| `src/content.config.ts`    | A tartalom kötelező mezői                                                                    |
| `src/config/pages.ts`      | Az oldal térképe: melyik cím melyik fájlból készül, és melyik kapcsolóhoz tartozik           |
| `src/endpoints/`           | API és RSS                                                                                   |
| `src/pages/`               | Amit nem kell kapcsolni vagy fordítani: 404, robots.txt, saját egyedi fájlok                 |
| `src/views/`               | Az oldalak; minden nyelv ugyanazt a fájlt használja                                          |
| `src/components/ui/`       | Alapelemek: Button, Card, CardGrid, Field, Icon, Notice                                      |
| `src/components/sections/` | Oldalszakaszok: Hero, Section, Split, Steps, Stats, Faq, Gallery, Logos, ContactDetails, Cta |
| `src/components/layout/`   | Fejléc, lábléc, nyelvváltó, morzsamenü                                                       |
| `scripts/setup/`           | A beállító varázsló                                                                          |
| `src/lib/`                 | Logika: tartalom, űrlap, API-válaszok, strukturált adatok, RSS                               |
| `src/styles/`              | Design system                                                                                |

## Komponensek

Minden komponens élőben látható a `/design-system/` oldalon. Astro komponensek, BEM osztálynevekkel, csak a design system tokenjeiből, külön JavaScript nélkül. Egy oldal ezekből épül fel:

```astro
<Hero title={t.title} lead={t.lead} image={photo} alt={t.photoAlt} />
<Section title={t.servicesTitle}>
  <CardGrid>
    {services.map((service) => (
      <Card {...service} />
    ))}
  </CardGrid>
</Section>
<Cta title={t.ctaTitle} href={routes.contact[locale]} label={t.ctaLabel} />
```

## Bővítés

**Új cikk:** egy `.md` vagy `.mdx` fájl a `src/content/blog/<nyelv>/` mappába. A két nyelvi változatot az azonos `translationKey` köti össze.

**Új szöveges oldal** (impresszum, ÁSZF): egy `.md` fájl a `src/content/pages/<nyelv>/` mappába. Magától megkapja a címét, és bekerül a láblécbe.

**Új egyedi oldal:**

1. címek a `src/i18n/routes.ts` fájlba,
2. szövegek a `hu.ts` és az `en.ts` fájlba,
3. a felépítés a `src/views/` mappába,
4. egy sor a `src/config/pages.ts` táblázatába,
5. ha kell a menübe, egy sor a `Header.astro` fájlban.

**Új nyelv:**

1. a nyelvkód és a neve a `src/i18n/config.ts` fájlba,
2. új szótárfájl az `en.ts` mintájára, és felvétele az `i18n/index.ts` fájlba,
3. a címek a `routes.ts` fájlba,
4. a nyelvkód a `src/config/site.json` `languages` listájába.

Ami kimarad, azt az `npm run verify` jelzi.

**Új API-végpont:** a `src/endpoints/contact.ts` a minta, és egy sor kell a `src/config/pages.ts` táblázatába. A fájlban szerepeljen az `export const prerender = false`, a titkokat pedig az `astro.config.ts` `env.schema` részében kell felvenni.

**Új kapcsoló:** a neve a `src/config/site.ts` és `site.json` `features` részébe, a hozzá tartozó oldalak `feature` mezőjébe a `pages.ts`-ben, és egy sor a `scripts/setup/index.mjs` listájába.

## Élesítés Netlify-on

1. A repó összekötése után a `netlify.toml` minden build-beállítást megad.
2. Ha be van kapcsolva az űrlap, a Netlify környezeti változói közé kell: `RESEND_API_KEY`, `CONTACT_FROM`, `CONTACT_TO` (magyarázat: `.env.example`).
3. A `CONTACT_FROM` domainjét előbb hitelesíteni kell a Resendben.

## Jó tudni

- **Oldalváltás:** a böngésző saját view transitionje, nem az Astro `<ClientRouter />` komponense, mert az nem működik együtt a biztonsági szabályokkal (CSP). Ahol a böngésző nem támogatja, az oldal animáció nélkül vált.
- **Külső beágyazás** (térkép, videó, analitika): a domaint fel kell venni az `astro.config.ts` `csp` részébe, különben a böngésző letiltja.
- **Kéretlen üzenetek:** az űrlapot rejtett csapdamező és eredetellenőrzés védi. Kérésszám-korlát nincs benne; ha egy oldal sok kéretlen üzenetet kap, a Netlify felületén érdemes beállítani.
