/** A design system őre: szín, betűméret, térköz és időzítés csak tokenből jöhet (src/styles/base/_tokens.scss). */
/** @type {import('stylelint').Config} */
export default {
  plugins: ['stylelint-scss'],
  customSyntax: 'postcss-scss',
  overrides: [{ files: ['**/*.astro'], customSyntax: 'postcss-html' }],
  ignoreFiles: ['src/styles/base/_tokens.scss'],
  rules: {
    'color-no-hex': [true, { message: 'Nyers szín helyett tokent használj, például var(--accent).' }],
    'color-named': 'never',
    'function-disallowed-list': [
      ['rgb', 'rgba', 'hsl', 'hsla', 'oklch'],
      { message: 'Nyers szín helyett tokent használj.' },
    ],
    'declaration-property-unit-disallowed-list': [
      {
        '/^(margin|padding|gap|row-gap|column-gap)/': ['px', 'rem'],
        '/^(font-size|border-radius)$/': ['px', 'rem'],
        '/^(transition|animation)/': ['s', 'ms'],
      },
      { message: 'Nyers érték helyett tokent használj (--space-*, --fs-*, --radius-*, --dur-*).' },
    ],
    'selector-class-pattern': [
      '^[a-z][a-z0-9]*(-[a-z0-9]+)*(__[a-z0-9]+(-[a-z0-9]+)*)?(--[a-z0-9]+(-[a-z0-9]+)*)?$',
      { resolveNestedSelectors: true, message: 'BEM osztálynév kell: blokk, blokk__elem, blokk--valtozat.' },
    ],
    'scss/at-rule-no-unknown': true,
  },
};
