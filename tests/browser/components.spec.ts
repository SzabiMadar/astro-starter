import { expect, test } from '@playwright/test';
import { site } from '../../src/config/site';
import { useTranslations } from '../../src/i18n/index';
import { designSystemPath, routes } from '../../src/i18n/routes';

const t = useTranslations('hu');

test('a mobilmenü nyílik, és Esc-re zárul', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto(routes.home.hu);
  const link = page.locator('#site-nav').getByRole('link', { name: t.contact.title });
  await expect(link).toBeHidden();
  await page.getByRole('button', { name: t.nav.open }).click();
  await expect(link).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(link).toBeHidden();
});

test('a galéria képe nagyítható és bezárható', async ({ page }) => {
  test.skip(!site.features.designSystem, 'A design system oldal ki van kapcsolva.');
  await page.goto(designSystemPath);
  await page.getByRole('button', { name: t.gallery.enlarge }).first().click();
  const viewer = page.locator('.gallery__viewer:popover-open');
  await expect(viewer.getByRole('img')).toBeVisible();
  await viewer.getByRole('button', { name: t.gallery.close }).click();
  await expect(viewer).toHaveCount(0);
});

test('a kérdés billentyűzettel is lenyitható', async ({ page }) => {
  test.skip(!site.features.designSystem, 'A design system oldal ki van kapcsolva.');
  await page.goto(designSystemPath);
  const question = page.locator('.faq__question').first();
  const answer = page.locator('.faq__answer').first();
  await expect(answer).toBeHidden();
  await question.focus();
  await page.keyboard.press('Enter');
  await expect(answer).toBeVisible();
});
