import type { MetadataRoute } from 'next';
import { settings } from '@/lib/content/data';

export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  const base = settings.siteUrl.replace(/\\/$/, '');
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: ['/admin/', '/api/'] },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
