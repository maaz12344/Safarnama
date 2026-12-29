import type { MetadataRoute } from 'next';
import { createServerApiClient } from '@/lib/api';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.APP_URL || 'http://localhost:3000').replace(/\/$/, '');
  const staticRoutes = ['', '/destinations', '/states', '/map', '/planner', '/assistant', '/virtual', '/ar'];

  const entries: MetadataRoute.Sitemap = [];
  for (const locale of ['en', 'hi']) {
    for (const route of staticRoutes) {
      entries.push({
        url: `${baseUrl}/${locale}${route}`,
        changeFrequency: 'weekly',
        priority: route === '' ? 1.0 : 0.8,
      });
    }
  }

  try {
    const api = createServerApiClient();
    const res = await api.getDestinations({ locale: 'en', limit: 100 });
    if (res.success) {
      for (const dest of res.data.items) {
        for (const locale of ['en', 'hi']) {
          entries.push({
            url: `${baseUrl}/${locale}/destinations/${dest.slug}`,
            changeFrequency: 'monthly',
            priority: 0.9,
          });
        }
      }
    }
  } catch {
    // Graceful fallback if API is offline during static build
  }

  return entries;
}
