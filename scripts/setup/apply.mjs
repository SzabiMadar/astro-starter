import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { format } from 'prettier';
import { writePlaceholderImages } from './images.mjs';
import { buildPalette, writeColors } from './palette.mjs';

/**
 * Minden mező elhagyható: ami nincs megadva, az nem változik.
 * @typedef {object} Answers
 * @property {string} [name]
 * @property {string} [url]
 * @property {'light dark' | 'light' | 'dark'} [colorScheme]
 * @property {string[]} [languages] például ["hu", "en"]
 * @property {{ blog?: boolean, contactForm?: boolean, designSystem?: boolean }} [features]
 * @property {{ type?: string, email?: string, phone?: string, postalCode?: string, city?: string, street?: string }} [organization]
 * @property {string} [brand] márkaszín, például #1b3aa8
 * @property {keyof typeof corners} [corners]
 */

export const corners = {
  sharp: { sm: '0', md: '0' },
  soft: { sm: '4px', md: '8px' },
  round: { sm: '12px', md: '24px' },
};

const SITE = 'src/config/site.json';

/** @param {string} root */
export const readSite = (root) => JSON.parse(readFileSync(join(root, SITE), 'utf8'));

/** @param {string} root @param {Answers} answers */
export async function applySetup(root, answers) {
  const path = (/** @type {string} */ file) => join(root, file);
  const read = (/** @type {string} */ file) => readFileSync(path(file), 'utf8');
  const write = (/** @type {string} */ file, /** @type {string} */ text) => writeFileSync(path(file), text);

  const { brand, corners: cornerStyle, features, organization, ...rest } = answers;
  const site = readSite(root);
  Object.assign(site, rest);
  Object.assign(site.features, features);
  Object.assign(site.organization, organization);
  write(SITE, await format(JSON.stringify(site), { parser: 'json', printWidth: 120 }));

  const slug = (answers.name ?? '')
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
  if (cornerStyle) {
    const { sm, md } = corners[cornerStyle];
    write(
      tokens,
      read(tokens)
        .replace(/--radius-sm: [^;]+;/, `--radius-sm: ${sm};`)
        .replace(/--radius-md: [^;]+;/, `--radius-md: ${md};`),
    );
  }
  if (brand) {
    const palette = buildPalette(brand.toLowerCase());
    write(tokens, writeColors(read(tokens), palette));
    await writePlaceholderImages(root, palette.brand.light, palette['on-brand'].light);
  }
}
