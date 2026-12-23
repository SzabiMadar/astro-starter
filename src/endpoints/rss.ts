import type { APIRoute } from 'astro';
import { localeOfPath } from '@/i18n';
import { feed } from '@/lib/feed';

export const GET: APIRoute = (context) => feed(localeOfPath(context.url.pathname), context);
