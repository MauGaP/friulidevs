import { getCollection, type CollectionEntry } from 'astro:content';
import { localizePath, type Locale } from '../i18n/utils';

export type Article = CollectionEntry<'magazine'>;

/**
 * Los borradores solo se ven en desarrollo (`npm run dev`) o en el build de los tests
 * (MAGAZINE_INCLUDE_DRAFTS=1, ver `npm run test:e2e`). Nunca en el build de producción.
 */
const includeDrafts = import.meta.env.DEV || process.env.MAGAZINE_INCLUDE_DRAFTS === '1';

/** Artículos visibles de un idioma, del más reciente al más antiguo. */
export async function getArticles(locale: Locale): Promise<Article[]> {
  const entries = await getCollection(
    'magazine',
    ({ data }) => data.lang === locale && (includeDrafts || !data.draft),
  );
  return entries.sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime());
}

export async function hasArticles(locale: Locale): Promise<boolean> {
  return (await getArticles(locale)).length > 0;
}

/** 'it/mi-articolo' → 'mi-articolo' (el idioma ya va en la ruta). */
export function articleSlug(article: Article): string {
  return article.id.replace(/^(it|en)\//, '');
}

export function articlePath(article: Article): string {
  return localizePath(`/magazine/${articleSlug(article)}/`, article.data.lang);
}

/** Traducción del artículo en otro idioma (mismo slug), si existe y es visible. */
export async function findTranslation(
  article: Article,
  locale: Locale,
): Promise<Article | undefined> {
  const slug = articleSlug(article);
  return (await getArticles(locale)).find((a) => articleSlug(a) === slug);
}

export function formatDate(date: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === 'it' ? 'it-IT' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}
