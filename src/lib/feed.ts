import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { site } from '@/config/site';
import { defaultLocale, useTranslations, type Locale } from '@/i18n';
import { getPosts, postPath } from './content';

export const feedPath = (locale: Locale) => (locale === defaultLocale ? '/rss.xml' : `/${locale}/rss.xml`);

export async function feed(locale: Locale, context: APIContext) {
  const t = useTranslations(locale);
  const posts = await getPosts(locale);
  return rss({
    title: `${site.name} ${t.blog.title}`,
    description: t.blog.description,
    site: context.site ?? site.url,
    customData: `<language>${locale}</language>`,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.published,
      link: postPath(post),
    })),
  });
}
