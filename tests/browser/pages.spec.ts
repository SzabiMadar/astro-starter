import { readdirSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

/** Minden elkészült oldal, mobilon és asztali méretben, világos és sötét módban. */
const paths = readdirSync('dist', { recursive: true, encoding: 'utf8' })
  .filter((file) => file.endsWith('index.html'))
  .map((file) => `/${file.replaceAll('\\', '/').replace(/index\.html$/, '')}`);

const views = [
  { name: 'mobil, világos', width: 360, height: 740, colorScheme: 'light' },
  { name: 'mobil, sötét', width: 360, height: 740, colorScheme: 'dark' },
  { name: 'asztali, világos', width: 1280, height: 800, colorScheme: 'light' },
  { name: 'asztali, sötét', width: 1280, height: 800, colorScheme: 'dark' },
] as const;

for (const { name, width, height, colorScheme } of views) {
  test.describe(name, () => {
    test.use({ viewport: { width, height }, colorScheme });

    for (const path of paths) {
      test(path, async ({ page }) => {
        const errors: string[] = [];
        page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
        page.on('pageerror', (error) => errors.push(error.message));

        await page.goto(path);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow, 'vízszintesen kilóg az oldal').toBeLessThanOrEqual(0);

        const { violations } = await new AxeBuilder({ page }).analyze();
        expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.target).join(', ')}`)).toEqual([]);
        expect(errors).toEqual([]);
      });
    }
  });
}
