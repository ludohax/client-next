import Phaser from 'phaser';
import { useEffect, useRef } from 'react';
import { useNavigate, Link } from '@/lib/navigation';
import type { GameConnection } from '@/lib/models';

export interface MatchProps {
  data: GameConnection;
  lobby: string;
}
interface GameDefinition {
  config: { width: number; height: number; title: string; version: string };
  Level: new () => Phaser.Scene;
  Preload: new () => Phaser.Scene;
  Boot: new () => Phaser.Scene;
  configured: boolean;
}

export default function GameCanvas({
  data,
  lobby,
  game,
}: { game: GameDefinition } & MatchProps) {
  const parent = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  useEffect(() => {
    if (!parent.current || !game.configured) return;
    const { width, height, title, version } = game.config;
    const instance = new Phaser.Game({
      type: Phaser.AUTO,
      parent: parent.current,
      width,
      height,
      title,
      version,
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
      audio: { disableWebAudio: false },
    });
    instance.registry.set('navigate', navigate);
    instance.registry.set('lobby', lobby);
    instance.scene.add('Level', game.Level);
    instance.scene.add('Preload', game.Preload);
    instance.scene.add('Boot', game.Boot, true, data);
    return () => instance.destroy(true);
  }, [data, game, lobby, navigate]);
  if (!game.configured)
    return (
      <div role="status">
        This game is unavailable in this environment.{' '}
        <Link to={lobby}>Return to the lobby</Link>
      </div>
    );
  return (
    <>
      <div className="snl-loader-sec" id="snl-loader-sec">
        <img src="/media/lp_loading_animation.gif" alt="Loading game" />
      </div>
      <div className="iframe-sub-sec">
        <div
          ref={parent}
          id="snl-game-division"
          style={{ maxWidth: window.innerWidth <= 720 ? '720px' : '480px' }}
        />
      </div>
    </>
  );
}
