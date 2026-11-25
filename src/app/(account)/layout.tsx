'use client';
import { useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from '@/session/Session';
import LoadingSpinner from '@/components/LoadingSpinner';

export default function AccountLayout({ children }: { children: ReactNode }) {
  const { loggedIn, ready } = useSession();
  const router = useRouter();
  useEffect(() => {
    if (ready && !loggedIn) router.replace('/');
  }, [ready, loggedIn, router]);
  return ready && loggedIn ? children : <LoadingSpinner />;
}
