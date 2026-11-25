'use client';
import Script from 'next/script';
import { useEffect, useState } from 'react';
export default function SupportScript({ url }: { url: string }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    window.Tawk_API ??= {};
    setReady(true);
  }, []);
  return ready ? (
    <Script id="customer-support" strategy="afterInteractive" src={url} />
  ) : null;
}
