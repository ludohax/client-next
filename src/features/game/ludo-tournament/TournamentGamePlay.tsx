import GameCanvas, { type MatchProps } from '../GameCanvas';
import config from './scripts/config';
import Level from './scenes/Level';
import Preload from './scenes/Preload';
import Boot from './scenes/Boot';

const game = {
  Level,
  Preload,
  Boot,
  config,
  configured: Boolean(process.env.NEXT_PUBLIC_LUDO_TOURNAMENT_PROTOCOL_KEY),
};
export default function Play(props: MatchProps) {
  return <GameCanvas {...props} game={game} />;
}
