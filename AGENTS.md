# Astro Starter: szabályok ügynököknek

Újrahasználható Astro 7 alap. A felépítés és a bővítés lépései a `README.md`-ben vannak; ez a fájl csak a betartandó szabályokat tartalmazza.

## Kész munka

- `npm run verify` hibátlanul lefut. Kihagyott vagy gyengített ellenőrzéssel a munka nincs kész.
- Látható változást böngészőben is meg kell nézni 360 px és 1280 px szélességen, világos és sötét módban.

## Kód

- **Belső link** csak az `src/i18n/routes.ts`-ből vagy a `postPath` / `pagePath` függvényből jöhet.
- **Látogatónak szóló szöveg** a szótárban (`src/i18n/hu.ts`, `en.ts`) vagy a `src/content/` alatt van, komponensben nem. Mindkét nyelvet együtt kell módosítani.
- **Stílus:** szín, betűméret, térköz, lekerekítés és időzítés csak tokenből. BEM osztálynevek, a komponens stílusa a saját `<style lang="scss">` blokkjában. Új színpárhoz sor kell a `tests/tokens.test.ts` kontrasztlistájába.
- **Inline `style` attribútum és `transition:name` tilos:** a CSP letiltja őket. Oldalak közötti átúszáshoz a `data-transition` attribútum való.
- **JavaScript** csak ott, ahol HTML és CSS nem elég. UI-keretrendszer nincs a projektben.
- **Kép** az `src/assets/` alá kerül, és az `astro:assets` `<Image>` komponensével jelenik meg.
- **API:** a bemenetet szerveren is ellenőrizni kell, a naplóba személyes adat nem kerülhet, titok csak az `astro:env/server` modulból olvasható.

## Tartalom

- Kitalált ügyfél, vélemény, szám vagy eredmény nem kerülhet az oldalra. Hiányzó adat helyén `[szögletes zárójeles]` jelölés áll, ezt a `check:launch` megtalálja.
