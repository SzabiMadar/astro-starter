import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildPalette, contrast, contrastRules, readColors } from '../scripts/setup/palette.mjs';

const colors = readColors(readFileSync('src/styles/base/_tokens.scss', 'utf8'));

const failures = (palette: ReturnType<typeof readColors>) =>
  (['light', 'dark'] as const).flatMap((mode) =>
    contrastRules
      .map(([front, back, minimum]) => ({
        front,
        back,
        minimum,
        mode,
        ratio: contrast(palette[front]![mode], palette[back]![mode]),
      }))
      .filter(({ ratio, minimum }) => ratio < minimum),
  );

describe('színek', () => {
  it('a design system minden szövegpárja olvasható', () => expect(failures(colors)).toEqual([]));

  it('bármilyen márkaszínből olvasható paletta készül', () => {
    const channel = ['00', '40', '80', 'bf', 'ff'];
    const brands = channel.flatMap((r) => channel.flatMap((g) => channel.map((b) => `#${r}${g}${b}`)));
    for (const brand of brands) {
      const palette = buildPalette(brand, colors);
      expect(Object.keys(palette).sort()).toEqual(Object.keys(colors).sort());
      expect(palette.brand!.light).toBe(brand);
      expect(failures(palette), brand).toEqual([]);
    }
  });
});
