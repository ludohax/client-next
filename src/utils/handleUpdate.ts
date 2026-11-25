import type { CommissionSchedule } from '@/lib/models';
import type { Customer, Challenge } from '@/lib/models';
// the following handle functions are responsible for handling
// a socket.io event update-v2 the previous update event used
// to get entire array of each type of challenges, but now it
// only gets the ones that has been modified, deleted or added
type ListSetter = React.Dispatch<React.SetStateAction<Challenge[]>>;
interface UpdateContext {
  currentUser: Pick<Customer, '_id'>;
  isInitial: boolean;
  thisPlayersRunningChallenges?: boolean;
  setMyChallenges: ListSetter;
  setPlayableChallenges: ListSetter;
  setMyRunningChallenges: ListSetter;
  setRunningChallenges: ListSetter;
  commissionData: CommissionSchedule | null;
}
export type ChallengeUpdate = UpdateContext & { category: string } & (
    | { query: 'remove'; challenges: string[] }
    | { query: 'add' | 'modify'; challenges: Challenge[] }
  );
export function handleCombinedChallengeAdd({
  challenges: _challenges,
  isInitial,
  setMyChallenges,
  setPlayableChallenges,
  currentUser,
  commissionData,
}: {
  commissionData: CommissionSchedule | null;
  challenges: Challenge[];
  isInitial: boolean;
  setMyChallenges: React.Dispatch<React.SetStateAction<Challenge[]>>;
  setPlayableChallenges: React.Dispatch<React.SetStateAction<Challenge[]>>;
  currentUser: Pick<Customer, '_id'>;
}) {
  const challenges = _challenges.map(addPrizeToChallenge(commissionData));
  const myChallenges = challenges.filter(
    (challenge) => challenge.creator === currentUser._id,
  );
  const playableChallenges = challenges.filter((challenge) => {
    if (
      challenge.state === 'requested' &&
      challenge.player !== currentUser._id
    ) {
      return false;
    }
    return challenge.creator !== currentUser._id;
  });
  if (isInitial) {
    setMyChallenges(myChallenges);
    setPlayableChallenges(playableChallenges);
    return;
  }
  setMyChallenges((prev) => {
    const prevIds = new Set(prev.map((challenge) => challenge._id));
    return [
      ...myChallenges.filter((challenge) => !prevIds.has(challenge._id)),
      ...prev,
    ];
  });
  setPlayableChallenges((prev) => {
    const prevIds = new Set(prev.map((challenge) => challenge._id));
    return [
      ...prev,
      ...playableChallenges.filter((challenge) => !prevIds.has(challenge._id)),
    ];
  });
}
export function handleRunningChallengeAdd({
  challenges: _challenges,
  isInitial,
  thisPlayersRunningChallenges,
  setMyRunningChallenges,
  setRunningChallenges,
  currentUser,
  commissionData,
}: {
  commissionData: CommissionSchedule | null;
  challenges: Challenge[];
  isInitial: boolean;
  thisPlayersRunningChallenges?: boolean;
  setMyRunningChallenges: React.Dispatch<React.SetStateAction<Challenge[]>>;
  setRunningChallenges: React.Dispatch<React.SetStateAction<Challenge[]>>;
  currentUser: Pick<Customer, '_id'>;
}) {
  const challenges = _challenges.map(addPrizeToChallenge(commissionData));
  const filteredMyRuningChallenges = challenges.filter(
    (challenge) =>
      challenge.creator === currentUser._id ||
      challenge.player === currentUser._id,
  );
  const filteredRunningChallenges = challenges.filter(
    (challenge) =>
      challenge.creator !== currentUser._id &&
      challenge.player !== currentUser._id,
  );
  if (thisPlayersRunningChallenges) {
    setMyRunningChallenges(filteredMyRuningChallenges);
    return;
  }
  if (isInitial && !thisPlayersRunningChallenges) {
    setRunningChallenges(filteredRunningChallenges);
    return;
  }
  if (filteredMyRuningChallenges.length > 0) {
    setMyRunningChallenges((prev) => {
      const prevIds = new Set(prev.map((challenge) => challenge._id));
      const uniqueChallanges = filteredMyRuningChallenges.filter(
        (challenge) => !prevIds.has(challenge._id),
      );
      return [...prev, ...uniqueChallanges];
    });
  }
  if (filteredRunningChallenges.length > 0) {
    setRunningChallenges((prev) => {
      if (prev.length >= 50) return prev;
      const prevIds = new Set(prev.map((challenge) => challenge._id));
      const uniqueChallanges = filteredRunningChallenges.filter(
        (challenge) => !prevIds.has(challenge._id),
      );
      return [...prev, ...uniqueChallanges];
    });
  }
}

