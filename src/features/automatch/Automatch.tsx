import { socketSubscriptions } from '@/lib/socketSubscriptions';
import type { MatchOffer, FreeChallenge } from '@/lib/models';
import type { Challenge, CommissionSchedule } from '@/lib/models';
import type { Customer } from '@/lib/models';
import { useEffect, useState, useContext, useRef } from 'react';
import { useNavigate } from '@/lib/navigation';
import ViewResult from '../../components/ViewResult';
import {
  fetchRunningGames,
  IS_DEV,
  subscribePush,
  fetchFreeRunningGames,
} from '../../utils';
import {
  MyRunningChallenge,
  AutomatchChallenge,
  MultiplayerChallenge,
} from '../../components/Challenges';
import { handleUpdate } from '../../utils/handleUpdate';
import RoomCodeBottomsheet from '../../components/RoomCodeBottomSheet';
import HeaderSection from '../../components/HeaderSection';
import ErrorPopup from '../../components/popupScreens/ErrorPopup';
import { UserContext } from '../../hook/User';
import { API_URL, getHeader } from '../../utils';
import LoadingSpinner from '../../components/LoadingSpinner';
import VideoOffcanvas from '../../components/VideoOffcanvas';
const playSound = '/media/sounds/play.mp3';
const headerBannerImg = '/media/games/header_banner.webp';
const playIcon = '/media/icons/btn_play.png';
const snl_bannerImg = '/media/games/snl_banner.webp';

const fetchGameCommissions = async () => {
  try {
    const response = await fetch(`${API_URL}/user/game-commissions`, {
      method: 'GET',
      mode: 'cors',
      headers: getHeader(),
    });

    const data = await response.json();

    if (data.success) {
      return data.data;
    } else {
      console.error('Error fetching game commissions:', data.message);
      return null;
    }
  } catch (error) {
    console.error('Error fetching game commissions:', error);
    return null;
  }
};

const fetchGameListData = async (gameMode: string) => {
  try {
    const response = await fetch(
      `${API_URL}/user/game-list?gameMode=${gameMode}`,
      {
        method: 'GET',
        mode: 'cors',
        headers: getHeader(),
      },
    );

    const data = await response.json();

    if (data.success) {
      return data.data;
    } else {
      console.error('Error fetching game list:', data.message);
      return [];
    }
  } catch (error) {
    console.error('Error fetching game list:', error);
    return [];
  }
};

const calculatePrizeAmount = (
  amount: number,
  commissionData: CommissionSchedule | null,
  gameMode: string | number,
) => {
  if (
    commissionData?.modeWiseStaticRates &&
    commissionData.modeWiseStaticRates[gameMode] !== undefined
  ) {
    const commissionPercentage = commissionData.modeWiseStaticRates[gameMode];
    return amount - (amount * commissionPercentage) / 100;
  }

  if (commissionData?.standardRatesAboveAndEqual) {
    const thresholds = Object.keys(commissionData.standardRatesAboveAndEqual)
      .map(Number)
      .sort((a, b) => b - a);

    for (const threshold of thresholds) {
      if (amount >= threshold) {
        const commissionPercentage =
          commissionData.standardRatesAboveAndEqual[threshold];
        return amount - (amount * commissionPercentage) / 100;
      }
    }
  }
  return amount;
};

const fetchInitialChallenges = (
  mode: string,
  gameListData: { amount: number; prize?: number; locked?: boolean }[] = [],
  commissionsData: CommissionSchedule | null = null,
) => {
  const challenges: MatchOffer[] = [];

  if (gameListData.length > 0) {
    for (const item of gameListData) {
      challenges.push({
        amount: item.amount,
        prize:
          item.prize !== undefined
            ? item.prize
            : calculatePrizeAmount(item.amount, commissionsData, mode),
        _id: item.amount,
        redirectedFrom: mode,
        waitingCount: 0,
        isWaiting: false,
        locked: item.locked,
      });
    }
  }
  return challenges;
};

const setStateForOneSec = (
  setState: (value: string) => void,
  value: string,
) => {
  setState(value);
  setTimeout(() => setState(''), 1000);
};

const bannerConfig: Record<
  string,
  { image: string; name: string; headerTitle?: string }
