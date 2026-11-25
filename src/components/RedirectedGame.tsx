import { useEffect, useRef, useState } from 'react';
import {
  useLocation,
  useNavigate,
  type NavigationState,
} from '@/lib/navigation';
import { parseGameConnection } from '@/features/game/connection';

const lobbies: Record<string, string> = {
  'webludo/classic-automatch': '/ludo-web',
  'webludo/classic-manual': '/web-manual',
  'webludo/token-automatch': '/2-token',
  'webludo/token-manual': '/3-token',
  'webludo/1token-automatch': '/1-token',
  'webludo/quick-automatch': '/quick-ludo',
  'webludo/snl-automatch': '/snl',
  'webludo/classic4p-automatch': '/multiplayer',
  'webludo/tournament-automatch': '/ludo-tournament',
};
const localGames: Record<string, string> = {
  '/ludo-web': '/ludo-classic-game',
  '/web-manual': '/ludo-classic-game',
  '/1-token': '/1-token-game',
  '/snl': '/snl-game',
  '/ludo-tournament': '/ludo-tournament-game',
};
function restoredState(): NavigationState | null {
  try {
    return (
      JSON.parse(localStorage.getItem('location') || 'null')?.state ?? null
    );
  } catch {
    return null;
  }
}
export default function RedirectedGame() {
  const { state } = useLocation();
  const [fallback] = useState(restoredState);
  const session = state ?? fallback;
  const raw =
    typeof session?.gameUrl === 'string'
      ? session.gameUrl
      : session?.gameUrl?.current;
  const lobby = lobbies[session?.gameMode ?? ''] ?? '/ludo-web';
  const route = localGames[lobby];
  const connection = parseGameConnection(raw);
  const frameUrl = connection && raw ? raw.split('?')[0] : '';
  const ref = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    if (!frameUrl || !raw) {
      navigate(lobby, { replace: true });
      return;
    }
    if (state) localStorage.setItem('location', JSON.stringify({ state }));
    if (route) {
      navigate(route, {
        replace: true,
        state: { gameUrl: raw, gameMode: session?.gameMode },
      });
      return;
    }
    const origin = new URL(frameUrl).origin;
    function received(event: MessageEvent) {
      if (
        event.origin === origin &&
        event.source === ref.current?.contentWindow &&
        event.data === 'Hello from iframe!'
      )
        setReady(true);
    }
    const hidden = () => {
      if (document.visibilityState !== 'visible')
        navigate(lobby, { replace: true });
    };
    window.addEventListener('message', received);
    document.addEventListener('visibilitychange', hidden);
    return () => {
      window.removeEventListener('message', received);
      document.removeEventListener('visibilitychange', hidden);
    };
  }, [raw, lobby, route, frameUrl, session?.gameMode, state, navigate]);
  if (!frameUrl || route) return null;
  return (
    <>
      {!ready && (
        <div className="loader-sec">
          <img src="/media/lp_loading_animation.gif" alt="Loading game" />
        </div>
      )}
      <div className="iframe-sub-sec">
        <iframe
          title="Ludo Room"
          id="mainframe"
          src={frameUrl}
          width="100%"
          height="100%"
          ref={ref}
          onLoad={() =>
            ref.current?.contentWindow?.postMessage(
              connection,
              new URL(frameUrl).origin,
            )
          }
        />
      </div>
    </>
  );
}
