/** Az AGENTS.md gépiesen ellenőrizhető szabályai a forráskódon. Az npm run lint része. */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/** @type {[RegExp, string][]} */
const rules = [
  [/<img[\s>]/, 'Sima <img> helyett az astro:assets <Image> vagy <Picture> komponense kell.'],
  [/\sstyle=["{]/, 'Inline style tilos, a CSP letiltja. Osztály és token kell.'],
  [/transition:(name|animate)=/, 'Astro transition direktíva helyett data-transition kell (_transitions.scss).'],
  [/<ClientRouter/, 'A <ClientRouter /> nem működik a CSP-vel, a natív view transition be van állítva.'],
  [
    /\shref=["'{`]*\/(?!\/|favicon|apple-touch|rss)[a-z]/,
    'Beégetett belső link: a routes.ts-ből vagy a postPath / pagePath függvényből vedd.',
  ],
  [
    /\sset:html=\{(?!serializeSchema|rules)/,
    'A set:html ellenőrizetlen HTML-t tehet az oldalra. Szövegként írd ki, vagy vedd fel ide kivételként.',
  ],
];

const problems = [];
for (const entry of readdirSync('src', { recursive: true, withFileTypes: true })) {
  if (!entry.isFile() || !entry.name.endsWith('.astro')) continue;
  const file = join(entry.parentPath, entry.name);
  // A megjegyzések és a stílusok kimaradnak, a sorszám megmarad.
  const blank = (/** @type {string} */ text) => text.replace(/[^\n]/g, ' ');
  const source = readFileSync(file, 'utf8')
    .replace(/<style[\s\S]*?<\/style>/g, blank)
    .replace(/\/\*[\s\S]*?\*\//g, blank)
    .replace(/^\s*\/\/.*$/gm, blank);
  source.split('\n').forEach((line, index) => {
    // A sor eleji szóköz a külön sorba tört attribútumot is megtalálja.
    for (const [pattern, message] of rules)
      if (pattern.test(` ${line}`)) problems.push(`${file}:${index + 1} ${message}`);
  });
}

if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exit(1);
}
