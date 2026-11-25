export type { Customer } from '@/session/customer';
export type { DepositOrder } from './navigation';

export interface BankAccount {
  accountNumber: string;
  ifsc: string;
  accountType: string;
  accountHolderName?: string;
}
export interface Challenge {
  _id: string;
  creator: string;
  player: string;
  creatorUsername: string;
  playerUsername: string;
  creatorAvatar: string;
  playerAvatar: string;
  gameMode: string;
  amount: number;
  prize: number;
  code: string;
  result?: string;
  resultScreenshoot?: string;
  state: string;
  waiting: boolean;
  isWaiting: boolean;
  waitingCount: number;
  currentlyPlaying: number;
  lastRequestedPlayer: string;
  gameUrl: string;
  locked?: boolean;
  restrictedOpponent?: string;
}
export interface FreeChallenge {
  _id: string;
  reward: number;
  availableAfter: string;
  gameMode: string;
  isPlayable: boolean;
  success: boolean;
  isFreeGameRunning: boolean;
}
export interface Prize {
  rank: number;
  prize: number;
  prizeTitle?: string;
  amount: number;
  startRank: number;
  endRank: number;
  from: number;
  to: number;
}
export interface Tournament {
  _id: string;
  id: string;
  name: string;
  status: string;
  firstPrize: number;
  entryFee: number;
  maxEntries: number;
  entriesLeft: number;
  allowedEntriesPerUser: number;
  gameUrl: string;
  nEntries: number;
  nWinners: number;
  prizes: Prize[];
  prizePool: number;
  isDisabled: boolean;
  winInstant: number;
  assuredWinners: number;
  isFree: boolean;
  entryFeeMultiplier: number;
  megaTournament: string;
  tournaments: Tournament[];
}
export interface Coupon {
  code: string;
  minDepositAmount: number;
  discountPercent: number;
  maxCashbackAmount: number;
  cashbackRange: { from: number; to?: number; cashback: number }[];
  isOneTimeUse: boolean;
  conditionText: string;
}
export interface HistoryEntry {
  _id: string;
  naration: string;
  gameCode: string;
  gameTag: string;
  historyType: string;
  createdAt: string;
  amount: number;
  uniqueId: string;
  closingBalance: number;
  withdrawalStatus: string;
  winnerScreenshot: string;
  utr: string;
  diamondsDelta: number;
  diamondsBalance: number;
  extra: Record<string, unknown>;
}
export interface LeaderboardEntry {
  username: string;
  name: string;
  rank: number;
  points: number;
  prize: number;
  avatar: string;
  image: string;
}
export interface Slide {
  title: string;
  description: string;
  path?: string;
  bgGradient: string;
  icon: string;
  buttonText?: string;
  buttonDesc?: string;
  overlayIcon?: string;
}
export interface GameConnection {
  sGameId: string;
  sUserToken: string;
  sRootUrl: string;
}
export interface GameSettings {
  nPawnMoveDelay: number;
  nSnakeLadderTime: number;
  nInitializeTimer: number;
  nMaxWaitingTime: number;
}
export interface GameParticipant {
  iUserId: string;
  sRootSocket: string;
  nPlayerIndex: number;
  sUserName: string;
  sImage: string;
  aPawn: number[];
  eState: string;
  nTurnMissed: number;
  nChips: number;
  aAutoMovePawn: number[];
  nRank: number;
  nScore: number;
  nMoves: number;
  eUserType: string;
  nColor: number;
  nPureIndex: number;
  nKills: number;
  nDeath: number;
  nSeat: number;
  nPlayerColor?: number;
  avatar?: string;
  nSnakes: number;
  nLadders: number;
  sReason: string;
}
export interface BoardState {
  eGameType: string;
  nDice: number;
  nBoardColor: number;
  aPlayer: {
    user_id: string;
    sToken: string;
    image?: string;
    username?: string;
    name?: string;
  }[];
}

export interface Week {
  week: number;
  year: number;
  status: string;
  dateRange: string;
}
export interface CommissionSchedule {
  modeWiseStaticRates: Record<string, number>;
  standardRatesAboveAndEqual: Record<number, number>;
}
export interface RequiredDocument {
  key: string;
  label: string;
  status: string;
  type?: string;
  rejectionNote?: string;
}
export interface UploadedDocument {
  key: string;
  docKey: string;
  url: string;
  label: string;
  contentType: string;
  fileName: string;
  pdfPasswordRequired: boolean;
  pdfPasswordVerified: boolean;
  uploadedAt?: string;
  createdAt: string;
}
export interface MissingRequest {
  id: string;
  orderId: string;
  amount: number;
  status: string;
  isInboxoPay?: boolean;
  inboxoPayManualVerificationStatus?: string;
  inboxoPayRemarks?: string;
  utr: string;
  paymentTime: string;
  updatedAt: string;
  createdAt: string;
  additionalUploads: UploadedDocument[];
  docsRequiredItems: RequiredDocument[];
  docsRequiredNote: string;
  supportsGatewayUpload: boolean;
  paymentUploadUrl: string;
  paymentUrl: string;
  payment_link: string;
}
export interface UpiApp {
  id: number;
  name: string;
  icon: string;
  link: string | null;
}
export interface CouponResult {
  success: boolean;
  message: string;
}

export interface TournamentEntry {
  _id: string;
  rank: number;
  entryNumber: number;
  score: number;
  won: boolean;
  prizeReceived: string;
  sImage: string;
  username: string;
}
export interface TournamentRanking {
  leaderboard: TournamentEntry[];
  yourEntries: TournamentEntry[];
}

export interface MatchOffer {
  _id: number;
  amount: number;
  prize?: number;
  locked?: boolean;
  isWaiting?: boolean;
  waiting?: boolean;
  waitingCount?: number;
  currentlyPlaying?: number;
  redirectedFrom?: string;
}
export interface WithdrawalDetails {
  withdrawFee?: number;
  extra?: string;
  processTime?: string;
  requestTime?: string;
  status?: string;
  upiId?: string;
  utr?: string;
  vpaFullName?: string;
}
