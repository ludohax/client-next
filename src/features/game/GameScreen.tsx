import { useEffect, useMemo, type ComponentType } from 'react';
import { useLocation, useNavigate } from '@/lib/navigation';
import type { GameConnection } from '@/lib/models';
import { parseGameConnection } from './connection';

export default function GameScreen({
  lobby,
  Game,
}: {
  lobby: string;
  Game: ComponentType<{ data: GameConnection; lobby: string }>;
}) {
  const { state } = useLocation();
  const url =
    typeof state?.gameUrl === 'string'
      ? state.gameUrl
      : state?.gameUrl?.current;
  const data = useMemo(() => parseGameConnection(url), [url]);
  const navigate = useNavigate();
  useEffect(() => {
    if (!data) navigate(lobby, { replace: true });
    return () => sessionStorage.removeItem('firstLoadDone');
  }, [data, lobby, navigate]);
  return data ? (
    <Game
      data={data}
      lobby={
        state?.gameMode === 'webludo/classic-manual' ? '/web-manual' : lobby
      }
    />
  ) : null;
}
