# Astro Starter

Alap minden új Astro oldalhoz: két nyelv, tartalomkezelés, működő kapcsolati űrlap, design system és automatikus ellenőrzés. Astro 7, TypeScript, SCSS, Netlify.

## Indítás

Node 22 kell hozzá (22.23.4 vagy újabb).

```sh
npm install
npm run dev
```

Az oldal a `http://localhost:4321` címen nyílik meg. Az űrlap beállítás nélkül is kipróbálható: fejlesztés közben a levél a terminálba íródik ki.

## Új projekt a sablonból

1. `src/config/site.ts`: név, domain, elérhetőség, világos vagy sötét mód.
2. `src/styles/base/_tokens.scss`: színek, térközök, betűméretek. A betűtípus az `astro.config.ts` `fonts` részében cserélhető. Az eredmény egyben a `/design-system/` oldalon látszik.
3. `src/i18n/hu.ts` és `en.ts`: a felület szövegei.
4. `src/content/`: a mintacikkek törlése, az adatkezelési tájékoztató kitöltése.
5. `public/`: `favicon.svg`, `apple-touch-icon.png` (180×180) és `og.png` (1200×630).
6. `npm run check:launch`: felsorolja, mi maradt még mintaadat.

## Parancsok

| Parancs                | Mit csinál                                                                 |
| ---------------------- | -------------------------------------------------------------------------- |
| `npm run dev`          | Fejlesztői szerver                                                         |
| `npm run build`        | Kész oldal a `dist/` mappába                                               |
| `npm run preview`      | A kész oldal helyben, az API-val együtt                                    |
| `npm run verify`       | Minden ellenőrzés egyben: típusok, stílusszabályok, tesztek, build, linkek |
| `npm run check:launch` | Élesítés előtti lista a kitöltetlen adatokról                              |
| `npm run format`       | Kódformázás                                                                |

A `verify` minden pull requestnél lefut a GitHubon is.

## Mi hol van

| Hely                    | Tartalom                                                                  |
| ----------------------- | ------------------------------------------------------------------------- |
| `src/config/site.ts`    | Cégadatok és domain                                                       |
| `src/i18n/`             | Nyelvek, felületi szövegek, az oldalak címe nyelvenként                   |
| `src/content/`          | Cikkek (`blog/`) és szöveges oldalak (`pages/`), nyelvenként egy mappában |
| `src/content.config.ts` | A tartalom kötelező mezői                                                 |
| `src/pages/`            | Vékony útvonalfájlok és az API (`api/`)                                   |
| `src/views/`            | Az oldalak felépítése, minden nyelv ugyanazt használja                    |
| `src/components/`       | Komponensek                                                               |
| `src/lib/`              | Logika: tartalom, űrlap, API-válaszok, strukturált adatok, RSS            |
| `src/styles/`           | Design system                                                             |

## Bővítés

**Új cikk:** egy `.md` vagy `.mdx` fájl a `src/content/blog/<nyelv>/` mappába. A két nyelvi változatot az azonos `translationKey` köti össze.

**Új szöveges oldal** (impresszum, ÁSZF): egy `.md` fájl a `src/content/pages/<nyelv>/` mappába. Magától megkapja a címét, és bekerül a láblécbe.

**Új egyedi oldal:**

1. címek a `src/i18n/routes.ts` fájlba,
2. szövegek a `hu.ts` és az `en.ts` fájlba,
3. a felépítés a `src/views/` mappába,
4. nyelvenként egy útvonalfájl a `src/pages/` alá, a meglévők mintájára,
5. ha kell a menübe, egy sor a `Header.astro` fájlban.

**Új nyelv:**

1. a nyelvkód és a neve a `src/i18n/config.ts` fájlba,
2. új szótárfájl az `en.ts` mintájára, és felvétele az `i18n/index.ts` fájlba,
3. a címek a `routes.ts` fájlba,
4. a `src/pages/en/` mappa másolata az új nyelvkóddal.

Ami kimarad, azt az `npm run verify` jelzi.

**Egynyelvű oldal:** vedd ki az `en` sort a `config.ts`, az `index.ts` és a `routes.ts` fájlból, majd töröld a `src/pages/en/`, a `src/content/*/en/` mappát és az `en.ts` fájlt. A nyelvváltó magától eltűnik.

**Új API-végpont:** a `src/pages/api/contact.ts` a minta. Kell bele a `export const prerender = false`, a titkokat pedig az `astro.config.ts` `env.schema` részében kell felvenni.

## Élesítés Netlify-on

1. A repó összekötése után a `netlify.toml` minden build-beállítást megad.
2. A Netlify környezeti változói közé kell: `RESEND_API_KEY`, `CONTACT_FROM`, `CONTACT_TO` (magyarázat: `.env.example`).
3. A `CONTACT_FROM` domainjét előbb hitelesíteni kell a Resendben.

## Jó tudni

- **Oldalváltás:** a böngésző saját view transitionje, nem az Astro `<ClientRouter />` komponense, mert az nem működik együtt a biztonsági szabályokkal (CSP). Ahol a böngésző nem támogatja, az oldal animáció nélkül vált.
- **Külső beágyazás** (térkép, videó, analitika): a domaint fel kell venni az `astro.config.ts` `csp` részébe, különben a böngésző letiltja.
- **Kéretlen üzenetek:** az űrlapot rejtett csapdamező és eredetellenőrzés védi. Kérésszám-korlát nincs benne; ha egy oldal sok kéretlen üzenetet kap, a Netlify felületén érdemes beállítani.
