import GameScreen from '../GameScreen';
import Game from './SNLGamePlay';
export default function Play() {
  return <GameScreen lobby="/snl" Game={Game} />;
}
