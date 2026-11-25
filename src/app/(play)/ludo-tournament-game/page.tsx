'use client';
import dynamic from 'next/dynamic';
import ScreenContainer from '@/components/ScreenContainer';
import LoadingSpinner from '@/components/LoadingSpinner';
const Screen = dynamic(
  () => import('@/features/game/ludo-tournament/ludo-tournament-game'),
  { ssr: false, loading: LoadingSpinner },
);

export default function Page() {
  return (
    <ScreenContainer>
      <Screen />
    </ScreenContainer>
  );
}