> = {
  'appludo/classic-automatch': {
    image: headerBannerImg,
    name: 'App Ludo Classic',
    headerTitle: 'App Ludo Lite',
  },
  'webludo/classic-automatch': {
    image: headerBannerImg,
    name: 'LITE',
    headerTitle: 'Classic Ludo',
  },
  'webludo/classic_dummy-automatch': {
    image: headerBannerImg,
    name: 'Classic',
    headerTitle: 'Classic Ludo',
  },
  'webludo/token-automatch': {
    image: headerBannerImg,
    name: 'Web Ludo',
    headerTitle: 'Token Ludo',
  },
  'webludo/token_dummy-automatch': {
    image: headerBannerImg,
    name: 'Web Ludo',
    headerTitle: 'Token Ludo',
  },
  'webludo/1token-automatch': {
    image: headerBannerImg,
    name: 'Fast',
    headerTitle: '1 Token Ludo',
  },
  'webludo/1token_dummy-automatch': {
    image: headerBannerImg,
    name: 'Fast',
    headerTitle: '1 Token Ludo',
  },
  'webludo/quick-automatch': {
    image: headerBannerImg,
    name: 'Quick Mode',
    headerTitle: 'Quick Mode',
  },
  'webludo/snl-automatch': {
    image: snl_bannerImg,
    name: 'S & L',
    headerTitle: 'Snakes & Ladders',
  },
  'webludo/multiplayer-automatch': {
    image: headerBannerImg,
    name: 'Web Ludo Multiplayer',
  },
};

