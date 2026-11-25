import { notFound } from 'next/navigation';
import { Terms } from '@/features/public/Screens';
import { policySections } from '@/publicPages';
import { metadataFor } from '@/lib/seo';
export const metadata = metadataFor('/terms');
export const dynamicParams = false;
export const generateStaticParams = () =>
  policySections.map((slug) => ({ slug }));
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!policySections.includes(slug)) notFound();
  return <Terms />;
}