export function handleCombinedChallengeModify(
  data: UpdateContext & { challenges: Challenge[] },
) {
  const { challenges, setMyChallenges, setPlayableChallenges, currentUser } =
    data;
  const challengeIds: Record<string, number> = {};
  const removeList: string[] = [];
  const addList: Challenge[] = [];
  challenges.forEach((challenge, index) => {
    if (
      challenge.creator !== currentUser._id &&
      challenge.state === 'open' &&
      challenge.lastRequestedPlayer !== currentUser._id
    ) {
      addList.push(challenge);
      return;
    }
    if (
      challenge.state === 'requested' &&
      challenge.creator !== currentUser._id &&
      challenge.player !== currentUser._id
    ) {
      removeList.push(challenge._id);
      return;
    }

    challengeIds[challenge._id] = index;
  });

  if (addList.length > 0) {
    handleCombinedChallengeAdd({
      ...data,
      challenges: addList,
    });
  }

  if (removeList.length > 0) {
    setPlayableChallenges((prev) => {
      return prev.filter((challenge) => !removeList.includes(challenge._id));
    });
  }

  if (Object.keys(challengeIds).length === 0) return;
  setMyChallenges((prev) => {
    return prev.map((challenge) =>
      challengeIds[challenge._id] !== undefined
        ? challenges[challengeIds[challenge._id]]
        : challenge,
    );
  });
  setPlayableChallenges((prev) => {
    return prev.map((challenge) =>
      challengeIds[challenge._id] !== undefined
        ? challenges[challengeIds[challenge._id]]
        : challenge,
    );
  });
}

const calculatePrizeAmount = (
  amount: number,
  commissionData: CommissionSchedule | null,
  gameMode: string | number,
) => {
  if (!commissionData) {
    return 0;
  }

  if (
    commissionData?.modeWiseStaticRates &&
    commissionData.modeWiseStaticRates[gameMode] !== undefined
  ) {
    const commissionPercentage = commissionData.modeWiseStaticRates[gameMode];
    return parseFloat(
      (amount + amount - (amount * commissionPercentage) / 100).toFixed(2),
    );
  }

  if (commissionData?.standardRatesAboveAndEqual) {
    const thresholds = Object.keys(commissionData.standardRatesAboveAndEqual)
      .map(Number)
      .sort((a, b) => b - a);

    for (const threshold of thresholds) {
      if (amount >= threshold) {
        const commissionPercentage =
          commissionData.standardRatesAboveAndEqual[threshold];
        return parseFloat(
          (amount + amount - (amount * commissionPercentage) / 100).toFixed(2),
        );
      }
    }
  }

  return 0;
};

function addPrizeToChallenge(commissionData: CommissionSchedule | null) {
  return (challenge: Challenge) => {
    return {
      ...challenge,
      prize: calculatePrizeAmount(
        challenge.amount,
        commissionData,
        challenge.gameMode,
      ),
    };
  };
}

export function handleUpdate(data: ChallengeUpdate) {
  const {
    query,
    category,
    challenges,
    setMyChallenges,
    setPlayableChallenges,
    setMyRunningChallenges,
    setRunningChallenges,
    commissionData: _commissionData,
  } = data;

  if (query === 'add' && category === 'combined-challenges')
    handleCombinedChallengeAdd(data);
  if (query === 'add' && category === 'running-challenges')
    handleRunningChallengeAdd(data);
  if (query === 'modify' && category === 'combined-challenges')
    handleCombinedChallengeModify(data);
  if (query === 'remove' && category === 'combined-challenges') {
    setMyChallenges((prev) =>
      prev.filter((challenge) => !challenges.includes(challenge._id)),
    );
    setPlayableChallenges((prev) =>
      prev.filter((challenge) => !challenges.includes(challenge._id)),
    );
  }
  if (query === 'remove' && category === 'running-challenges') {
    setMyRunningChallenges((prev) =>
      prev.filter((challenge) => !challenges.includes(challenge._id)),
    );
    setRunningChallenges((prev) =>
      prev.filter((challenge) => !challenges.includes(challenge._id)),
    );
  }
}
