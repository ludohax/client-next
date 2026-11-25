import { useEffect, useState } from 'react';
import { API_URL } from '@/lib/services';
import { firebaseConfig, firebaseConfigured } from '@/lib/firebase-config';
import { getHeader } from '@/utils';

async function subscribe() {
  if (
    !firebaseConfigured ||
    !process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY ||
    !('Notification' in window) ||
    !('serviceWorker' in navigator)
  )
    return null;
  const { getMessaging, getToken, isSupported } = await import(
    'firebase/messaging'
  );
  if (
    !(await isSupported()) ||
    (await Notification.requestPermission()) !== 'granted'
  )
    return null;
  const { getApps, initializeApp } = await import('firebase/app');
  const app = getApps()[0] ?? initializeApp(firebaseConfig);
  const registration = await navigator.serviceWorker.register(
    '/firebase-messaging-sw.js',
    { scope: '/firebase-cloud-messaging-push-scope' },
  );
  const token = await getToken(getMessaging(app), {
    vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY,
    serviceWorkerRegistration: registration,
  });
  const user = localStorage.getItem('id');
  if (
    token &&
    user &&
    localStorage.getItem('fcmSubscribed:' + user) !== token
  ) {
    const response = await fetch(API_URL + '/user/subscribe', {
      method: 'POST',
      headers: getHeader(),
      body: JSON.stringify({ token }),
    });
    if (response.ok && (await response.json()).success)
      localStorage.setItem('fcmSubscribed:' + user, token);
  }
  return token;
}
export function useFirebaseMessaging() {
  const [token, setToken] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    void subscribe()
      .then((value) => {
        if (active) setToken(value);
      })
      .catch(console.error);
    return () => {
      active = false;
    };
  }, []);
  return { token };
}
