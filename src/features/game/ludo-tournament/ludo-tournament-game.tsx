import GameScreen from '../GameScreen';
import Game from './TournamentGamePlay';
export default function Play() {
  return <GameScreen lobby="/ludo-tournament" Game={Game} />;
}
