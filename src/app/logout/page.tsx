'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from '@/session/Session';
export default function Logout() {
  const { setLoggedIn } = useSession();
  const router = useRouter();
  useEffect(() => {
    setLoggedIn(false);
    router.replace('/login');
  }, [router, setLoggedIn]);
  return null;
}
