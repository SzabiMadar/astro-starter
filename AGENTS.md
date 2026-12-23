# Astro Starter: szabályok ügynököknek

Astro 7 oldal újrahasználható alapból. A felépítés és a bővítés lépései a `README.md`-ben vannak; ez a fájl csak a betartandó szabályokat tartalmazza.

## Munka előtt

- **Modern Web Guidance:** új vagy átalakított felülethez (HTML, CSS, kliensoldali JavaScript) először keresd meg a Google ajánlását, és aszerint dolgozz. A parancs mindig a legfrissebb kiadást tölti le, ezért a csomagot ne telepítsd a projektbe, és ne rögzítsd a verzióját:
  1. `npm run guidance -- search "<feladat angolul>"`
  2. `npm run guidance -- retrieve <id>`, és olvasd végig a kapott útmutatót
  3. kész munka után: `npm run guidance -- legacy-scan src`. Ez csak az útmutatók egy részét ellenőrzi, az első két lépést nem váltja ki.
- Ha az ajánlás ellentmond ennek a fájlnak, ez a fájl az erősebb. A csak új böngészőkben működő megoldáshoz működő tartalék kell.
- **Astro:** a projekt verziójához tartozó dokumentációból dolgozz, ne emlékezetből (`astro-docs` MCP a `.mcp.json`-ban, vagy docs.astro.build).
- Ha valamelyik forrás nem érhető el, folytasd a munkát, és a végén írd le, mi maradt ellenőrizetlen.

## Kész munka

- `npm run verify` hibátlanul lefut. Kihagyott vagy gyengített ellenőrzéssel a munka nincs kész.
- Látható változást böngészőben is meg kell nézni 360 px és 1280 px szélességen, világos és sötét módban.

## Komponensek

- **Előbb a meglévőt használd:** `src/components/ui/`, `sections/`, `layout/`; mind látható a `/design-system/` oldalon. Kis eltéréshez új tulajdonság vagy `--valtozat` kell, nem másolat.
- **Új komponens** Astro komponens, típusos `Props`-szal. Bekerül a `/design-system/` oldalra is.
- **BEM:** egy komponens egy blokk (`.card`, `.card__title`, `.card--bordered`), a stílus a saját `<style lang="scss">` blokkjában.
- **Design system:** szín, betűméret, térköz, lekerekítés és időzítés csak tokenből (`_tokens.scss`). Új színpárhoz sor kell a `contrastRules` listába (`scripts/setup/palette.mjs`).
- **JavaScript** csak ott, ahol HTML és CSS nem elég. UI-keretrendszer nincs a projektben.
- **Inline `style` attribútum, `<ClientRouter />` és `transition:name` tilos:** a CSP-vel nem működnek. Oldalak közötti átúszáshoz a `data-transition` attribútum való.

## Képek

- A kép az `src/assets/` alá kerül, tartalomfájlból az `image()` séma hivatkozik rá. A `public/` csak a favicon, az Apple-ikon és a megosztási kép helye.
- Megjelenítés az `astro:assets` `<Image>` komponensével. `<Picture>` akkor kell, ha több formátum vagy eltérő kivágás szükséges. Sima `<img>` nincs.
- Az oldal tetején lévő legnagyobb kép kap `priority` tulajdonságot, oldalanként egy. A többi alapból később töltődik.
- Az `alt` azt írja le, amit a kép az olvasónak mond. Díszítőképnél `alt=""`.

## Szöveg, link, adat

- **Belső link** csak az `src/i18n/routes.ts`-ből vagy a `postPath` / `pagePath` függvényből jöhet.
- **Látogatónak szóló szöveg** a szótárban (`src/i18n/`) vagy a `src/content/` alatt van, komponensben nem. Minden nyelvet együtt kell módosítani.
- **Cégadat és kapcsoló** egyetlen helye a `src/config/site.json`. Új oldal egy sor a `src/config/pages.ts`-ben.
- **Kapcsolható funkció** (`site.features`): ami hozzá linkel vagy belőle mutat valamit, az legyen feltételhez kötve. Kikapcsolt funkció fájljait ne töröld. Változtatás után a `verify` ki- és bekapcsolt állapotban is fusson le.
- Kitalált ügyfél, vélemény, szám vagy eredmény nem kerülhet az oldalra. Hiányzó adat helyén `[szögletes zárójeles]` jelölés áll, ezt a `check:launch` megtalálja.
- **API:** a bemenetet szerveren is ellenőrizni kell, a naplóba személyes adat nem kerülhet, titok csak az `astro:env/server` modulból olvasható.
