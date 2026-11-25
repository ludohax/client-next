import GameScreen from '../GameScreen';
import Game from './LudoGamePlay';
export default function Play() {
  return <GameScreen lobby="/1-token" Game={Game} />;
}
