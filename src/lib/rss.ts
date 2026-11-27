import rss from '@astrojs/rss';
import { articlePath, getArticles } from './magazine';
import { t, type Locale } from '../i18n/utils';

export async function magazineFeed(locale: Locale, site: URL | undefined): Promise<Response> {
  const articles = await getArticles(locale);
  return rss({
    title: `${t(locale, 'magazine.name')} — FriuliDevs`,
    description: t(locale, 'meta.magazine.description'),
    site: site ?? 'https://dominio.example',
    customData: `<language>${locale}</language>`,
    items: articles.map((article) => ({
      title: article.data.title,
      description: article.data.description,
      pubDate: article.data.pubDate,
      categories: [article.data.category],
      link: articlePath(article),
    })),
  });
}
