/**
 * Teljes színrendszer egyetlen márkaszínből. A sablon alapszíneinek világosságát megtartja, az árnyalatukat
 * a márkaszínhez igazítja, majd addig állít rajtuk, amíg minden szövegpár eléri a WCAG AA kontrasztot.
 */

/** @typedef {{ light: string, dark: string }} Pair */
/** @typedef {[l: number, c: number, h: number]} Oklch */

/** [előtér, háttér, minimum]: szövegnél 4.5, kezelőelem keretnél 3 (WCAG AA). @type {[string, string, number][]} */
export const contrastRules = [
  ['text', 'bg', 4.5],
  ['text', 'surface', 4.5],
  ['text-muted', 'bg', 4.5],
  ['text-muted', 'surface', 4.5],
  ['accent', 'bg', 4.5],
  ['accent', 'surface', 4.5],
  ['accent-hover', 'bg', 4.5],
  ['accent-hover', 'surface', 4.5],
  ['danger', 'bg', 4.5],
  ['on-accent', 'accent', 4.5],
  ['on-accent', 'accent-hover', 4.5],
  ['on-brand', 'brand', 4.5],
  ['on-brand-muted', 'brand', 4.5],
  ['control', 'bg', 3],
];

const toLinear = (/** @type {number} */ v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const toGamma = (/** @type {number} */ v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);

/** @param {string} hex @returns {[number, number, number]} */
const linearRgb = (hex) => [
  toLinear(parseInt(hex.slice(1, 3), 16) / 255),
  toLinear(parseInt(hex.slice(3, 5), 16) / 255),
  toLinear(parseInt(hex.slice(5, 7), 16) / 255),
];

/** @param {string} a @param {string} b */
export function contrast(a, b) {
  const luminance = (/** @type {string} */ hex) => {
    const [r, g, bl] = linearRgb(hex);
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** @param {string} hex @returns {Oklch} */
export function toOklch(hex) {
  const [r, g, b] = linearRgb(hex);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(A, B), Math.atan2(B, A)];
}

/** A képernyőn meg nem jeleníthető telítettséget addig csökkenti, amíg a szín ábrázolható. @param {Oklch} color */
export function toHex([lightness, chroma, hue]) {
  const L = Math.min(1, Math.max(0, lightness));
  for (let c = chroma; ; c = Math.max(0, c - 0.004)) {
    const A = c * Math.cos(hue);
    const B = c * Math.sin(hue);
    const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
    const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
    const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
    const rgb = [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
    ];
    if (c === 0 || rgb.every((v) => v >= -0.0005 && v <= 1.0005)) {
      const channel = (/** @type {number} */ v) =>
        Math.round(toGamma(Math.min(1, Math.max(0, v))) * 255)
          .toString(16)
          .padStart(2, '0');
      return `#${rgb.map(channel).join('')}`;
    }
  }
}

/** Világosít (+1) vagy sötétít (-1), amíg a szín minden háttéren eléri a minimumot. */
function untilReadable(
  /** @type {string} */ color,
  /** @type {string[]} */ backgrounds,
  /** @type {1 | -1} */ direction,
  /** @type {number} */ minimum,
) {
  let [l, c, h] = toOklch(color);
  let result = color;
  while (l > 0 && l < 1 && backgrounds.some((background) => contrast(result, background) < minimum)) {
    l += direction * 0.01;
    result = toHex([l, c, h]);
  }
  return result;
}

/** A sablon eredeti színei. Rögzítettek, hogy a varázsló sokadik futása is ugyanazt az eredményt adja. @type {Record<string, Pair>} */
const base = {
  bg: { light: '#ffffff', dark: '#0e1630' },
  surface: { light: '#eef2fb', dark: '#17213f' },
  text: { light: '#131a33', dark: '#eef2fb' },
  'text-muted': { light: '#4c5675', dark: '#aeb9d8' },
  line: { light: '#c9d2e8', dark: '#34416b' },
  control: { light: '#7280a5', dark: '#7f8dbd' },
  accent: { light: '#1f45c4', dark: '#9db4ff' },
  danger: { light: '#b3261e', dark: '#ffb4ab' },
};

/**
 * @param {string} brand hatjegyű hex szín
 * @returns {Record<string, Pair>}
 */
export function buildPalette(brand) {
  const [, brandChroma, hue] = toOklch(brand);
  const strength = Math.min(1, brandChroma / 0.12);
  const tint = (/** @type {string} */ hex) => {
    const [l, c] = toOklch(hex);
    // A háttér és a szöveg csak halványan veszi át a márka árnyalatát, különben sötét módban harsány lenne.
    return toHex([l, c * strength * 0.6, hue]);
  };
  const tinted = (/** @type {string} */ name) => ({ light: tint(base[name].light), dark: tint(base[name].dark) });

  const [bg, surface, line] = [tinted('bg'), tinted('surface'), tinted('line')];
  /** @param {string} light @param {string} dark @param {number} [minimum] */
  const readable = (light, dark, minimum = 4.5) => ({
    light: untilReadable(light, [bg.light, surface.light], -1, minimum),
    dark: untilReadable(dark, [bg.dark, surface.dark], 1, minimum),
  });

  const [text, muted, control] = [tinted('text'), tinted('text-muted'), tinted('control')];
  const accent = readable(brand, toHex([toOklch(base.accent.dark)[0], toOklch(base.accent.dark)[1] * strength, hue]));
  const shift = (/** @type {string} */ hex, /** @type {number} */ amount) => {
    const [l, c, h] = toOklch(hex);
    return toHex([l + amount, c, h]);
  };

  const onBrand = contrast('#ffffff', brand) >= 4.5 ? '#ffffff' : text.light;
  const ink = contrast(onBrand, brand) >= 4.5 ? onBrand : '#000000';
  const [brandL, brandC, brandH] = toOklch(brand);
  const [inkL] = toOklch(ink);
  let mix = 0.8;
  let onBrandMuted = ink;
  for (; mix < 1; mix += 0.02) {
    onBrandMuted = toHex([brandL + (inkL - brandL) * mix, brandC * (1 - mix), brandH]);
    if (contrast(onBrandMuted, brand) >= 4.5) break;
    onBrandMuted = ink;
  }
  const same = (/** @type {string} */ hex) => ({ light: hex, dark: hex });

  return {
    bg,
    surface,
    text: readable(text.light, text.dark),
    'text-muted': readable(muted.light, muted.dark),
    line,
    control: readable(control.light, control.dark, 3),
    accent,
    'accent-hover': { light: shift(accent.light, -0.08), dark: shift(accent.dark, 0.06) },
    'on-accent': { light: '#ffffff', dark: bg.dark },
    brand: same(brand),
    'on-brand': same(ink),
    'on-brand-muted': same(onBrandMuted),
    danger: base.danger,
  };
}

const TOKEN = /--([\w-]+): light-dark\((#[0-9a-f]{6}), (#[0-9a-f]{6})\)/g;

/** A _tokens.scss színpárjai. @param {string} scss @returns {Record<string, Pair>} */
export const readColors = (scss) =>
  Object.fromEntries([...scss.matchAll(TOKEN)].map(([, name, light, dark]) => [name, { light, dark }]));

/** @param {string} scss @param {Record<string, Pair>} palette */
export const writeColors = (scss, palette) =>
  scss.replace(TOKEN, (match, name) =>
    palette[name] ? `--${name}: light-dark(${palette[name].light}, ${palette[name].dark})` : match,
  );
