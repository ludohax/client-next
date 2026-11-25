'use client';
import dynamic from 'next/dynamic';
import ScreenContainer from '@/components/ScreenContainer';
import { useSession } from '@/session/Session';
import LandingPage from '@/components/landingPage';
import LoadingSpinner from '@/components/LoadingSpinner';
const Screen = dynamic(() => import('@/features/buy/UPIPayment'), {
  ssr: false,
  loading: LoadingSpinner,
});

export default function Page() {
  const { loggedIn, ready } = useSession();
  if (!ready) return <LoadingSpinner />;
  if (!loggedIn)
    return (
      <ScreenContainer>
        <LandingPage />
      </ScreenContainer>
    );
  return (
    <ScreenContainer>
      <Screen />
    </ScreenContainer>
  );
}
