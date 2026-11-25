'use client';
import dynamic from 'next/dynamic';
import ScreenContainer from '@/components/ScreenContainer';
import { useSession } from '@/session/Session';
import LoadingSpinner from '@/components/LoadingSpinner';
const Screen = dynamic(() => import('@/features/Wallet'), {
  ssr: false,
  loading: LoadingSpinner,
});

export default function Page() {
  const { fetchUser } = useSession();
  return (
    <ScreenContainer>
      <Screen fetchUser={fetchUser} />
    </ScreenContainer>
  );
}
