import type { MetadataRoute } from 'next';
import { siteOrigin } from '@/lib/seo';
import { publicPages } from '@/publicPages';
export default function sitemap(): MetadataRoute.Sitemap {
  return Object.keys(publicPages).map((path) => ({
    url: new URL(path, siteOrigin).href,
  }));
}
