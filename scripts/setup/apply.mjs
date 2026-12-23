import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { writePlaceholderImages } from './images.mjs';
import { buildPalette, readColors, writeColors } from './palette.mjs';

/**
 * @typedef {object} Answers
 * @property {string} name
 * @property {string} url
 * @property {'light dark' | 'light' | 'dark'} colorScheme
 * @property {string} organizationType
 * @property {string} [email]
 * @property {string} [phone]
 * @property {string} [postalCode]
 * @property {string} [city]
 * @property {string} [street]
 * @property {boolean} english legyen-e angol változat
 * @property {boolean} blog
 * @property {string} [brand] márkaszín, például #1b3aa8; üresen a mostani színek maradnak
 * @property {keyof typeof corners} [corners]
 */

export const corners = {
  sharp: { sm: '0', md: '0' },
  soft: { sm: '4px', md: '8px' },
  round: { sm: '12px', md: '24px' },
};

/** A projekt mostani állapota: ebből tudja a varázsló, mit kérdezzen meg. @param {string} root */
export const readState = (root) => ({
  site: JSON.parse(readFileSync(join(root, 'src/config/site.json'), 'utf8')),
  hasEnglish: existsSync(join(root, 'src/i18n/en.ts')),
  hasBlog: existsSync(join(root, 'src/pages/blog')),
});

/** @param {string} root @param {Answers} answers */
export async function applySetup(root, answers) {
  const path = (/** @type {string} */ file) => join(root, file);
  const read = (/** @type {string} */ file) => readFileSync(path(file), 'utf8');
  const write = (/** @type {string} */ file, /** @type {string} */ text) => writeFileSync(path(file), text);
  const remove = (/** @type {string} */ file) => rmSync(path(file), { recursive: true, force: true });

  /** Pontosan egyszer előforduló részt cserél; ha a fájl időközben átalakult, inkább hibát jelez. */
  const replace = (/** @type {string} */ file, /** @type {[string | RegExp, string][]} */ pairs) => {
    let text = read(file);
    for (const [from, to] of pairs) {
      const next = text.replace(from, to);
      if (next === text) throw new Error(`${file}: nem található ez a rész: ${from}. A fájl kézzel módosult.`);
      text = next;
    }
    write(file, text);
  };

  const state = readState(root);

  const { site } = state;
  Object.assign(site, { name: answers.name, url: answers.url, colorScheme: answers.colorScheme });
  site.features.blog = answers.blog && state.hasBlog;
  site.organization.type = answers.organizationType;
  for (const key of /** @type {const} */ (['email', 'phone', 'postalCode', 'city', 'street'])) {
    if (answers[key] !== undefined) site.organization[key] = answers[key];
  }
  write('src/config/site.json', `${JSON.stringify(site, null, 2)}\n`);

  const slug = answers.name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  for (const file of ['package.json', 'package-lock.json']) {
    if (!slug || !existsSync(path(file))) continue;
    const data = JSON.parse(read(file));
    data.name = slug;
    if (data.packages?.['']) data.packages[''].name = slug;
    write(file, `${JSON.stringify(data, null, 2)}\n`);
  }

  const tokens = 'src/styles/base/_tokens.scss';
  if (answers.corners) {
    const { sm, md } = corners[answers.corners];
    write(
      tokens,
      read(tokens)
        .replace(/--radius-sm: [^;]+;/, `--radius-sm: ${sm};`)
        .replace(/--radius-md: [^;]+;/, `--radius-md: ${md};`),
    );
  }
  if (answers.brand) {
    const scss = read(tokens);
    const palette = buildPalette(answers.brand.toLowerCase(), readColors(scss));
    write(tokens, writeColors(scss, palette));
    await writePlaceholderImages(root, palette.brand.light, palette['on-brand'].light);
  }

  if (!answers.blog && state.hasBlog) {
    for (const base of ['src/pages', 'src/pages/en']) {
      remove(`${base}/blog`);
      remove(`${base}/rss.xml.ts`);
    }
    for (const locale of readdirSync(path('src/content/blog'))) {
      for (const file of readdirSync(path(`src/content/blog/${locale}`))) {
        if (/\.mdx?$/.test(file)) remove(`src/content/blog/${locale}/${file}`);
      }
      write(`src/content/blog/${locale}/.gitkeep`, '');
    }
  }

  if (!answers.english && state.hasEnglish) {
    replace('src/i18n/config.ts', [
      ["['hu', 'en']", "['hu']"],
      [/^ {2}en: \{.*\},\n/m, ''],
    ]);
    replace('src/i18n/index.ts', [
      ["import en from './en';\n", ''],
      ['{ hu, en }', '{ hu }'],
    ]);
    replace('src/i18n/routes.ts', [[/, en: '[^']*'/g, '']]);
    for (const file of ['src/i18n/en.ts', 'src/pages/en', 'src/content/blog/en', 'src/content/pages/en']) remove(file);
  }
}
