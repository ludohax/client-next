import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { siteOrigin } from '@/lib/seo';
import SupportScript from './SupportScript';
import './styles';
import '@/styles/document.css';
import Providers from './Providers';

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin),
  title: 'Ludo Room',
  robots: { index: false, follow: false },
  manifest: '/manifest.json',
  icons: { icon: '/favicon.ico', apple: '/apple-touch-icon.png' },
};
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 0.85,
  themeColor: '#000000',
};
export default function Layout({ children }: { children: ReactNode }) {
  const chatScript = process.env.NEXT_PUBLIC_TAWK_SCRIPT_URL;
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <Providers>{children}</Providers>
        {chatScript && <SupportScript url={chatScript} />}
      </body>
    </html>
  );
}
