import { socketSubscriptions } from '@/lib/socketSubscriptions';
import type { FreeChallenge } from '@/lib/models';
import type { Challenge, CommissionSchedule } from '@/lib/models';
import type { Customer } from '@/lib/models';
import { useEffect, useState, useContext, SetStateAction } from 'react';
import { Stack } from 'react-bootstrap';
import { useNavigate } from '@/lib/navigation';
import ViewResult from '../../components/ViewResult';
import {
  IS_DEV,
  subscribePush,
  API_URL,
  getHeader,
  fetchFreeRunningGames,
} from '../../utils';
import {
  AutomatchChallenge,
  MyChallenge,
  MyRunningChallenge,
  PlayableChallenge,
  RunningChallenge,
} from '../../components/Challenges';
import { handleUpdate } from '../../utils/handleUpdate';
import RoomCodeBottomsheet from '../../components/RoomCodeBottomSheet';
import HeaderSection from '../../components/HeaderSection';
import ErrorPopup from '../../components/popupScreens/ErrorPopup';
import LoadingSpinner from '../../components/LoadingSpinner';
import { UserContext } from '../../hook/User';
import InsufficientBalancePopup from '../../components/popupScreens/InsufficientBalancePopup';
import VideoOffcanvas from '../../components/VideoOffcanvas';
const playSound = '/media/sounds/play.mp3';
const header_bannerImg = '/media/games/header_banner.webp';
const playIcon = '/media/icons/btn_play.png';
const SPECIAL_AMOUNTS = new Set([10, 20]);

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

const bannerConfig: Record<
  string,
  { image: string; name: string; headerTitle: string }
> = {
  'appludo/classic-manual': {
    image: header_bannerImg,
    name: 'APP',
    headerTitle: 'App Ludo Rich',
  },
  'webludo/classic-manual': {
    image: header_bannerImg,
    name: 'RICH',
    headerTitle: 'Classic Ludo',
  },
};

const MIN_AMOUNT: Record<string, number> = {
  'webludo/classic-manual': 10,
  'webludo/token-manual': 50,
  'appludo/classic-manual': 50,
};

const setStateForOneSec = (
  setState: (value: string) => void,
  value: string,
) => {
  setState(value);
  setTimeout(() => setState(''), 1000);
};

