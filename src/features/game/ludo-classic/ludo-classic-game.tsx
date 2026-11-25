import GameScreen from '../GameScreen';
import Game from './LudoGamePlay';
export default function Play() {
  return <GameScreen lobby="/ludo-web" Game={Game} />;
}
