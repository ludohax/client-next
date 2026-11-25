'use client';
import dynamic from 'next/dynamic';
import ScreenContainer from '@/components/ScreenContainer';
import { useSession } from '@/session/Session';
import LoadingSpinner from '@/components/LoadingSpinner';
const Screen = dynamic(() => import('@/features/automatch'), {
  ssr: false,
  loading: LoadingSpinner,
});

export default function Page() {
  const { user, socket, socketInitiated, fetchUser } = useSession();
  return (
    <ScreenContainer>
      <Screen
        socket={socket}
        socketInitiated={socketInitiated}
        currentUser={user}
        fetchUser={fetchUser}
        mode="webludo/classic-automatch"
      />
    </ScreenContainer>
  );
}
