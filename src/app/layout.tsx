import type {Metadata, Viewport} from 'next';
import type {ReactNode} from 'react';
import Script from 'next/script';
import './styles';
import '@/styles/document.css';
import Providers from './Providers';

export const metadata: Metadata = {
  metadataBase:new URL(process.env.NEXT_PUBLIC_SITE_ORIGIN || 'http://localhost:3000'),
  title:'Ludo Room',robots:{index:false,follow:false},manifest:'/manifest.json',
  icons:{icon:'/favicon.ico',apple:'/apple-touch-icon.png'},
};
export const viewport: Viewport = {width:'device-width',initialScale:1,themeColor:'#000000'};
export default function Layout({children}:{children:ReactNode}) {
  const chatScript=process.env.NEXT_PUBLIC_TAWK_SCRIPT_URL;
  return <html lang="en"><body><Providers>{children}</Providers>{chatScript && <Script id="customer-support" src={chatScript} strategy="afterInteractive"/>}</body></html>;
}
