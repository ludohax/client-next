import type {Metadata} from 'next';
import {publicPages} from '@/publicPages';
export const siteOrigin=process.env.NEXT_PUBLIC_SITE_ORIGIN || 'http://localhost:3000';
export const indexable=process.env.NEXT_PUBLIC_APP_ENV === 'PROD';
export function metadataFor(path:keyof typeof publicPages): Metadata {
  const page=publicPages[path];
  return {title:page.title,description:page.description,alternates:{canonical:path},robots:{index:indexable,follow:indexable},
    openGraph:{type:'website',siteName:'Ludo Room',title:page.title,description:page.description,url:path}};
}
