import { z } from 'astro/zod';

/** A kapcsolati űrlap szabályai; az API és a tesztek is ezt használják. */
export const contactSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.email().max(254),
  message: z.string().trim().min(10).max(5000),
});

export type ContactMessage = z.infer<typeof contactSchema>;
export type ContactField = keyof ContactMessage;

/** Rejtett mező: ember nem látja, az automata viszont kitölti. */
export const HONEYPOT = 'website';

export type ContactResult = { ok: true; data: ContactMessage } | { ok: false; fields: ContactField[] };

export function parseContact(form: FormData): ContactResult {
  const text = (key: string) => String(form.get(key) ?? '');
  const result = contactSchema.safeParse({
    name: text('name'),
    email: text('email').trim(),
    message: text('message'),
  });
  if (result.success) return { ok: true, data: result.data };
  const fields = new Set(result.error.issues.map((issue) => issue.path[0] as ContactField));
  return { ok: false, fields: [...fields] };
}

export function buildEmail({ name, email, message }: ContactMessage, siteName: string) {
  const oneLineName = name.replace(/\s+/g, ' ');
  return {
    subject: `${siteName}: üzenet tőle: ${oneLineName}`,
    text: `Név: ${oneLineName}\nE-mail: ${email}\n\n${message}\n`,
    replyTo: email,
  };
}
