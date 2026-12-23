import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

/** Ezt a jelet keresi a check:launch, hogy a helykitöltő kép ne kerüljön élesbe. */
export const PLACEHOLDER = 'astro-starter-placeholder';

/**
 * Helykitöltő favicon, Apple-ikon és megosztási kép a márka színeivel.
 * @param {string} root @param {string} brand @param {string} ink
 */
export async function writePlaceholderImages(root, brand, ink) {
  const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><!-- ${PLACEHOLDER} --><path fill="${brand}" d="M0 0h32v32H0z"/><path fill="none" stroke="${ink}" stroke-width="2" d="M7 7h18v18H7zM7 13h18M16 13v12"/></svg>\n`;
  const share = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><path fill="${brand}" d="M0 0h1200v630H0z"/><path fill="none" stroke="${ink}" stroke-width="4" d="M300 90h600v450H300zM300 170h600M300 400h600M600 400v140"/><path fill="${ink}" d="M350 220h330v34H350zM350 274h230v34H350zM350 332h150v34H350z"/></svg>`;
  const exif = { IFD0: { ImageDescription: PLACEHOLDER } };
  const file = (/** @type {string} */ name) => join(root, 'public', name);

  writeFileSync(file('favicon.svg'), icon);
  await sharp(Buffer.from(icon), { density: 600 })
    .resize(180, 180)
    .withExif(exif)
    .png()
    .toFile(file('apple-touch-icon.png'));
  await sharp(Buffer.from(share)).withExif(exif).png({ palette: true }).toFile(file('og.png'));
}
