import { expect, test, type Page } from '@playwright/test';
import { site } from '../../src/config/site';
import { useTranslations } from '../../src/i18n/index';
import { routes } from '../../src/i18n/routes';

const t = useTranslations('hu').contact;

test.skip(!site.features.contactForm, 'A kapcsolati űrlap ki van kapcsolva.');

const fill = async (page: Page, email: string, message: string) => {
  await page.goto(routes.contact.hu);
  await page.getByLabel(t.name).fill('Kiss Őrs');
  await page.getByLabel(t.email).fill(email);
  await page.getByLabel(t.message).fill(message);
  await page.getByRole('button', { name: t.submit }).click();
};

test('a helyes üzenet a köszönőoldalra visz', async ({ page }) => {
  await fill(page, 'ors@example.com', 'Szeretnék ajánlatot kérni.');
  await expect(page).toHaveURL(routes.thanks.hu);
});

test('a hibás mezőt megjelöli, és oda viszi a kurzort', async ({ page }) => {
  await fill(page, 'ors@example', 'Szeretnék ajánlatot kérni.');
  await expect(page.getByRole('alert')).toHaveText(t.errors.invalid);
  await expect(page.locator('#email-error')).toHaveText(t.errors.email);
  await expect(page.getByLabel(t.email)).toBeFocused();
});

test('a levélküldés hibáját jelzi, és megtartja a beírt szöveget', async ({ page }) => {
  await fill(page, 'ors@example.com', 'Ez most hiba lesz.');
  await expect(page.getByRole('alert')).toHaveText(t.errors.server);
  await expect(page.getByLabel(t.message)).toHaveValue('Ez most hiba lesz.');
});

test('más oldalról küldött űrlapot elutasít', async ({ request }) => {
  const response = await request.post('/api/contact/', {
    headers: { Origin: 'https://mas-oldal.example' },
    form: { name: 'A' },
  });
  expect(response.status()).toBe(403);
});

test.describe('JavaScript nélkül', () => {
  test.use({ javaScriptEnabled: false });

  test('elküldhető, és hiba esetén is van visszajelzés', async ({ page }) => {
    await fill(page, 'ors@example.com', 'Szeretnék ajánlatot kérni.');
    await expect(page).toHaveURL(routes.thanks.hu);
    await fill(page, 'ors@example', 'Szeretnék ajánlatot kérni.');
    await expect(page.locator('#invalid')).toBeVisible();
  });
});
