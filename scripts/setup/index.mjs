/**
 * Beállító varázsló.
 *   npm run setup                          kérdésekkel
 *   npm run setup -- --answers valasz.json kérdések nélkül (ügynöknek, CI-nek)
 *   --if-needed                            az npm run dev hívja: csak friss projektben, terminálban kérdez
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import * as p from '@clack/prompts';
import { applySetup, readState } from './apply.mjs';

const root = process.cwd();
const SKIP_FILE = '.setup-skipped';
const args = process.argv.slice(2);
const state = readState(root);
const fresh = state.site.name === 'Astro Starter';

const answersFile = args.includes('--answers') ? args[args.indexOf('--answers') + 1] : undefined;
if (answersFile) {
  await applySetup(root, JSON.parse(readFileSync(answersFile, 'utf8')));
  console.log('A beállítás kész.');
  process.exit(0);
}

const automatic = args.includes('--if-needed');
const interactive = process.stdin.isTTY && process.stdout.isTTY && !process.env.CI;
if (automatic && (!interactive || !fresh || existsSync(SKIP_FILE))) process.exit(0);
if (!interactive) {
  console.error('A varázslóhoz terminál kell. Kérdések nélkül: npm run setup -- --answers valasz.json');
  process.exit(1);
}

const stop = () => {
  p.cancel('Kiléptél, semmi nem változott. Később: npm run setup');
  process.exit(0);
};
/** Ctrl+C esetén kilép, mielőtt bármi megváltozna. @template T @param {Promise<T | symbol>} prompt @returns {Promise<T>} */
const ask = async (prompt) => {
  const value = await prompt;
  if (p.isCancel(value)) stop();
  return /** @type {T} */ (value);
};
const optional = async (/** @type {string} */ message, /** @type {string} */ initialValue, validate = undefined) =>
  ((await ask(p.text({ message: `${message} (üresen hagyható)`, initialValue, validate }))) ?? '').trim();

p.intro('Új oldal beállítása');

if (automatic) {
  const start = await ask(
    p.select({
      message: 'Ez még a beállítatlan sablon. Beállítod most? Két perc.',
      options: [
        { value: 'now', label: 'Igen, kezdjük' },
        { value: 'later', label: 'Később', hint: 'a következő indításkor újra megkérdezem' },
        { value: 'never', label: 'Ne kérdezd többet', hint: 'bármikor indítható: npm run setup' },
      ],
    }),
  );
  if (start === 'never') writeFileSync(SKIP_FILE, '');
  if (start !== 'now') {
    p.outro('Rendben, indul a fejlesztői szerver.');
    process.exit(0);
  }
}

const { organization } = state.site;

const name = (
  await ask(
    p.text({
      message: 'Az oldal vagy cég neve',
      initialValue: fresh ? '' : state.site.name,
      validate: (value) => (value?.trim() ? undefined : 'A név kötelező.'),
    }),
  )
).trim();

const domain = await ask(
  p.text({
    message: 'Domain',
    placeholder: 'pelda.hu',
    initialValue: fresh ? '' : state.site.url.replace('https://', ''),
    validate: (value) =>
      !value || /^(https?:\/\/)?([\w-]+\.)+[a-z]{2,}\/?$/i.test(value.trim())
        ? undefined
        : 'Így add meg: pelda.hu. Ha még nincs, hagyd üresen.',
  }),
);
const host = (domain ?? '')
  .trim()
  .replace(/^https?:\/\//, '')
  .replace(/\/$/, '');

const organizationType = await ask(
  p.select({
    message: 'Milyen vállalkozás?',
    initialValue: organization.type,
    options: [
      { value: 'Organization', label: 'Cég vagy szervezet, általános' },
      { value: 'LocalBusiness', label: 'Helyi vállalkozás', hint: 'üzlet, műhely, szolgáltató' },
      { value: 'LodgingBusiness', label: 'Szálláshely' },
      { value: 'LegalService', label: 'Ügyvédi iroda' },
      { value: 'Restaurant', label: 'Étterem, kávézó' },
      { value: 'Person', label: 'Magánszemély, portfólió' },
    ],
  }),
);

const email = await optional('E-mail-cím', organization.email, (/** @type {string | undefined} */ value) =>
  !value?.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? undefined : 'Ez nem e-mail-cím.',
);
const phone = await optional('Telefonszám', organization.phone);
const city = await optional('Település', organization.city);
const postalCode = city ? await optional('Irányítószám', organization.postalCode) : '';
const street = city ? await optional('Utca, házszám', organization.street) : '';

const english = state.hasEnglish
  ? await ask(
      p.select({
        message: 'Nyelvek',
        initialValue: true,
        options: [
          { value: true, label: 'Magyar és angol' },
          { value: false, label: 'Csak magyar', hint: 'az angol fájlok törlődnek' },
        ],
      }),
    )
  : false;

const blog = state.hasBlog
  ? await ask(p.confirm({ message: 'Kell blog?', active: 'Igen', inactive: 'Nem', initialValue: true }))
  : false;

const colorScheme = await ask(
  p.select({
    message: 'Világos vagy sötét?',
    initialValue: state.site.colorScheme,
    options: [
      { value: 'light dark', label: 'Mindkettő', hint: 'a látogató rendszerbeállítását követi' },
      { value: 'light', label: 'Mindig világos' },
      { value: 'dark', label: 'Mindig sötét' },
    ],
  }),
);

const brand = await optional('Márkaszín, például #0f766e', '', (/** @type {string | undefined} */ value) =>
  !value?.trim() || /^#?[0-9a-f]{6}$/i.test(value.trim()) ? undefined : 'Hatjegyű színkód kell, például #0f766e.',
);

const corners = await ask(
  p.select({
    message: 'Sarkok',
    initialValue: /** @type {'sharp' | 'soft' | 'round'} */ ('soft'),
    options: [
      { value: 'sharp', label: 'Szögletes' },
      { value: 'soft', label: 'Enyhén lekerekített' },
      { value: 'round', label: 'Erősen lekerekített' },
    ],
  }),
);

p.note(
  [
    `Név: ${name}`,
    `Domain: ${host || 'még nincs'}`,
    `Nyelvek: ${english ? 'magyar és angol' : 'magyar'}`,
    `Blog: ${blog ? 'igen' : 'nem'}`,
    `Márkaszín: ${brand || 'marad a mostani'}`,
  ].join('\n'),
  'Összegzés',
);
const removes = [state.hasEnglish && !english && 'az angol', state.hasBlog && !blog && 'a blogos'].filter(Boolean);
const message = removes.length > 0 ? `Mehet? Ez törli ${removes.join(' és ')} fájlokat.` : 'Mehet?';
if (!(await ask(p.confirm({ message, active: 'Igen', inactive: 'Nem' })))) stop();

await applySetup(root, {
  name,
  url: host ? `https://${host}` : 'https://example.com',
  colorScheme,
  organizationType,
  email,
  phone,
  postalCode,
  city,
  street,
  english,
  blog,
  ...(brand && { brand: brand.startsWith('#') ? brand : `#${brand}` }),
  corners,
});

p.outro(
  'Kész. Az eredmény a /design-system/ oldalon látszik, a hátralévő teendőket az npm run check:launch sorolja fel.',
);
