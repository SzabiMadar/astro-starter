import { describe, expect, it } from 'vitest';
import { BodyTooLargeError, readForm } from '../src/lib/api';
import { buildEmail, parseContact } from '../src/lib/contact';

const form = (values: Record<string, string>) => {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
};
const valid = { name: 'Kiss Őrs', email: 'ors@example.com', message: 'Szeretnék ajánlatot kérni.' };

describe('kapcsolati űrlap', () => {
  it('elfogadja a helyes adatot, és levágja a szóközöket', () => {
    expect(parseContact(form({ ...valid, name: '  Kiss Őrs ', email: ' ors@example.com ' }))).toEqual({
      ok: true,
      data: valid,
    });
  });

  it('minden hibás mezőt egyszer sorol fel', () => {
    expect(parseContact(form({ name: ' ', email: 'nem-cim', message: 'rövid' }))).toEqual({
      ok: false,
      fields: ['name', 'email', 'message'],
    });
    expect(parseContact(new FormData()).ok).toBe(false);
  });

  it('a névbe írt sortörés nem jut be a levél tárgyába', () => {
    const { subject, replyTo } = buildEmail({ ...valid, name: 'Kiss\r\nBcc: x@example.com' }, 'Oldal');
    expect(subject).not.toMatch(/[\r\n]/);
    expect(replyTo).toBe(valid.email);
  });
});

describe('readForm', () => {
  const request = (message: string) =>
    new Request('https://example.com/api/contact/', { method: 'POST', body: form({ ...valid, message }) });

  it('beolvassa az űrlapot', async () => {
    expect((await readForm(request('Árvíztűrő üzenet'), 10_000)).get('message')).toBe('Árvíztűrő üzenet');
  });

  it('a túl nagy kérést elutasítja', async () => {
    await expect(readForm(request('a'.repeat(20_000)), 10_000)).rejects.toBeInstanceOf(BodyTooLargeError);
  });
});
