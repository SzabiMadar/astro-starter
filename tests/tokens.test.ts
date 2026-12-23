import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const scss = readFileSync('src/styles/base/_tokens.scss', 'utf8');
const pairs = [...scss.matchAll(/--([\w-]+): light-dark\((#[0-9a-f]{6}), (#[0-9a-f]{6})\)/g)];
const colors = Object.fromEntries(pairs.map(([, name, light, dark]) => [name, { light, dark }]));

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const channel = parseInt(hex.slice(i, i + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y) as [number, number];
  return (high + 0.05) / (low + 0.05);
};

/** [előtér, háttér, minimum]: szövegnél 4.5, kezelőelem keretnél 3 (WCAG AA). */
const rules: [string, string, number][] = [
  ['text', 'bg', 4.5],
  ['text', 'surface', 4.5],
  ['text-muted', 'bg', 4.5],
  ['text-muted', 'surface', 4.5],
  ['accent', 'bg', 4.5],
  ['accent', 'surface', 4.5],
  ['accent-hover', 'bg', 4.5],
  ['danger', 'bg', 4.5],
  ['on-accent', 'accent', 4.5],
  ['on-accent', 'accent-hover', 4.5],
  ['on-brand', 'brand', 4.5],
  ['on-brand-muted', 'brand', 4.5],
  ['control', 'bg', 3],
];

describe.each(['light', 'dark'] as const)('kontraszt, %s mód', (mode) => {
  it.each(rules)('%s ezen: %s, legalább %s', (foreground, background, minimum) => {
    expect(contrast(colors[foreground]![mode]!, colors[background]![mode]!)).toBeGreaterThanOrEqual(minimum);
  });
});
