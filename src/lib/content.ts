import { getCollection, type CollectionEntry } from 'astro:content';
import { site } from '@/config/site';
import { defaultLocale, routes, type Locale } from '@/i18n';
import { alternatesOf, parseId } from './entries';

type Post = CollectionEntry<'blog'>;
type Page = CollectionEntry<'pages'>;

const visible = ({ data }: { data: { draft: boolean } }) => import.meta.env.DEV || !data.draft;
const inLocale = (locale: Locale) => (entry: { id: string }) => parseId(entry.id).locale === locale;

export const postPath = (post: Post) => {
  const { locale, slug } = parseId(post.id);
  return `${routes.blog[locale]}${slug}/`;
};

/** A cikk címének közös neve a listában és a cikkoldalon: ettől alakul át egyik a másikba (_transitions.scss). */
export const postTransition = (post: Post) => `post-${post.id.replace(/[^\w-]/g, '-')}`;

export const pagePath = (page: Page) => {
  const { locale, slug } = parseId(page.id);
  return locale === defaultLocale ? `/${slug}/` : `/${locale}/${slug}/`;
};

/** Cikkek egy nyelven, a legfrissebb elöl. */
export async function getPosts(locale: Locale): Promise<Post[]> {
  const posts = await getCollection('blog', visible);
  return posts.filter(inLocale(locale)).sort((a, b) => b.data.published.valueOf() - a.data.published.valueOf());
}

export async function getPages(locale: Locale): Promise<Page[]> {
  return (await getCollection('pages', visible)).filter(inLocale(locale));
}

/** A megadott kulcsú szöveges oldal az adott nyelven, például az adatkezelési tájékoztató. */
export const findPage = async (locale: Locale, translationKey: string) =>
  (await getPages(locale)).find((page) => page.data.translationKey === translationKey);

/** getStaticPaths a [slug] útvonalakhoz: egy nyelv összes cikke a nyelvi párjaival. */
export async function postPaths(locale: Locale) {
  const all = (await Promise.all(site.languages.map(getPosts))).flat();
  return all.filter(inLocale(locale)).map((post) => ({
    params: { slug: parseId(post.id).slug },
    props: { post, alternates: alternatesOf(post, all, postPath) },
  }));
}

export async function pagePaths(locale: Locale) {
  const all = (await Promise.all(site.languages.map(getPages))).flat();
  return all.filter(inLocale(locale)).map((page) => ({
    params: { page: parseId(page.id).slug },
    props: { page, alternates: alternatesOf(page, all, pagePath) },
  }));
}