const DEFAULT_MAX_AMOUNT = 50;
const Play = ({
  currentUser,
  socket: localScopeSocket,
  socketInitiated,
  fetchUser,
  mode,
}: {
  currentUser: Customer;
  socket: import('socket.io-client').Socket | null;
  socketInitiated: boolean;
  fetchUser: () => Promise<void>;
  mode: string;
}) => {
  //some functional states
  const navigate = useNavigate();
  const [playAudio, setPlayAudio] = useState(false);
  const [startButton, setStartButton] = useState('');

  const [viewInfo, setViewInfo] = useState<Partial<Challenge>>({});
  const [showViewInfo, setShowViewInfo] = useState(false);
  const handleViewClose = () => setShowViewInfo(false);
  const handleViewShow = () => setShowViewInfo(true);

  //challenges states
  const [myChallenges, setMyChallenges] = useState<Challenge[]>([]);
  const [myRunningChallenges, setMyRunningChallenges] = useState<Challenge[]>(
    [],
  );
  const [playableChallenges, setPlayableChallenges] = useState<Challenge[]>([]);
  const [runningChallenges, setRunningChallenges] = useState<Challenge[]>([]);

  // free challenge states
  const [waiting, setWaiting] = useState(false);
  //const [maxRequest, setMaxRequest] = useState(false);

  const [openRoomCodeSheet, setOpenRoomCodeSheet] = useState(false);

  const [errorPopupTitle, setErrorPopupTitle] = useState('');
  const [errorPopupMessage, setErrorPopupMessage] = useState('');
  const [showErrorPopup, setShowErrorPopup] = useState(false);
  const [loading, setLoading] = useState(true);
  const [roomCodeLoading, setRoomCodeLoading] = useState(false);

  const [commissionData, setCommissionData] =
    useState<CommissionSchedule | null>(null);
  const [challengesLoading, setChallengesLoading] = useState(false);

  const { userInCtx } = useContext(UserContext);
  const userBalance = Number(userInCtx?.wallet) || 0;

  const [amount, setAmount] = useState('');
  const [amountError, setAmountError] = useState('');

  const [maxRequest, setMaxRequest] = useState('');
  const [low, setLow] = useState('');
  const [cancelled, setCancelled] = useState('');
  const [rejected, setRejected] = useState('');
  const [showInsufficientBalancePopup, setShowInsufficientBalancePopup] =
    useState(false);

  const [showVideoOffcanvas, setShowVideoOffcanvas] = useState(false);
  const videoUrl = 'https://assets.ludoroom.co/LP-Classic-Ludo.mp4';
  const getPlaceholderText = () => `Enter Challenge Amount`;
  const maxAmountPerGame =
    currentUser?.levelDetails?.privileges?.games?.maxAmountPerGame ||
    DEFAULT_MAX_AMOUNT;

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

  useEffect(() => {
    setLoading(true);
    const loadCommissionData = async () => {
      const data = await fetchGameCommissions();
      setCommissionData(data);
      setLoading(false);

      if (myRunningChallenges.length > 0) {
        setChallengesLoading(false);
      }
    };

    loadCommissionData();
  }, []);

  useEffect(() => {
    subscribePush();
  }, []);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  useEffect(() => {
    if (!commissionData) return;
    //setChallengesLoading(true);
    //fetchRunningGames(setMyRunningChallenges, commissionData).finally(() => {
    //setChallengesLoading(false);
    //});
  }, [commissionData]);

  useEffect(() => {
    if (!socketInitiated || !commissionData) return;
    localScopeSocket?.emit('init', {
      awaitingForChallenges: true,
      gameMode: mode,
    });
  }, [currentUser, socketInitiated, localScopeSocket, commissionData]);

  useEffect(() => {
    const subscriptions = socketSubscriptions(localScopeSocket);
    if (!currentUser._id || !commissionData) return;
    window.scrollTo(0, 0);
    try {
      subscriptions.on('rate-limited', () => {
        setErrorPopupMessage(
          'Too many requests. Please try again after sometime.',
        );
        setShowErrorPopup(true);
      });

      subscriptions.on('error', ({ message }: { message: string }) => {
        setErrorPopupMessage(message);
        setShowErrorPopup(true);
        setRoomCodeLoading(false);
      });

      subscriptions.on('update-v2', (data) => {
        handleUpdate({
          ...data,
          currentUser,
          setMyRunningChallenges,
          setPlayableChallenges,
          setMyChallenges,
          setRunningChallenges,
          commissionData,
        });
      });

      subscriptions.on(
        'bulk-update',
        (
          arrayOfUpdateQueries: import('@/utils/handleUpdate').ChallengeUpdate[],
        ) =>
          arrayOfUpdateQueries.forEach((data) => {
            handleUpdate({
              ...data,
              currentUser,
              setMyRunningChallenges,
              setPlayableChallenges,
              setMyChallenges,
              setRunningChallenges,
              commissionData,
            });
          }),
      );
      subscriptions.on('automatch/roomcode-bottomsheet/close', () => {
        setOpenRoomCodeSheet(false);
        setRoomCodeLoading(false);
        setAmount('');
      });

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
          } catch (err) {
            //
          }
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

      subscriptions.on(
        'webludo/redirect',
        ({ gameUrl, gameMode }: { gameUrl: string; gameMode: string }) => {
          navigate('/web-ludo', {
            state: { gameUrl, gameMode },
          });
        },
      );
      subscriptions.on('max-request', (id) =>
        setStateForOneSec(setMaxRequest, id),
      );
      subscriptions.on('rejected', (id) => setStateForOneSec(setRejected, id));
      subscriptions.on('cancelled', (id) =>
        setStateForOneSec(setCancelled, id),
      );
      subscriptions.on('low-balance', (id) => {
        setStateForOneSec(setLow, id);
        setShowInsufficientBalancePopup(true);
      });
      subscriptions.on('start-button', (id: SetStateAction<string>) =>
        setStartButton(id),
      );

      subscriptions.on('play-audio', () => {
        setPlayAudio(true);
        setTimeout(() => {
          setPlayAudio(false);
        }, 2500);
      });

      // automatch events for free games
      subscriptions.on('max-request', (id) =>
        setStateForOneSec(setMaxRequest, id),
      );
      subscriptions.on('automatch/exit', (id) => {
        setWaiting(false);
        setStateForOneSec(setCancelled, id);
      });
      subscriptions.on('low-balance', (id) => setStateForOneSec(setLow, id));
      subscriptions.on('waiting', () => {
        setWaiting(true);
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

      localScopeSocket?.io.on('reconnect', () => {
        localScopeSocket?.emit('init', {
          awaitingForChallenges: true,
          gameMode: mode,
        });
      });

      return () => {
        localScopeSocket?.emit('page_change');
        subscriptions.dispose();
      };
    } catch (err) {
      if (IS_DEV) {
        console.log('error:', err);
      }
    }
  }, [currentUser, socketInitiated, commissionData]);

  const handleClose = () => {
    setOpenRoomCodeSheet(false);
    setRoomCodeLoading(false);
  };

  const validateAmount = (value: string) => {
    if (!value) {
      setAmountError('');
      return;
    }

    const numValue = Number(value);
    const minAmount = mode === 'appludo/classic-manual' ? 50 : 10;
    const isAppMode = mode === 'appludo/classic-manual';

    if (numValue < minAmount && isAppMode) {
      setAmountError(`Min. ₹${minAmount}`);
      return;
    }

    if (numValue < MIN_AMOUNT[mode]) {
      setAmountError(`Min. ₹${MIN_AMOUNT[mode]}`);
      return;
    }

    if (numValue > maxAmountPerGame) {
      setAmountError(`Max. ₹${maxAmountPerGame}`);
      return;
    }

    setAmountError('');
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;

    if (Number.isNaN(Number(value)) || value.length > 6) return;

    setAmount(value);
    validateAmount(value);
  };

  const bannerConfiguration = bannerConfig[mode] || {
    image: header_bannerImg,
    name: 'Ludo Game',
    headerTitle: 'Ludo Game',
  };

  return (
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

      <div className="d-flex flex-column">
        {playAudio && (
          <audio autoPlay>
            <source src={playSound} type="audio/mpeg" />
          </audio>
        )}
        {/* <ChallengesDivider
				heading={headingText[mode || 'webludo /classic-manual']}
			/> */}
        <Stack
          gap={2}
          direction="horizontal"
          className="d-flex align-items-center justify-content-between"
          style={{ margin: '18px' }}
        >
          <div className="input-group flex-1 flex-nowrap position-relative">
            <div
              style={{
                border: '1px solid #000',
                borderRight: '2px solid #000',
                borderTopLeftRadius: '5px',
                borderBottomLeftRadius: '5px',
                borderTopRightRadius: '0px',
                borderBottomRightRadius: '0px',
                paddingLeft: '10px',
                paddingRight: '10px',
                textAlign: 'center',
                alignItems: 'center',
                justifyContent: 'center',
                display: 'flex',
                fontFamily: 'exo2',
                fontSize: '16px',
                fontWeight: '600',
              }}
            >
              ₹
            </div>
            <input
              type="tel"
              className="form-control"
              style={{
                border: '1px solid #000',
                borderLeft: 'none',
                boxShadow: 'none',
                borderRight: 'none',
              }}
              id="inputSetChallenge"
              placeholder={getPlaceholderText()}
              required
              name="amount"
              value={amount}
              onChange={handleAmountChange}
            />
            {amountError && (
              <div
                className="position-absolute"
                style={{
                  right: 'calc(25% + 10px)',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#FF0000',
                  fontSize: '12px',
                  fontFamily: 'Poppins',
                  zIndex: '1000',
                  fontWeight: '600',
                }}
              >
                {amountError}
              </div>
            )}
            <button
              type="button"
              className="btn w-25"
              style={{
                backgroundColor: '#FFCA37',
                fontFamily: 'Poppins',
                fontWeight: '600',
                fontSize: '16px',
              }}
              id="setBt"
              disabled={!!amountError || amount === ''}
              onClick={() => {
                const MAX_AMOUNT: Record<string, number> = {
                  'webludo/classic-manual': maxAmountPerGame,
                  'webludo/token-manual': maxAmountPerGame,
                  'appludo/classic-manual': maxAmountPerGame,
                };

                const amountNum = Number(amount);

                if (amountNum > userBalance) {
                  setShowInsufficientBalancePopup(true);
                  return;
                }

                if (
                  (amountNum % 50 !== 0 && !SPECIAL_AMOUNTS.has(amountNum)) ||
                  amountNum < MIN_AMOUNT[mode] ||
                  amountNum > MAX_AMOUNT[mode]
                ) {
                  const BELOW_500_REDIRECT: Record<string, string> = {
                    //'webludo/classic-manual': '/ludo-web',
                    //'appludo/classic-manual': '/appludo-lite',
                  };
                  if (amountNum < 500 && BELOW_500_REDIRECT[mode]) {
                    return navigate(BELOW_500_REDIRECT[mode]);
                  }
                  // const errorMessage = `Challenge Amount should be between Rs${MIN_AMOUNT[mode]} and Rs${MAX_AMOUNT[mode]}. And should be in denomination of multiple of Rs50.`;
                  const errorMessage = `Challenge amount must be a multiple of ₹50 except ₹10 & ₹20`;
                  setErrorPopupTitle('Invalid Amount');
                  setErrorPopupMessage(errorMessage);
                  setShowErrorPopup(true);
                  return;
                }
                if (mode.split('/')[0] === 'appludo') {
                  localScopeSocket?.emit(
                    'create/validate',
                    {
                      amount: amountNum,
                      gameMode: mode,
                      roomCode: 'placeholder',
                    },
                    ({ success }: { success: boolean }) => {
                      if (!success) {
                        return;
                      }
                      setOpenRoomCodeSheet(true);
                    },
                  );
                  return;
                }
                localScopeSocket?.emit('create', {
                  amount: amountNum,
                  //prize: prizeAmount,
                  test: window.location.hostname.includes('test'),
                  gameMode: mode,
                });
                setAmount('');
              }}
            >
              SET
              {/* {isLoading && (
								<Spinner
									animation="border"
									role="status"
									size="sm"
									style={{ fontFamily: 'Poppins', marginRight: '10px' }}
								></Spinner>
							)} */}
            </button>
          </div>
          {/* <PageGuide /> */}
        </Stack>
        {/* <MultiRangeSlider onChange={setRange} initRange={initRange} /> */}

        {loading || challengesLoading ? (
          <LoadingSpinner />
        ) : (
          <>
            {(myRunningChallenges.length > 0 || freeChallenge) && (
              <div id="my-running-challenge-list" className="px-2 m-0">
                {freeChallenge && (
                  <AutomatchChallenge
                    localScopeSocket={localScopeSocket}
                    challenge={{ _id: 0, amount: 0, waiting }}
                    mode={'webludo/classic-automatch'}
                    user={userInCtx}
                    key={0}
                    cancelled={cancelled}
                    maxRequest={maxRequest}
                    freeChallenge={freeChallenge}
                    low={low}
                    setAmount={(n) => setAmount(String(n))}
                  />
                )}
                {myRunningChallenges.map(
                  (challenge) =>
                    challenge && (
                      <MyRunningChallenge
                        challenge={challenge}
                        key={challenge?._id}
                        startButton={startButton}
                        localScopeSocket={localScopeSocket}
                        isCreator={challenge?.creator === currentUser?._id}
                        freeChallenge={freeChallenge}
                      />
                    ),
                )}
              </div>
            )}
          </>
        )}

        {loading ? (
          <LoadingSpinner />
        ) : (
          <>
            {myChallenges.length > 0 && (
              <div id="my-challenge-list" className="px-2 m-0">
                {myChallenges.map(
                  (challenge) =>
                    challenge && (
                      <MyChallenge
                        challenge={challenge}
                        key={challenge?._id}
                        cancelled={cancelled}
                        localScopeSocket={localScopeSocket}
                      />
                    ),
                )}
              </div>
            )}
          </>
        )}

        {loading ? (
          <LoadingSpinner />
        ) : (
          <>
            {playableChallenges.length > 0 && (
              <div id="playable-challange-list" className="m-0 px-2">
                {playableChallenges
                  .filter((challenge) => challenge.amount <= maxAmountPerGame)
                  .filter(
                    ({ restrictedOpponent }) =>
                      restrictedOpponent !== String(currentUser._id),
                  )
                  .map(
                    (challenge) =>
                      challenge && (
                        <PlayableChallenge
                          key={challenge?._id}
                          challenge={challenge}
                          cancelled={cancelled}
                          rejected={rejected}
                          maxRequest={maxRequest}
                          low={low}
                          localScopeSocket={localScopeSocket}
                          user={currentUser}
                        />
                      ),
                  )}
              </div>
            )}
          </>
        )}

        {loading ? (
          <LoadingSpinner />
        ) : (
          <>
            {runningChallenges.length > 0 && (
              <div id="running-challenge-list" className="px-2 m-0">
                {runningChallenges.map(
                  (challenge) =>
                    challenge && (
                      <RunningChallenge
                        key={challenge?._id}
                        challenge={challenge}
                      />
                    ),
                )}
              </div>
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
            const amountNum = Number(amount);
            setRoomCodeLoading(true);
            localScopeSocket?.emit('create', {
              amount: amountNum,
              test: window.location.hostname.includes('test'),
              gameMode: mode,
              roomCode,
            });
          }}
          loading={roomCodeLoading}
        />
      </div>

      <VideoOffcanvas
        show={showVideoOffcanvas}
        onHide={() => setShowVideoOffcanvas(false)}
        videoUrl={videoUrl}
      />

      <ErrorPopup
        errorMessage={errorPopupMessage}
        show={showErrorPopup}
        onClose={() => setShowErrorPopup(false)}
        title={errorPopupTitle}
      />

      <InsufficientBalancePopup
        show={showInsufficientBalancePopup}
        onClose={() => setShowInsufficientBalancePopup(false)}
      />
    </>
  );
};

export default Play;
