import { socketSubscriptions } from '@/lib/socketSubscriptions';
import type { TournamentRanking } from '@/lib/models';
import type { Customer, Tournament } from '@/lib/models';
import React, { useEffect, useState } from 'react';
import LudoTournamentJoinPage from '../../../components/LudoTournamentJoinPage';
import LudoTournamentLeaderboard from '../../../components/LudoTournamentLeaderboard';
import { Button, Offcanvas, Spinner } from 'react-bootstrap';
import { Link, useLocation, useNavigate, useParams } from '@/lib/navigation';
const iconCash = '/media/icons/icon-cash-multiple.png';
const iconMedal = '/media/icons/icon-medal.png';
const iconSeal = '/media/icons/icon-seal-variant.png';
const playSound = '/media/sounds/play.mp3';

import LoadingSpinner from '../../../components/LoadingSpinner';
import { API_URL, getHeader } from '../../../utils';
import ErrorPopup from '../../../components/popupScreens/ErrorPopup';
import HeaderSection from '../../../components/HeaderSection';
import InsufficientBalancePopup from '../../../components/popupScreens/InsufficientBalancePopup';
const DetailPage = ({
  socket: localScopeSocket,
  socketInitiated,
  currentUser,
}: {
  socket: import('socket.io-client').Socket | null;
  socketInitiated: boolean;
  currentUser: Customer;
}) => {
  const [dataTournament, setDataTournament] = useState<Tournament | null>(null);
  const [pageLoading, setPageLoading] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  const [errorPopupMessage, setErrorPopupMessage] = useState('');
  const [showErrorPopup, setShowErrorPopup] = useState(false);

  const location = useLocation();
  const view = location.state?.view;

  useEffect(() => {
    localStorage.setItem('tournamentId', id);
  }, []);

  const navigate = useNavigate();
  const { id } = useParams();

  const [showInsufficientBalancePopup, setShowInsufficientBalancePopup] =
    useState(false);
  const [pageState, setPageState] = useState('details');
  const [showConfirm, setShowConfirm] = useState(false);
  const [isButtonDisabled, setIsButtonDisabled] = useState(false);
  // const [timeString, setTimeString] = useState('');

  const handleClose = async () => {
    setShowConfirm(false);
  };

  useEffect(() => {
    const fetchTournaments = async () => {
      try {
        const response = await fetch(`${API_URL}/user/tournaments/${id}`, {
          method: 'GET',
          headers: getHeader(),
        });
        const data = await response.json();
        if (data.err) {
          // toast.error(data.err);
          setErrorPopupMessage(data.err);
          setShowErrorPopup(true);
          navigate('/ludo-tournament');
        }
        setPageLoading(false);
        setDataTournament(data);
      } catch (error) {
        console.error('Error fetching tournaments:', error);
      }
    };

    fetchTournaments();
  }, [id, navigate]);

  useEffect(() => {
    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, []);

  const handleMessage = (event: { data: string }) => {
    if (event.data === 'leaderboard') {
      setPageState('leaderboard');
    }
  };

  // * Check that is button disabled or not
  const checkButtonDisabled = () => {
    if (
      dataTournament?.entriesLeft === 0 ||
      dataTournament?.nEntries === dataTournament?.maxEntries
    ) {
      setIsButtonDisabled(true);
    } else {
      setIsButtonDisabled(false);
    }

    if (dataTournament?.status === 'RUNNING') {
      setIsButtonDisabled(false);
    }
  };

  useEffect(() => {
    checkButtonDisabled();
  }, [dataTournament]);

  // * Handle tournament countdown timer
  // useEffect(() => {
  //     const closingTime = '2024-10-25T09:44:49.535+00:00'; // Add Temporary UTC time

  //     if (closingTime) {

  //         const updateTime = () => {
  //             try {
  //                 const remainingTime = checkRemainingTime(closingTime);
  //                 const newTimeString = secondsToTimeString(remainingTime);
  //                 setTimeString(newTimeString);
  //             } catch (error) {
  //                 console.error('Error updating time:', error);
  //             }
  //         };

  //         updateTime();
  //         const timer = setInterval(updateTime, 1000);

  //         return () => clearInterval(timer);
  //     }
  // }, []);

  const handlePlayGame = async () => {
    setIsLoading(true);
    try {
      localScopeSocket?.emit('tournament/enter', id);
    } catch (error) {
      console.log('Error in game play:', error);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    const subscriptions = socketSubscriptions(localScopeSocket);
    if (!currentUser._id) return;
    window.scrollTo(0, 0);
    try {
      subscriptions.on('error', ({ message }: { message: string }) => {
        // toast.error(message);
        setErrorPopupMessage(message);
        setShowErrorPopup(true);
      });
      subscriptions.on('low-balance', () => {
        setErrorPopupMessage('Insufficient Balance');
        setShowErrorPopup(true);
      });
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
    } catch (error) {
      console.error('Error fetching tournaments:', error);
    }
    return () => {
      subscriptions.dispose();
    };
  }, [currentUser, socketInitiated]);

  return (
    <>
      <HeaderSection
        title={'Leaderboard'}
        showBackButton={true}
        backUrl="/ludo-tournament"
        amount={true}
      />

      {pageLoading ? (
        // <div
        // 	className="page-loading"
        // 	style={{
        // 		maxWidth: window.innerWidth <= 720 ? '720px' : '480px',
        // 	}}
        // >
        // 	<Spinner></Spinner>
        // </div>
        <LoadingSpinner />
      ) : (
        <div className="tournament-detail-page">
          {/* Page header with tournament and leaderboard tabs */}
          <div
            className={`page-header ${
              pageState === 'details'
                ? 'ls'
                : pageState === 'leaderboard'
                ? 'rs'
                : 'ls'
            }`}
            style={{
              maxWidth: window.innerWidth <= 720 ? '720px' : '480px',
            }}
          >
            <div
              onClick={() => setPageState('details')}
              className="header-title"
            >
              Details
            </div>
            <div
              onClick={() => setPageState('leaderboard')}
              className="header-title"
            >
              {dataTournament?.status && dataTournament?.status == 'ENDED'
                ? 'Results'
                : 'Leaderboard'}
            </div>
            <div className="custom-border"></div>
            {dataTournament?.status && dataTournament?.status == 'ENDED' && (
              <div className="tournament-end-banner">
                TOURNAMENT CLOSED || FINAL RESULTS ARE OUT
              </div>
            )}
          </div>

          {/* Main content area */}
          <div
            className=""
            style={{
              paddingTop:
                dataTournament?.status && dataTournament?.status == 'ENDED'
                  ? '30px'
                  : '20px',
              paddingBottom:
                dataTournament?.status && dataTournament?.status == 'ENDED'
                  ? '155px'
                  : '155px',
            }}
          >
            {pageState === 'details' && dataTournament && (
              <LudoTournamentJoinPage dataTournament={dataTournament} />
            )}
            {pageState === 'leaderboard' && (
              <LeaderboardData
                dataTournament={dataTournament}
                pageState={pageState}
                setPageState={setPageState}
              />
            )}
          </div>

          {/* Tournament entry button and information */}
          <div
            className="tournament-play"
            style={{
              maxWidth: window.innerWidth <= 720 ? '720px' : '480px',
            }}
          >
            {dataTournament?.status && (
              <Button
                className={`tournament-play-button ${
                  dataTournament?.status == 'RUNNING' && 'btn-green'
                } ${isButtonDisabled && '-disabled'}`}
                onClick={() => {
                  if (dataTournament?.status == 'RUNNING') {
                    navigate('/web-ludo', {
                      state: {
                        gameUrl: dataTournament?.gameUrl,
                        gameMode: 'webludo/tournament-automatch',
                      },
                    });
                  } else {
                    // if (!isButtonDisabled) setShowConfirm(true);
                    if (!isButtonDisabled) {
                      const totalBalance =
                        +currentUser.wallet + +currentUser.wallet2;
                      if (totalBalance < dataTournament.entryFee) {
                        setShowInsufficientBalancePopup(true);
                      } else {
                        setShowConfirm(true);
                      }
                    }
                  }
                }}
              >
                {dataTournament?.status == 'RUNNING' ? (
                  'View Game'
                ) : dataTournament?.entryFee == 0 ||
                  String(dataTournament?.entryFee) === 'free' ? (
                  <>
                    Entry For{' '}
                    <span className="text-decoration-line-through">₹21</span>{' '}
                    <span>₹0</span>
                  </>
                ) : (
                  <>
                    Entry For <span>₹{dataTournament?.entryFee}</span>
                  </>
                )}
              </Button>
            )}
            <div className="tournament-information">
              {dataTournament?.status &&
                (dataTournament?.status == 'RUNNING' ? (
                  <ResumeRunningGame />
                ) : dataTournament?.status == 'ENDED' ? (
                  <TournamentEnded />
                ) : dataTournament?.nEntries === dataTournament?.maxEntries ? (
                  <EntriesFull />
                ) : dataTournament?.entriesLeft === 0 ? (
                  <MaximumEntryLimitReached />
                ) : dataTournament?.entryFee === 0 ||
                  String(dataTournament?.entryFee) === 'free' ? (
                  <EntryFreeForYou />
                ) : (
                  ''
                ))}
            </div>
          </div>

          <InsufficientBalancePopup
            show={showInsufficientBalancePopup}
            onClose={() => setShowInsufficientBalancePopup(false)}
          />

          {/* Popup for confirming tournament entry */}
          <Offcanvas
            show={showConfirm}
            onHide={handleClose}
            placement="bottom"
            className="tournament-entries-offcanvas"
            style={{
              borderTopLeftRadius: '20px',
              borderTopRightRadius: '20px',
              height: 'auto',
            }}
          >
            <Offcanvas.Header closeButton>
              <Offcanvas.Title
                style={{
                  fontFamily: 'exo2',
                  fontSize: '20px',
                  fontWeight: '600',
                }}
              >
                Confirm Entry
              </Offcanvas.Title>
            </Offcanvas.Header>
            <Offcanvas.Body style={{ paddingTop: '0' }}>
              <div
                style={{
                  height: '100%',
                  gap: '5px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-evenly',
                }}
              >
                <div
                  style={{
                    textAlign: 'start',
                    fontFamily: 'exo2',
                    fontSize: '14px',
                    color: '#000',
                    opacity: '0.5',
                  }}
                >
                  You are about to enter a tournament. Please review the entry
                  fee details carefully. Once the fee is debited, it will be
                  non-refundable.
                </div>

                <hr />
                <div style={{ marginBottom: '15px' }}>
                  <ul>
                    <li>
                      <span
                        style={{
                          fontFamily: 'exo2',
                          fontSize: '14px',
                          fontWeight: '600',
                          color: '#FF3030',
                        }}
                      >
                        <img
                          src={iconCash}
                          alt=""
                          style={{ width: '20px', height: '20px' }}
                        />
                        Entry fee
                      </span>
                      <span
                        style={{
                          fontFamily: 'exo2',
                          fontSize: '14px',
                          color: '#FF3030',
                        }}
                      >
                        ₹{dataTournament?.entryFee ?? '-'}
                      </span>
                    </li>
                    <li>
                      <span
                        style={{
                          fontFamily: 'exo2',
                          fontSize: '14px',
                          fontWeight: '600',
                          color: '#337A00',
                        }}
                      >
                        <img
                          src={iconSeal}
                          alt=""
                          style={{ width: '20px', height: '20px' }}
                        />
                        Total Prize Pool
                      </span>
                      <span
                        style={{
                          fontFamily: 'exo2',
                          fontSize: '14px',
                          color: '#337A00',
                        }}
                      >
                        ₹{dataTournament?.prizePool ?? '-'}
                      </span>
                    </li>
                    <li>
                      <span
                        style={{
                          fontFamily: 'exo2',
                          fontSize: '14px',
                          fontWeight: '600',
                        }}
                      >
                        <img
                          src={iconMedal}
                          alt=""
                          style={{ width: '20px', height: '20px' }}
                        />
                        Total Tournament Winners
                      </span>
                      <span style={{ fontFamily: 'exo2', fontSize: '14px' }}>
                        {dataTournament?.nWinners ?? '-'}
                      </span>
                    </li>
                  </ul>
                </div>
                {/* <p
									style={{
										fontSize: '.9rem',
										marginTop: '5px',
										textAlign: 'left',
									}}
								>
									<span style={{ fontWeight: '600' }}>Note:</span> Once the
									tournament starts, entry fee will be non-refundable
								</p> */}
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <Button
                    // variant="success"
                    size="lg"
                    style={{
                      marginBottom: 5,
                      backgroundColor: '#FFCA37',
                      border: 'none',
                      color: 'black',
                    }}
                    onClick={handlePlayGame}
                  >
                    {isLoading ? (
                      <Spinner animation="border" variant="light" />
                    ) : (
                      'Confirm'
                    )}
                  </Button>
                </div>
              </div>
            </Offcanvas.Body>
          </Offcanvas>
        </div>
      )}
      <ErrorPopup
        errorMessage={errorPopupMessage}
        show={showErrorPopup}
        onClose={() => setShowErrorPopup(false)}
      />
    </>
  );
};

function LeaderboardData({
  dataTournament,
  pageState,
  setPageState,
}: {
  dataTournament: Tournament | null;
  pageState: string;
  setPageState: React.Dispatch<React.SetStateAction<string>>;
}) {
  const navigate = useNavigate();
  const { id } = useParams();

  const [leaderboardData, setLeaderboardData] = useState<TournamentRanking>({
    leaderboard: [],
    yourEntries: [],
  });
  const [pageLoading, setPageLoading] = useState(true);
  const [errorPopupMessage, setErrorPopupMessage] = useState('');
  const [showErrorPopup, setShowErrorPopup] = useState(false);

  useEffect(() => {
    const fetchLeaderboardData = async () => {
      try {
        const response = await fetch(
          `${API_URL}/user/tournament/leaderboard/${id}`,
          {
            method: 'GET',
            headers: getHeader(),
          },
        );
        const data = await response.json();
        if (data.err) {
          // toast.error(data.err);
          setErrorPopupMessage(data.err);
          setShowErrorPopup(true);
          navigate('/ludo-tournament');
        }
        setPageLoading(false);
        setLeaderboardData(data);
      } catch (error) {
        console.error('Error fetching tournaments:', error);
      }
    };

    fetchLeaderboardData();
  }, []);

  return (
    <>
      {pageLoading ? (
        // <div
        // 	className="page-loading"
        // 	style={{
        // 		maxWidth: window.innerWidth <= 720 ? '720px' : '480px',
        // 	}}
        // >
        // 	<Spinner></Spinner>
        // </div>

        <LoadingSpinner />
      ) : (
        <LudoTournamentLeaderboard
          leaderboardData={leaderboardData}
          dataTournament={dataTournament}
          pageState={pageState}
          setPageState={setPageState}
        />
      )}
      <ErrorPopup
        errorMessage={errorPopupMessage}
        show={showErrorPopup}
        onClose={() => setShowErrorPopup(false)}
      />
    </>
  );
}

function EntryFreeForYou() {
  return <span className="entry-free red-content">Free Tournament</span>;
}

// Display the Tournament Closing Timer
function TournamentCloseTimer({ timeString }: { timeString: string }) {
  return (
    <span className="tournament-close">
      Tournament {timeString && `closes in: ${timeString}`}
    </span>
  );
}

// Show that the user has already joined the tournament
function AlreadyJoined() {
  return (
    <span className="already-joined green-content">
      You already entered the tournament
    </span>
  );
}

// Show that the Resume your game
function ResumeRunningGame() {
  return (
    <span className="already-joined green-content">
      Resume your Running Game
    </span>
  );
}

// Display when all entries are filled
function EntriesFull() {
  return <span className="entries-filled red-content">All Entries Full</span>;
}
function TournamentEnded() {
  return <span className="entries-filled red-content">Tournament Ended</span>;
}

// Show that the tournament is closed
function TournamentClosed() {
  return (
    <span className="tournament-closes red-content">
      Tournament closes -{' '}
      <Link to={''} className="link-result-see">
        See Result
      </Link>
    </span>
  );
}

// Indicate that the user cannot join the tournament
function MaximumEntryLimitReached() {
  return (
    <span className="you-cannot-join red-content">
      Maximum Entry Limit Reached
    </span>
  );
}

export default DetailPage;