const Automatch = ({
  currentUser,
  socket: localScopeSocket,
  socketInitiated,
  fetchUser,
  mode,
  subCategory,
}: {
  currentUser: Customer;
  socket: import('socket.io-client').Socket | null;
  socketInitiated: boolean;
  fetchUser: () => Promise<void>;
  mode: string;
  subCategory?: string;
}) => {
  const navigate = useNavigate();

  const [viewInfo, setViewInfo] = useState<Partial<Challenge>>({});
  const [showViewInfo, setShowViewInfo] = useState(false);
  const handleViewClose = () => setShowViewInfo(false);
  const handleViewShow = () => setShowViewInfo(true);
  const [openRoomCodeSheet, setOpenRoomCodeSheet] = useState(false);
  const [amount, setAmount] = useState<number | null>(null);
  const [roomCodeLoading, setRoomCodeLoading] = useState(false);

  const [errorPopupMessage, setErrorPopupMessage] = useState('');
  const [showErrorPopup, setShowErrorPopup] = useState(false);
  const { userInCtx } = useContext(UserContext);
  const prevPrizesRef = useRef<Record<string, number | string>>({});

  const [showVideoOffcanvas, setShowVideoOffcanvas] = useState(false);
  const getVideoUrl = (mode: string | number) => {
    const videoMapping: Record<string, string> = {
      'webludo/classic-automatch':
        'https://assets.ludoroom.co/LP-Classic-Ludo.mp4',
      'webludo/1token-automatch': 'https://assets.ludoroom.co/LP-1-Token.mp4',
      'webludo/snl-automatch': 'https://assets.ludoroom.co/LP-Snakes.mp4',
    };
    return videoMapping[mode] || '';
  };

  const handleClose = () => {
    setRoomCodeLoading(false);
    setOpenRoomCodeSheet(false);
  };

  const [myRunningChallenges, setMyRunningChallenges] = useState<Challenge[]>(
    [],
  );
  const [playableChallenges, setPlayableChallenges] = useState<MatchOffer[]>(
    [],
  );
  const [loading, setLoading] = useState(true);
  const [commissionData, setCommissionData] =
    useState<CommissionSchedule | null>(null);

  useEffect(() => {
    const loadCommissionData = async () => {
      const data = await fetchGameCommissions();
      setCommissionData(data);
    };

    loadCommissionData();
  }, []);

  useEffect(() => {
    const loadGameListData = async () => {
      setLoading(true);

      const currentPrizesMap: Record<string, number> = {};
      playableChallenges.forEach((challenge) => {
        if (challenge.prize !== undefined) {
          currentPrizesMap[challenge._id] = challenge.prize;
        }
      });

      const gameListData = await fetchGameListData(mode);
      const newChallenges = fetchInitialChallenges(
        mode,
        gameListData,
        commissionData,
      );

      const updatedChallenges = newChallenges.map((challenge) => {
        if (currentPrizesMap[challenge._id] !== undefined) {
          return {
            ...challenge,
            prize: currentPrizesMap[challenge._id],
          };
        }
        return challenge;
      });

      setPlayableChallenges(updatedChallenges);
      setLoading(false);
    };

    if (commissionData) {
      loadGameListData();
    }
  }, [mode, commissionData]);

  const [freeChallenge, setFreeChallenge] = useState<FreeChallenge>();

  useEffect(() => {
    const handleFetch = async () => {
      try {
        const data = await fetchFreeRunningGames();
        setFreeChallenge(data);
      } catch (error) {
        console.error('Error fetching free running games:', error);
      }
    };
    handleFetch();
  }, []);

  const [maxRequest, setMaxRequest] = useState('');
  const [low, setLow] = useState('');
  const [cancelled, setCancelled] = useState('');

  useEffect(() => {
    subscribePush();
  }, []);

  useEffect(() => {
    if (!localScopeSocket || !commissionData || loading) return;
    localScopeSocket?.emit('init', {
      awaitingForChallenges: true,
      gameMode: mode,
      subCategory,
    });
  }, [mode, subCategory, localScopeSocket, commissionData, loading]);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  useEffect(() => {
    if (!socketInitiated) return;
    localScopeSocket?.emit('init', {
      awaitingForChallenges: true,
      gameMode: mode,
      subCategory,
    });
  }, [currentUser, socketInitiated, localScopeSocket, mode, subCategory]);

  useEffect(() => {
    if (!commissionData) return;
    fetchRunningGames(setMyRunningChallenges, commissionData);
  }, [commissionData]);

  useEffect(() => {
    const subscriptions = socketSubscriptions(localScopeSocket);
    if (!currentUser._id) return;
    window.scrollTo(0, 0);
    try {
      subscriptions.on('rate-limited', () => {
        setErrorPopupMessage(
          'Too many requests. Please try again after sometime.',
        );
        setShowErrorPopup(true);
      });

      subscriptions.on('error', ({ message }: { message: string }) => {
        setRoomCodeLoading(false);
        setErrorPopupMessage(message);
        setShowErrorPopup(true);
      });

      subscriptions.on('update-v2', (data) => {
        const modifiedData = {
          ...data,
          isInitial: true,
          currentUser,
          setMyRunningChallenges,
          setRunningChallenges: () => {},
          setPlayableChallenges: () => {},
          setMyChallenges: () => {},
          commissionData,
        };

        handleUpdate(modifiedData);
      });

      subscriptions.on('automatch/currently-playing', (data) => {
        const mapIdToPlayingCount = data.reduce(
          (
            acc: Record<string, number>,
            curr: { _id: string; playing: number },
          ) => {
            acc[curr._id] = curr.playing;
            return acc;
          },
          {},
        );
        setPlayableChallenges((prev) =>
          prev.map((challenge) => ({
            ...challenge,
            currentlyPlaying: mapIdToPlayingCount[challenge._id] || 0,
          })),
        );
      });

      subscriptions.on('max-request', (id) =>
        setStateForOneSec(setMaxRequest, id),
      );
      subscriptions.on('automatch/exit', (id) => {
        setPlayableChallenges((prev) =>
          prev.map((challenge) => ({
            ...challenge,
            waiting: challenge._id === id ? false : challenge.waiting,
          })),
        );
        setStateForOneSec(setCancelled, id);
      });
      subscriptions.on('low-balance', (id) => setStateForOneSec(setLow, id));
      subscriptions.on(
        'webludo/redirect',
        ({ gameUrl, gameMode }: { gameUrl: string; gameMode: string }) => {
          navigate('/web-ludo', {
            state: { gameUrl, gameMode },
          });
        },
      );
      subscriptions.on(
        'webludo/start',
        ({
          gameMode,
          id,
          gameUrl,
        }: {
          gameMode: string;
          id: string;
          gameUrl: string;
        }) => {
          try {
            const audioRef = new Audio(playSound);
            audioRef.play();
          } catch (err) {}
          const gameHost = gameMode.split('/')[0];
          switch (gameHost) {
            case 'webludo': {
              navigate('/web-ludo', {
                state: { gameUrl, gameMode },
              });
              break;
            }
            case 'appludo': {
              navigate('/game/' + id);
              break;
            }
            default:
          }
        },
      );

      subscriptions.on('waiting', (id) => {
        setPlayableChallenges((prev) =>
          prev.map((challenge) => ({
            ...challenge,
            waiting: challenge._id === id,
          })),
        );
        setOpenRoomCodeSheet(false);
      });

      subscriptions.on(
        'redirect',
        ({ user, to, viewInfo, importantRedirect }) => {
          if (importantRedirect && to) {
            navigate(to);
          } else if (user === 'everyone' || user === currentUser._id) {
            if (viewInfo) {
              setViewInfo(viewInfo);
              handleViewShow();
            }
          }
        },
      );

      localScopeSocket?.io.on('reconnect', async () => {
        try {
          const gameListData = await fetchGameListData(mode);

          const challenges = fetchInitialChallenges(
            mode,
            gameListData,
            commissionData,
          );

          setPlayableChallenges(challenges);

          localScopeSocket?.emit('init', {
            awaitingForChallenges: true,
            gameMode: mode,
            subCategory,
          });
        } catch (err) {
          if (IS_DEV) {
            console.log('Reconnection error:', err);
          }
          setErrorPopupMessage('Connection error. Please refresh the page.');
          setShowErrorPopup(true);
        }
      });

      subscriptions.on('multiplayer/waiting-players/update', (data) => {
        const { amount, playerCount } = data;
        setPlayableChallenges((prev) => {
          const updated = prev.map((challenge) => {
            if (challenge._id === amount) {
              challenge.waitingCount = playerCount;
            }
            return challenge;
          });
          return updated;
        });
      });
      function addWaitingFlags(amounts: number[], flag = true) {
        const waitingAmounts = new Set(amounts);
        setPlayableChallenges((prev) => {
          return prev.map((challenge) => {
            if (!waitingAmounts.has(challenge.amount)) return challenge;
            return {
              ...challenge,
              isWaiting: flag,
            };
          });
        });
      }
      subscriptions.on('automatch/waiting/add', (amounts) => {
        addWaitingFlags(amounts);
      });
      subscriptions.on('automatch/waiting/remove', (amounts) => {
        addWaitingFlags(amounts, false);
      });

      subscriptions.on(
        'multiplayer/waiting-players/initial',
        (waitingPlayers) => {
          setPlayableChallenges((playableChallenges) => {
            const updatedPlayableChallenges = playableChallenges.map(
              (challenge) => {
                const waitingPlayer = waitingPlayers.find(
                  (game: { amount: number; playerCount: number }) =>
                    game.amount === challenge._id,
                );
                if (waitingPlayer) {
                  challenge.waitingCount = waitingPlayer.playerCount;
                }
                return challenge;
              },
            );
            return updatedPlayableChallenges;
          });
        },
      );
      subscriptions.on('automatch/roomcode-bottomsheet/open', () => {
        setOpenRoomCodeSheet(true);
      });

      const visibilitychangeHandler = () => {
        if (!document.hidden) {
          const currentPrizesMap: Record<string, number> = {};
          playableChallenges.forEach((challenge) => {
            if (challenge.prize !== undefined) {
              currentPrizesMap[challenge._id] = challenge.prize;
            }
          });

          localScopeSocket?.emit('init', {
            awaitingForChallenges: true,
            gameMode: mode,
            subCategory,
            preservePrices: true,
          });
          prevPrizesRef.current = currentPrizesMap;
          return;
        }
        localScopeSocket?.emit('page_change');
        setPlayableChallenges((prevChallenges) =>
          prevChallenges.map((challenge) => ({
            ...challenge,
            waiting: false,
          })),
        );
      };
      document.addEventListener('visibilitychange', visibilitychangeHandler);

      return () => {
        localScopeSocket?.emit('page_change');
        subscriptions.dispose();
        document.removeEventListener(
          'visibilitychange',
          visibilitychangeHandler,
        );
      };
    } catch (err) {
      if (IS_DEV) {
        console.log('error:', err);
      }
    }
  }, [currentUser, socketInitiated, commissionData]);

  const ChallengeComponent =
    mode === 'webludo/multiplayer-automatch'
      ? MultiplayerChallenge
      : AutomatchChallenge;

  const bannerConfiguration = bannerConfig[mode] || {
    image: headerBannerImg,
    name: 'Ludo Game',
    headerTitle: 'Ludo Game',
  };

  return (
    <div className="d-flex flex-column">
      <>
        <HeaderSection
          showBackButton={true}
          backUrl="/"
          title={bannerConfiguration.headerTitle}
          amount={true}
        />
        <div className="position-relative">
          <img
            src={bannerConfiguration.image}
            alt={bannerConfiguration.name}
            style={{
              width: '100%',
              height: '160px',
              objectFit: 'cover',
              marginBottom: '10px',
            }}
          />
          {
            //<div
            //className="position-absolute align-items-center"
            //style={{
            //top: '15%',
            //padding: '2px 10px',
            //backgroundColor: 'white',
            //borderTopRightRadius: '20px',
            //borderBottomRightRadius: '20px',
            //fontFamily: 'Poppins',
            //fontSize: '17px',
            //fontWeight: '600',
            //}}
            //>
            //{bannerConfiguration.name}
            //<img
            //src={playIcon}
            //onClick={(e) => {
            //e.stopPropagation();
            //setShowVideoOffcanvas(true);
            //}}
            //alt="play"
            //width="23px"
            //height="23px"
            //style={{ marginTop: '-2px', marginLeft: '5px' }}
            ///>
            //</div>
          }
        </div>
        {loading ? (
          <LoadingSpinner />
        ) : (
          <>
            {myRunningChallenges.length > 0 && (
              <div id="my-running-challenge-list" className="px-2 m-0">
                {myRunningChallenges.map(
                  (challenge) =>
                    challenge && (
                      <MyRunningChallenge
                        challenge={challenge}
                        key={challenge?._id}
                        freeChallenge={freeChallenge}
                        localScopeSocket={localScopeSocket}
                        isCreator={challenge?.creator === currentUser?._id}
                      />
                    ),
                )}
              </div>
            )}

            {playableChallenges.length > 0 ? (
              <div id="playable-challange-list" className="m-0 px-2">
                {playableChallenges.map(
                  (challenge) =>
                    challenge && (
                      <ChallengeComponent
                        mode={mode}
                        subCategory={subCategory}
                        key={challenge?._id}
                        challenge={challenge}
                        cancelled={cancelled}
                        maxRequest={maxRequest}
                        freeChallenge={freeChallenge}
                        low={low}
                        localScopeSocket={localScopeSocket}
                        setAmount={setAmount}
                        onRequestCancel={() => {
                          const updated = playableChallenges.map((c) => {
                            if (c._id === challenge._id) {
                              c.waitingCount = Math.max(
                                0,
                                (c.waitingCount ?? 0) - 1,
                              );
                            }
                            return c;
                          });

                          setPlayableChallenges(updated);
                        }}
                        user={userInCtx}
                      />
                    ),
                )}
              </div>
            ) : (
              <div className="text-center my-4">No challenges available</div>
            )}
          </>
        )}
        <ViewResult
          viewInfo={viewInfo}
          show={showViewInfo}
          handleClose={handleViewClose}
        />
        <RoomCodeBottomsheet
          show={openRoomCodeSheet}
          handleClose={handleClose}
          handleSubmit={(roomCode) => {
            setRoomCodeLoading(true);
            localScopeSocket?.emit('automatch/bid', {
              amount: amount,
              test: window.location.hostname.includes('test'),
              mode,
              roomCode,
            });
          }}
          loading={roomCodeLoading}
        />

        <VideoOffcanvas
          show={showVideoOffcanvas}
          onHide={() => setShowVideoOffcanvas(false)}
          videoUrl={getVideoUrl(mode)}
        />

        <ErrorPopup
          show={showErrorPopup}
          onClose={() => setShowErrorPopup(false)}
          errorMessage={errorPopupMessage}
        />
      </>
    </div>
  );
};

export default Automatch;
