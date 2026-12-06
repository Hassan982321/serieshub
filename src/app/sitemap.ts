export const dynamic = 'force-static';

import type { MetadataRoute } from 'next';
import { publishedSeries, rankings, genres, platforms, settings } from '@/lib/content/data';
export default function sitemap(): MetadataRoute.Sitemap {const base=settings.siteUrl;const fixed=['','about/','contact/','privacy/','terms/','disclaimer/'].map(path=>({url:`${base}/${path}`,lastModified:new Date()}));return [...fixed,...publishedSeries.map(s=>({url:`${base}/series/${s.slug}/`,lastModified:new Date()})),...rankings.filter(r=>r.published).map(r=>({url:`${base}/top-10/${r.id}/`,lastModified:new Date()})),...genres.map(g=>({url:`${base}/genre/${g.id}/`,lastModified:new Date()})),...platforms.map(p=>({url:`${base}/platform/${p.id}/`,lastModified:new Date()}))];}
