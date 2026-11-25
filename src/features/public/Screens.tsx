'use client';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import HeaderSection from '@/components/HeaderSection';
import ScreenContainer from '@/components/ScreenContainer';
import LandingPage from '@/components/landingPage';
import SignIn from '@/features/auth/Login';
import SignUp from '@/features/auth/Register';
import SupportScreen from '@/features/LiveChat';
import Policies from '@/features/terms';
import ResponsibleGamingScreen from '@/features/responsible-gaming';
import { useSession } from '@/session/Session';
const Lobby = dynamic(() => import('@/components/Game'), { ssr: false });

export function Home() {
  const { loggedIn, siteStatus } = useSession();
  return (
    <>
      {!loggedIn && <HeaderSection />}
      <ScreenContainer>
        {loggedIn ? <Lobby alert={siteStatus.alert} /> : <LandingPage />}
      </ScreenContainer>
    </>
  );
}
function AuthScreen({ register }: { register: boolean }) {
  const { loggedIn, setLoggedIn } = useSession();
  const router = useRouter();
  useEffect(() => {
    if (loggedIn) router.replace('/');
  }, [loggedIn, router]);
  return (
    <>
      <HeaderSection />
      <ScreenContainer>
        {register ? (
          <SignUp setLoggedIn={setLoggedIn} />
        ) : (
          <SignIn loggedIn={loggedIn} setLoggedIn={setLoggedIn} />
        )}
      </ScreenContainer>
      <noscript>
        Enable JavaScript to request and verify a one-time password.
      </noscript>
    </>
  );
}
export function Login() {
  return <AuthScreen register={false} />;
}
export function Register() {
  return <AuthScreen register />;
}
export function Support() {
  const { user } = useSession();
  return (
    <ScreenContainer>
      <SupportScreen user={user} />
    </ScreenContainer>
  );
}
export function Terms() {
  return (
    <ScreenContainer>
      <noscript>
        <style>{'.accordion-collapse.collapse{display:block}'}</style>
      </noscript>
      <Policies />
    </ScreenContainer>
  );
}
export function ResponsibleGaming() {
  return (
    <ScreenContainer>
      <ResponsibleGamingScreen />
    </ScreenContainer>
  );
}
