import type { MetadataRoute } from 'next';
import { publishedSeries, rankings, genres, platforms, settings } from '@/lib/content/data';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = settings.siteUrl.replace(/\/$/, '');
  const fixedPaths = ['', 'browse/', 'about/', 'contact/', 'privacy/', 'terms/', 'disclaimer/',
    'top-series/', 'top-web-series/', 'top-movies/', 'top-action-series/',
    'top-10/best-web-series/', 'top-10/horror-movies/', 'top-10/horror-series/', 'top-10/bold-web-series/'];
  const countPaths = [5, 10, 15, 20, 25, 50].flatMap(count =>
    ['best-web-series', 'horror-movies', 'horror-series', 'bold-web-series'].map(slug => `top/${count}/${slug}/`)
  );
  const fixed = fixedPaths.map((path) => ({
    url: path ? `${base}/${path}` : `${base}/`,
    changeFrequency: path === '' || path === 'browse/' ? 'daily' as const : 'weekly' as const,
    priority: path === '' ? 1 : path === 'browse/' ? 0.9 : path.startsWith('top-10/') || path.startsWith('top-') ? 0.8 : 0.3,
  }));
  const seriesUrls = publishedSeries.map((series) => ({
    url: `${base}/series/${series.slug}/`,
    ...(series.addedAt ? { lastModified: new Date(series.addedAt) } : {}),
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }));
  const rankingUrls = rankings.filter((ranking) => ranking.published).map((ranking) => ({
    url: `${base}/top-10/${ranking.id}/`,
    ...(ranking.updatedAt ? { lastModified: new Date(ranking.updatedAt) } : {}),
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }));
  const genreUrls = genres.map((genre) => ({ url: `${base}/genre/${genre.id}/`, changeFrequency: 'monthly' as const, priority: 0.6 }));
  const platformUrls = platforms.map((platform) => ({ url: `${base}/platform/${platform.id}/`, changeFrequency: 'monthly' as const, priority: 0.6 }));
  const countUrls = countPaths.map(path => ({ url: `${base}/${path}`, changeFrequency: 'weekly' as const, priority: 0.75 }));
  return [...fixed, ...countUrls, ...seriesUrls, ...rankingUrls, ...genreUrls, ...platformUrls];
}
