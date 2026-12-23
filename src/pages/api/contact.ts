import type { APIRoute } from 'astro';
import { CONTACT_FROM, CONTACT_TO, RESEND_API_KEY } from 'astro:env/server';
import { Resend } from 'resend';
import { site } from '@/config/site';
import { defaultLocale, isLocale, routes, useTranslations, type Locale } from '@/i18n';
import { BodyTooLargeError, json, readForm, seeOther, wantsJson } from '@/lib/api';
import { buildEmail, HONEYPOT, parseContact, type ContactField } from '@/lib/contact';

export const prerender = false;

const MAX_BYTES = 32_000;

/**
 * Kapcsolati űrlap. Más oldalról küldött űrlapot az Astro már a végpont előtt elutasít (security.checkOrigin).
 * Válasz: fetch-nek JSON, JavaScript nélküli űrlapnak átirányítás.
 */
export const POST: APIRoute = async ({ request }) => {
  const asJson = wantsJson(request);
  let locale: Locale = defaultLocale;

  const succeed = () => (asJson ? json(200, { ok: true }) : seeOther(routes.thanks[locale]));
  const fail = (status: number, reason: 'invalid' | 'server', fields: ContactField[] = []) => {
    if (!asJson) return seeOther(`${routes.contact[locale]}#${reason}`);
    const { errors } = useTranslations(locale).contact;
    return json(status, {
      ok: false,
      message: errors[reason],
      fields: Object.fromEntries(fields.map((field) => [field, errors[field]])),
    });
  };

  let form: FormData;
  try {
    form = await readForm(request, MAX_BYTES);
  } catch (error) {
    return fail(error instanceof BodyTooLargeError ? 413 : 400, 'invalid');
  }

  const requested = form.get('locale');
  if (isLocale(requested)) locale = requested;

  // Az automatának sikert mutatunk, levél nem megy.
  if (form.get(HONEYPOT)) return succeed();

  const result = parseContact(form);
  if (!result.ok) return fail(422, 'invalid', result.fields);

  const email = buildEmail(result.data, site.name);

  if (!RESEND_API_KEY || !CONTACT_FROM || !CONTACT_TO) {
    if (import.meta.env.DEV) {
      console.info('[contact] Nincs Resend-beállítás, a levél csak ide íródik ki:\n', email);
      return succeed();
    }
    console.error('[contact] Hiányzó környezeti változó: RESEND_API_KEY, CONTACT_FROM vagy CONTACT_TO.');
    return fail(503, 'server');
  }

  try {
    const to = CONTACT_TO.split(',').map((address) => address.trim());
    const { error } = await new Resend(RESEND_API_KEY).emails.send({ from: CONTACT_FROM, to, ...email });
    if (!error) return succeed();
    // Csak a hiba típusa kerül a naplóba, a látogató adatai nem.
    console.error('[contact] A Resend hibát jelzett:', error.name);
  } catch (error) {
    console.error('[contact] A Resend nem érhető el:', error instanceof Error ? error.name : 'ismeretlen hiba');
  }
  return fail(502, 'server');
};
