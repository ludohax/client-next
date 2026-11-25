import type { Metadata } from 'next';
import { publicPages } from '@/publicPages';
export const siteOrigin =
  process.env.NEXT_PUBLIC_SITE_ORIGIN ||
  (process.env.NEXT_PUBLIC_APP_ENV === 'PROD'
    ? 'https://ludoroom.com'
    : 'http://localhost:3000');
export const indexable = process.env.NEXT_PUBLIC_APP_ENV === 'PROD';
export function metadataFor(path: keyof typeof publicPages): Metadata {
  const page = publicPages[path];
  return {
    title: page.title,
    description: page.description,
    keywords: 'keywords' in page ? page.keywords : undefined,
    alternates: { canonical: path },
    robots: { index: indexable, follow: indexable },
    openGraph: {
      type: 'website',
      siteName: 'Ludo Room',
      title: page.title,
      description: page.description,
      url: path,
    },
  };
}
