'use client';
import dynamic from 'next/dynamic';
import ScreenContainer from '@/components/ScreenContainer';
import { useSession } from '@/session/Session';
import LoadingSpinner from '@/components/LoadingSpinner';
const Screen = dynamic(() => import('@/features/leaderboard/index'), {ssr:false, loading:LoadingSpinner});

export default function Page() {
  
  return <ScreenContainer><Screen /></ScreenContainer>;
}
