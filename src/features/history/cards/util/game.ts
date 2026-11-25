const ClassicGame = '/media/icons/history/classic.png';
const TwoTokenGame = '/media/icons/history/2token.png';
const ThreeTokenGame = '/media/icons/history/3token.png';
const OneTokenGame = '/media/icons/history/1token.webp';
const QuickGame = '/media/icons/history/quick.png';
const SnlGame = '/media/icons/history/snl.webp';
const Diamond = '/media/icons/diamond-icon.webp';
const Multiplayer = '/media/icons/history/Multiplayers.webp';
const AppLudo = '/media/icons/history/Ludo_App.webp';
const Tournament = '/media/icons/history/tournament.webp';
const TournmanetFirstRank = '/media/icons/history/tournament_first_rank.svg';
const Leaderboard = '/media/icons/history/leaderboard.svg';

export const getGameAvatar = (gameTag: string) => {
  switch (gameTag) {
    case 'ludo-classic':
      return ClassicGame;
    case 'two-token':
      return TwoTokenGame;
    case 'three-token':
      return ThreeTokenGame;
    case 'ludo-quick':
      return QuickGame;
    case 'one-token':
      return OneTokenGame;
    case 'snl':
      return SnlGame;
    case 'diamond-purchase':
      return Diamond;
    case 'multiPlayer':
      return Multiplayer;
    case 'appludo':
      return AppLudo;
    case 'tournament':
      return Tournament;
    case 'tournament-firstrank':
      return TournmanetFirstRank;
    case 'leaderboard-firstrank':
      return TournmanetFirstRank;
    case 'leaderboard':
      return Leaderboard;
    default:
      return '';
  }
};
