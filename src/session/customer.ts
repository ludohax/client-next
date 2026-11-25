export interface LevelDetails {
  level: number;
  title: string;
  privileges: {
    games: { maxAmountPerGame: number; appModeAllowed?: boolean };
    deposit: { maxPerTransaction: number };
    withdraw: { maxPerTransaction: number; perTransactionLimit?: number };
  };
}
export interface Customer {
  _id: string;
  username: string;
  fullName: string;
  phone: string;
  email?: string;
  otpConfirmed: boolean;
  wallet: number;
  wallet2: number;
  diamondsBalance: number;
  referBallance: number;
  totalRefer: number;
  avatar: string;
  isVerified: boolean;
  appModeAllowed: boolean;
  isTestAccount: boolean;
  displayFirstDepositPopup: boolean;
  supportBlocked?: boolean;
  dummyModeAccount?: boolean;
  pan?: { status?: string; name?: string; panNumber?: string } | null;
  levelDetails: LevelDetails;
  playerInfo: Record<string, number>;
  lastUsedUpiIdForWithdraw?: string;
}
export const guest: Customer = {
  _id: '',
  username: '',
  fullName: '',
  phone: '',
  otpConfirmed: false,
  wallet: 0,
  wallet2: 0,
  diamondsBalance: 0,
  referBallance: 0,
  totalRefer: 0,
  avatar: '',
  isVerified: false,
  appModeAllowed: false,
  isTestAccount: false,
  displayFirstDepositPopup: false,
  playerInfo: {},
  levelDetails: {
    level: 0,
    title: '',
    privileges: {
      games: { maxAmountPerGame: 0 },
      deposit: { maxPerTransaction: 0 },
      withdraw: { maxPerTransaction: 0 },
    },
  },
};
