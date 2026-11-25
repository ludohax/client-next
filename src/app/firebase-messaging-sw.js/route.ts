import { firebaseConfig, firebaseConfigured } from '@/lib/firebase-config';
export function GET() {
  const script = firebaseConfigured
    ? `
importScripts('https://www.gstatic.com/firebasejs/12.3.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/12.3.0/firebase-messaging-compat.js');
firebase.initializeApp(${JSON.stringify(firebaseConfig)});
firebase.messaging();
`
    : '/* Push is disabled for this environment. */';
  return new Response(script, {
    headers: {
      'Content-Type': 'application/javascript',
      'Cache-Control': 'no-cache',
    },
  });
}
