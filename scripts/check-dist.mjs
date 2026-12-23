/**
 * Az elkészült oldal ellenőrzése (dist/): belső linkek, hreflang-párok, kötelező fejlécadatok.
 * A --launch kapcsolóval azt is felsorolja, mi maradt még mintaadat élesítés előtt.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { PLACEHOLDER } from './setup/images.mjs';

const DIST = 'dist';
const MAX_IMAGE_KB = 400;
const launch = process.argv.includes('--launch');
const problems = [];

const files = readdirSync(DIST, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile() && entry.name.endsWith('.html'))
  .map((entry) => join(entry.parentPath, entry.name));

const pages = new Map(
  files.map((file) => [
    '/' +
      relative(DIST, file)
        .replaceAll('\\', '/')
        .replace(/index\.html$/, ''),
    readFileSync(file, 'utf8'),
  ]),
);

const attr = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
const tags = (html, name) => html.match(new RegExp(`<${name}\\s[^>]*>`, 'g')) ?? [];
const idsOf = (html) => new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]));
const alternatesOf = (html) =>
  tags(html, 'link').filter((tag) => attr(tag, 'rel') === 'alternate' && attr(tag, 'hreflang') !== undefined);

for (const [path, html] of pages) {
  const report = (message) => problems.push(`${path}: ${message}`);

  if (!/<html[^>]*\slang="/.test(html)) report('hiányzik a lang attribútum');
  if (!/<title>[^<]+<\/title>/.test(html)) report('hiányzik a title');
  if (!/<meta name="description" content="[^"]+"/.test(html)) report('hiányzik a leírás (description)');
  const headings = tags(html.replaceAll('<h1>', '<h1 >'), 'h1').length;
  if (headings !== 1) report(`pontosan egy h1 kell, most ${headings} van`);

  for (const tag of [...tags(html, 'a'), ...tags(html, 'link'), ...tags(html, 'img')]) {
    const target = attr(tag, 'href') ?? attr(tag, 'src');
    if (!target || !/^[/#](?!\/)/.test(target)) continue;
    const [file, hash] = target.split('#');
    const targetPath = decodeURIComponent(file.split('?')[0]) || path;
    const page = pages.get(targetPath);
    if (!page && !(targetPath !== '/' && !targetPath.endsWith('/') && existsSync(join(DIST, targetPath)))) {
      report(`törött link: ${target}`);
    } else if (hash && page && !idsOf(page).has(decodeURIComponent(hash))) {
      report(`nincs ilyen horgony: ${target}`);
    }
  }

  for (const tag of alternatesOf(html)) {
    const target = new URL(attr(tag, 'href')).pathname;
    const other = pages.get(target);
    if (!other) report(`a hreflang nem létező oldalra mutat: ${target}`);
    else if (!alternatesOf(other).some((back) => new URL(attr(back, 'href')).pathname === path)) {
      report(`a hreflang nem kölcsönös: ${target}`);
    }
  }
}

for (const { path, img } of [...pages].flatMap(([path, html]) => tags(html, 'img').map((img) => ({ path, img })))) {
  if (!/\salt(=|\s|>)/.test(img)) problems.push(`${path}: kép alt szöveg nélkül`);
  if (!attr(img, 'width') || !attr(img, 'height'))
    problems.push(`${path}: kép méret nélkül, betöltéskor ugrana az oldal`);
}

for (const entry of readdirSync(DIST, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile() || !/\.(png|jpe?g|webp|avif|gif)$/i.test(entry.name)) continue;
  const file = join(entry.parentPath, entry.name);
  const size = Math.round(statSync(file).size / 1024);
  if (size > MAX_IMAGE_KB) problems.push(`${file}: túl nagy kép (${size} kB, legfeljebb ${MAX_IMAGE_KB} kB lehet)`);
}

if (launch) {
  if (pages.get('/')?.includes('https://example.com')) problems.push('src/config/site.json: az url még example.com');
  if (/content="Astro Starter"/.test(pages.get('/') ?? ''))
    problems.push('src/config/site.json: a name még Astro Starter');
  for (const [path, html] of pages) {
    const text = html.replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ');
    if (/\[[^\]\n]+\]/.test(text)) problems.push(`${path}: kitöltetlen [szögletes zárójeles] rész`);
    if (/Ez egy mintacikk|This is a sample article/.test(text)) problems.push(`${path}: mintacikk`);
  }
  for (const file of ['og.png', 'apple-touch-icon.png', 'favicon.svg']) {
    if (readFileSync(join('public', file)).includes(PLACEHOLDER)) problems.push(`public/${file}: még helykitöltő kép`);
  }
  if (/<h1[^>]*>\s*(Kész alap az új Astro oldaladhoz|A ready base)/.test(pages.get('/') ?? '')) {
    problems.push('/: a kezdőlap még a sablon szövege');
  }
  const { features, organization } = JSON.parse(readFileSync('src/config/site.json', 'utf8'));
  if (features.designSystem) problems.push('/design-system/: élesben nem kell, kikapcsolható: npm run features');
  if (features.contactForm) {
    if (existsSync('.env')) process.loadEnvFile('.env');
    for (const key of ['RESEND_API_KEY', 'CONTACT_FROM', 'CONTACT_TO']) {
      if (!process.env[key])
        problems.push(`${key}: itt nincs beállítva; élesben a Netlify környezeti változói közé kell`);
    }
  } else {
    if (!organization.email && !organization.phone) {
      problems.push('src/config/site.json: nincs űrlap, e-mail-cím és telefonszám sem, így a Kapcsolat oldal üres');
    }
    for (const [path, html] of pages) {
      if (/Resend/.test(html)) problems.push(`${path}: az űrlap ki van kapcsolva, de a szöveg még említi a Resendet`);
    }
  }
}

if (problems.length > 0) {
  console.error(`${problems.length} javítandó:\n${problems.map((problem) => `- ${problem}`).join('\n')}`);
  process.exit(1);
}
console.log(`Rendben: ${pages.size} oldal ellenőrizve.`);
