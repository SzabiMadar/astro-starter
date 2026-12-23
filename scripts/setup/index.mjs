/**
 * Beállító varázsló.
 *   npm run setup                          minden kérdéssel
 *   npm run features                       csak a kapcsolók: nyelvek, blog, e-mail-küldés
 *   npm run setup -- --answers valasz.json kérdések nélkül (ügynöknek, CI-nek)
 *   --if-needed                            az npm run dev hívja: csak friss projektben, terminálban kérdez
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import * as p from '@clack/prompts';
import { applySetup, readSite } from './apply.mjs';

const root = process.cwd();
const SKIP_FILE = '.setup-skipped';
const args = process.argv.slice(2);
const site = readSite(root);
const fresh = site.name === 'Astro Starter';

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

/** A kapcsolható részek egy listában. A kikapcsolt rész fájljai megmaradnak, ezért bármikor visszakapcsolható. */
const askFeatures = async () => {
  const selected = await ask(
    p.multiselect({
      message: 'Mi kell ebbe a projektbe? (szóköz: ki- és bekapcsolás, Enter: tovább)',
      required: false,
      initialValues: [
        ...(site.languages.includes('en') ? ['en'] : []),
        ...Object.keys(site.features).filter((key) => site.features[key]),
      ],
      options: [
        { value: 'contactForm', label: 'Kapcsolati űrlap e-mail-küldéssel', hint: 'Resend-fiók kell hozzá' },
        { value: 'blog', label: 'Blog', hint: 'cikkek és RSS' },
        { value: 'en', label: 'Angol nyelv' },
        { value: 'designSystem', label: 'Design system oldal', hint: 'élesítés előtt érdemes kikapcsolni' },
      ],
    }),
  );
  const languages = site.languages.filter((/** @type {string} */ language) => language !== 'en');
  return {
    languages: selected.includes('en') ? [...languages, 'en'] : languages,
    features: Object.fromEntries(Object.keys(site.features).map((key) => [key, selected.includes(key)])),
  };
};

if (args.includes('--features')) {
  p.intro('Funkciók ki- és bekapcsolása');
  await applySetup(root, await askFeatures());
  p.outro('Kész. A futó fejlesztői szerver magától újraindul.');
  process.exit(0);
}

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

const { organization } = site;

const name = (
  await ask(
    p.text({
      message: 'Az oldal vagy cég neve',
      initialValue: fresh ? '' : site.name,
      validate: (value) => (value?.trim() ? undefined : 'A név kötelező.'),
    }),
  )
).trim();

const domain = await ask(
  p.text({
    message: 'Domain',
    placeholder: 'pelda.hu',
    initialValue: fresh ? '' : site.url.replace('https://', ''),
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

const { languages, features } = await askFeatures();

const colorScheme = await ask(
  p.select({
    message: 'Világos vagy sötét?',
    initialValue: site.colorScheme,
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
    `Nyelvek: ${languages.join(', ')}`,
    `E-mail-küldés: ${features.contactForm ? 'igen' : 'nem'}`,
    `Blog: ${features.blog ? 'igen' : 'nem'}`,
    `Márkaszín: ${brand || 'marad a mostani'}`,
  ].join('\n'),
  'Összegzés',
);
if (!(await ask(p.confirm({ message: 'Mehet?', active: 'Igen', inactive: 'Nem' })))) stop();

await applySetup(root, {
  name,
  url: host ? `https://${host}` : 'https://example.com',
  colorScheme,
  languages,
  features,
  organization: { type: organizationType, email, phone, postalCode, city, street },
  ...(brand && { brand: brand.startsWith('#') ? brand : `#${brand}` }),
  corners,
});

p.outro('Kész. Funkciók ki- és bekapcsolása később: npm run features. Hátralévő teendők: npm run check:launch.');
