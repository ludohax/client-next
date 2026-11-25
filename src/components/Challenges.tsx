import type { MatchOffer } from '@/lib/models';
import type { Customer, Challenge, FreeChallenge } from '@/lib/models';
import {
  CreatorButtons,
  PlayerPlayOrCancelButton,
  UnresponsiveCancelledButton,
  UnresponsiveLowBallanceButton,
  UnresponsiveMaxRequestButton,
  UnresponsiveRejectedButton,
  ViewOrStartButton,
  WaitingStartOrPlayButton,
} from '../features/CTAS';
import avatars from '../assets/avatars';
import Spinner from 'react-bootstrap/Spinner';
import { Alert, Button, Card, Offcanvas, Stack } from 'react-bootstrap';
import { Person, Controller } from 'react-bootstrap-icons';
import { TrophyImg } from '../assets';
import { Trophy } from 'react-bootstrap-icons';
import { useEffect, useState, useRef, useContext, useCallback } from 'react';
import { WalletFill } from 'react-bootstrap-icons';
import { UserContext } from '../hook/User';
import { useNavigate } from '@/lib/navigation';
const vsIcon = '/media/icons/vs.webp';
const currentPlayingIcon = '/media/icons/account_multiple.png';
const lockIcon = '/media/games/lock-icon.png';
const clockIcon = '/media/clock.png';

/**
 * @description <amount, prizePool>
 * @typedef {Record<number, number>}
 */
const multiplayerWinPrizePool: Record<string, number> = {
  199: 557,
  999: 2997,
  1499: 4557,
  1999: 6237,
  2999: 9597,
  3999: 12797,
  5999: 19197,
  9999: 31997,
};

export const RunningChallenge = ({ challenge }: { challenge: Challenge }) => {
  if (!challenge) return null;
  return (
    <div className="p-0 overflow-hidden" key={challenge._id}>
      <Card
        className="my-2"
        style={{ margin: '10px', border: '1px solid #808080' }}
      >
        <Card.Body className="pb-3 pt-3 px-4" style={{ maxHeight: '70px' }}>
          <div className="d-flex justify-content-between align-items-center">
            <div className="d-flex flex-column">
              <span
                style={{
                  fontFamily: 'exo2',
                  fontSize: '17px',
                  fontWeight: '600',
                }}
              >
                ₹{challenge.prize}
              </span>
              <small style={{ fontFamily: 'Poppins', fontSize: '10px' }}>
                PRIZE
              </small>
            </div>

            <div className="d-flex align-items-center justify-content-center">
              <img src={vsIcon} height={'36'} alt="vs" />
            </div>

            <div className="d-flex flex-column text-end">
              <span
                style={{
                  fontFamily: 'exo2',
                  fontSize: '17px',
                  fontWeight: '600',
                }}
              >
                ₹{challenge.amount}
              </span>
              <small style={{ fontFamily: 'Poppins', fontSize: '10px' }}>
                ENTRY
              </small>
            </div>
          </div>
        </Card.Body>
        <Card.Footer
          className="p-0"
          style={{
            backgroundColor: '#f1f1f1',
            borderTopColor: '#d1d1d1',
            maxHeight: '30px',
          }}
        >
          <div
            className="d-flex justify-content-between align-items-center"
            style={{ padding: '0px 8px' }}
          >
            <div className="d-flex align-items-center">
              <div
                className="rounded-circle me-1"
                style={{ height: '28px', width: '28px', overflow: 'hidden' }}
              >
                <img
                  src={avatars[challenge?.creatorAvatar ?? 'avatar-m-1']}
                  alt="avatar"
                  style={{ height: '20px', width: '20px' }}
                />
              </div>
              <span
                style={{
                  fontFamily: 'exo2',
                  fontSize: '12px',
                  maxWidth: '110px',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {challenge.creatorUsername || 'Naresh'}
              </span>
            </div>

            <div className="d-flex align-items-center">
              <span
                style={{
                  fontFamily: 'exo2',
                  fontSize: '12px',
                  maxWidth: '110px',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {challenge.playerUsername || 'Naresh'}
              </span>
              <div
                className="rounded-circle ms-1"
                style={{ height: '28px', width: '28px', overflow: 'hidden' }}
              >
                <img
                  src={avatars[challenge?.playerAvatar ?? 'avatar-m-3']}
                  alt="avatar"
                  style={{ height: '20px', width: '20px' }}
                />
              </div>
            </div>
          </div>
        </Card.Footer>
      </Card>
    </div>
  );
};

export const MultiplayerChallenge = ({
  challenge,
  cancelled,
  maxRequest,
  freeChallenge,
  low,
  localScopeSocket,
  mode,
  subCategory,
  onRequestCancel,
}: {
  challenge: MatchOffer;
  cancelled: string | number;
  maxRequest: string | number;
  freeChallenge?: FreeChallenge;
  low: string | number;
  localScopeSocket: import('socket.io-client').Socket | null;
  mode: string;
  subCategory?: string;
  onRequestCancel: () => void;
}) => {
  const { waitingCount = 0 } = challenge;
  const [show, setShow] = useState(false);
  const onHide = () => setShow(false);

  const [numberOfPlayers, setNumberOfPlayers] = useState(4);

  return (
    <div className="p-0 overflow-hidden appear-from-left" key={challenge._id}>
      <Card
        className="my-2"
        style={{
          borderColor: 'gray',
        }}
      >
        <Card.Body
          className="d-flex align-items-center justify-content-between"
          style={{
            padding: '0.5rem 1rem',
            maxHeight: '70px',
          }}
        >
          <div className="d-flex flex-column">
            <small
              style={{
                fontSize: '11px',
                textAlign: 'start',
              }}
            >
              Win Prize Pool
            </small>
            <h5 className="mb-0">
              <img
                src={TrophyImg}
                alt="avatar"
                style={{ height: '28px', width: '28px' }}
              />{' '}
              &#8377;
              {multiplayerWinPrizePool[challenge.amount].toLocaleString('hi')}
            </h5>
          </div>
          <div className="d-flex flex-column">
            <small
              style={{
                fontSize: '11px',
                textAlign: 'start',
                color: 'gray',
                fontWeight: 'bold',
              }}
            >
              Entry Fee
            </small>
            <Button
              variant="primary"
              disabled={low === challenge._id}
              onClick={() => {
                setShow(true);
              }}
              className="fw-semibold p-1"
            >
              {low === challenge._id ? (
                <>Low Balance</>
              ) : (
                <>
                  {!challenge.waiting ? (
                    <small>
                      &#8377; {challenge.amount.toLocaleString('hi')}
                    </small>
                  ) : (
                    <small className="mx-1">
                      Requested&nbsp;
                      <Spinner
                        animation="border"
                        role="status"
                        size="sm"
                        style={{ fontFamily: 'Poppins', marginRight: '10px' }}
                      ></Spinner>
                    </small>
                  )}
                </>
              )}
            </Button>
          </div>
        </Card.Body>
        <Card.Header className="d-flex align-items-center justify-content-between">
          <small>
            <Controller size={20} className="me-1" />
            {challenge.currentlyPlaying} Players
          </small>
          <small>
            <Person size={20} className="me-1" />
            <small>
              {challenge.waitingCount}/{numberOfPlayers}
            </small>{' '}
            <small className="text-danger fw-medium">
              ({numberOfPlayers - waitingCount} spot
              {numberOfPlayers - waitingCount > 1 ? 's' : ''} left)
            </small>
          </small>
        </Card.Header>
      </Card>
      <Offcanvas
        show={show}
        onHide={onHide}
        placement="bottom"
        style={{
          height: '30.5rem',
        }}
      >
        <Offcanvas.Header
          className="d-flex justify-content-center align-items-center"
          closeButton
        >
          <Offcanvas.Title>
            <b>Please Confirm Your Entry</b>
          </Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body>
          <div className="d-flex flex-column gap-1">
            <div className="d-flex justify-content-between">
              <strong className="d-flex gap-1 align-items-center">
                <WalletFill color="green" size={20} />
                Entry Fee
              </strong>
              <span>&#8377; {challenge.amount.toLocaleString('hi')}</span>
            </div>
            <div className="d-flex justify-content-between">
              <strong className="d-flex gap-1 align-items-center">
                <img
                  src={TrophyImg}
                  alt="avatar"
                  style={{ height: '20px', width: '20px' }}
                />
                Win Prize Pool
              </strong>
              <span>
                &#8377;{' '}
                {multiplayerWinPrizePool[challenge.amount].toLocaleString('hi')}
              </span>
            </div>
            <div className="d-flex justify-content-between">
              <strong className="d-flex gap-1 align-items-center">
                <Controller size={20} />
                Players
              </strong>

              <div className="d-flex gap-1 align-items-end">
                <small className="text-danger">
                  ({numberOfPlayers - waitingCount} spot
                  {numberOfPlayers - waitingCount > 1 ? 's' : ''} left)
                </small>
                <span>{numberOfPlayers} Players</span>{' '}
              </div>
            </div>
            <div className="d-flex justify-content-between">
              {/* winner */}
              <strong className="d-flex gap-1 align-items-center">
                <Trophy size={20} />
                <span>Winner(s)</span>
              </strong>
              <span>1</span>
            </div>
            <hr />
            <Alert variant="warning" className="mb-0">
              <b>NOTE:</b> The Entry amount Can only be Refunded if the game has
              not started. Once the game has started, it cannot be Cancelled.
            </Alert>
            <hr />
            <Button
              variant={challenge.waiting ? 'secondary' : 'primary'}
              className="fw-semibold py-3"
              onClick={() => {
                const event = challenge.waiting
                  ? 'automatch/exit'
                  : 'automatch/bid';
                const params = challenge.waiting
                  ? challenge._id
                  : {
                      mode,
                      subCategory,
                      amount: challenge._id,
                    };
                localScopeSocket?.emit(event, params);
                if (challenge.waiting) {
                  onRequestCancel?.();
                }
              }}
            >
              {challenge.waiting ? (
                <>
                  Requested&nbsp;
                  <Spinner
                    animation="border"
                    role="status"
                    size="sm"
                    style={{ fontFamily: 'Poppins', marginRight: '10px' }}
                  ></Spinner>
                </>
              ) : (
                'Join Now'
              )}
            </Button>
            <Button variant="ghost" className="colorCode" onClick={onHide}>
              <small>Cancel</small>
            </Button>
          </div>
        </Offcanvas.Body>
      </Offcanvas>
    </div>
  );
};

export const AutomatchChallenge = ({
  challenge,
  cancelled,
  maxRequest,
  freeChallenge,
  low,
  localScopeSocket,
  mode,
  subCategory,
  setAmount,
  user,
}: {
  challenge: MatchOffer;
  cancelled: string | number;
  maxRequest: string | number;
  freeChallenge?: FreeChallenge;
  low: string | number;
  localScopeSocket: import('socket.io-client').Socket | null;
  mode: string;
  subCategory?: string;
  setAmount: (amount: number) => void;
  user: Customer;
}) => {
  const { userInCtx } = useContext(UserContext);
  const maxAmountPerGame =
    user?.levelDetails?.privileges?.games?.maxAmountPerGame;
  const isAmountExceedingLimit =
    maxAmountPerGame && challenge.amount > maxAmountPerGame;
  const prizeRef = useRef<number | null>(null);
  const [prizeAmount, setPrizeAmount] = useState(
    (challenge.prize || 0) + (challenge.amount || 0),
  );

  const [countdown, setCountdown] = useState('');
  const [isPlayable, setIsPlayable] = useState(false);

  const navigate = useNavigate();

  const handleCountdownUpdate = useCallback(
    ({ countdown, isPlayable }: { countdown: string; isPlayable: boolean }) => {
      setCountdown(countdown);
      setIsPlayable(isPlayable);
    },
    [],
  );

  useEffect(() => {
    if (prizeRef.current === null && challenge.prize !== undefined) {
      prizeRef.current = challenge.prize;
      setPrizeAmount((challenge.prize || 0) + (challenge.amount || 0));
    }
  }, [challenge.prize, challenge.amount]);

  if (!challenge) return null;

  return (
    <>
      {!(freeChallenge?.isFreeGameRunning && challenge?.amount === 0) && (
        <div
          className="p-0 overflow-hidden appear-from-left"
          key={challenge._id}
        >
          {freeChallenge?.success && challenge?.amount === 0 ? (
            <Card
              className="my-2"
              style={{ margin: '10px', borderColor: 'gray' }}
            >
              <Card.Body
                className="d-flex justify-content-between align-items-center px-2"
                style={{ maxHeight: '70px' }}
              >
                <div className="d-flex align-items-center">
                  <div
                    className="d-flex flex-column me-3 text-center"
                    style={{
                      minWidth: '60px',
                    }}
                  >
                    <span
                      style={{
                        fontFamily: 'exo2',
                        fontSize: '17px',
                        fontWeight: '600',
                      }}
                    >
                      ₹{freeChallenge?.reward ?? '-'}
                    </span>
                    <small
                      style={{
                        fontFamily: 'Poppins',
                        fontSize: '10px',
                      }}
                    >
                      PRIZE
                    </small>
                  </div>
                  <div
                    className="d-flex flex-column text-center"
                    style={{
                      minWidth: '60px',
                    }}
                  >
                    <span
                      style={{
                        fontFamily: 'exo2',
                        fontSize: '17px',
                        fontWeight: '600',
                      }}
                    >
                      ₹{challenge.amount >= 0 ? challenge.amount : '-'}
                    </span>
                    <small
                      style={{
                        fontFamily: 'Poppins',
                        fontSize: '10px',
                      }}
                    >
                      ENTRY
                    </small>
                  </div>
                </div>
                <div className="d-flex align-items-center">
                  <WaitingStartOrPlayButton
                    mode={mode}
                    subCategory={subCategory}
                    challenge={challenge}
                    localScopeSocket={localScopeSocket}
                    setAmount={setAmount}
                    freeChallenge={freeChallenge}
                    onCountdownUpdate={handleCountdownUpdate}
                  />
                </div>
              </Card.Body>
              <Card.Footer
                className="d-flex p-2 justify-content-between align-items-center"
                style={{
                  backgroundColor: '#f1f1f1',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  maxHeight: '30px',
                }}
              >
                <div>
                  <img
                    src={TrophyImg}
                    alt="avatar"
                    style={{ marginLeft: '5px', height: '13px', width: '13px' }}
                  />

                  <small
                    style={{
                      fontFamily: 'exo2',
                      fontSize: '10px',
                      fontWeight: 'bold',
                      opacity: '0.6',
                      marginLeft: '10px',
                    }}
                  >
                    FREE GAME
                  </small>
                </div>

                {!isPlayable && (
                  <div className="d-flex align-items-center">
                    <img
                      src={clockIcon}
                      alt="clock"
                      style={{
                        marginRight: '7px',
                        height: '15px',
                        width: '15px',
                      }}
                    />
                    <span
                      style={{
                        fontFamily: 'exo2',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        marginRight: '15px',
                      }}
                    >
                      {countdown}
                    </span>
                  </div>
                )}
              </Card.Footer>
            </Card>
          ) : (
            <div className="position-relative" style={{ margin: '10px' }}>
              <Card
                className="my-2"
                style={{
                  margin: '0',
                  borderColor: 'gray',
                }}
              >
                <Card.Body
                  className="d-flex align-items-center justify-content-between px-2"
                  style={{ maxHeight: '70px' }}
                >
                  <div className="d-flex align-items-center flex-grow-1">
                    {freeChallenge?.success && challenge?.amount === 0 ? (
                      <span
                        className="fw-semibold text-truncate text-success"
                        style={{
                          fontSize: '17px',
                          width: '100px',
                        }}
                      >
                        Rs {freeChallenge?.reward}
                      </span>
                    ) : (
                      <div className="d-flex align-items-center">
                        <div
                          className="d-flex flex-column me-3 text-center"
                          style={{
                            minWidth: '60px',
                          }}
                        >
                          <span
                            style={{
                              fontFamily: 'exo2',
                              fontSize: '17px',
                              fontWeight: '600',
                            }}
                          >
                            ₹{prizeAmount >= 0 ? prizeAmount : '-'}
                          </span>
                          <small
                            style={{
                              fontFamily: 'Poppins',
                              fontSize: '10px',
                            }}
                          >
                            PRIZE
                          </small>
                        </div>
                        <div
                          className="d-flex flex-column text-center"
                          style={{
                            minWidth: '60px',
                          }}
                        >
                          <span
                            style={{
                              fontFamily: 'exo2',
                              fontSize: '17px',
                              fontWeight: '600',
                            }}
                          >
                            ₹{challenge.amount >= 0 ? challenge.amount : '-'}
                          </span>
                          <small
                            style={{
                              fontFamily: 'Poppins',
                              fontSize: '10px',
                            }}
                          >
                            ENTRY
                          </small>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="d-flex align-items-center">
                    <Stack direction="horizontal" gap={2}>
                      {cancelled === challenge._id ? (
                        <UnresponsiveCancelledButton />
                      ) : maxRequest === challenge._id && !challenge.waiting ? (
                        <UnresponsiveMaxRequestButton />
                      ) : low === challenge._id ? (
                        <UnresponsiveLowBallanceButton />
                      ) : (
                        <WaitingStartOrPlayButton
                          mode={mode}
                          subCategory={subCategory}
                          challenge={challenge}
                          localScopeSocket={localScopeSocket}
                          setAmount={setAmount}
                          freeChallenge={freeChallenge}
                          disabled={!!isAmountExceedingLimit}
                          user={user}
                        />
                      )}
                    </Stack>
                  </div>
                </Card.Body>
                <Card.Footer
                  className="d-flex justify-content-between p-2"
                  style={{
                    backgroundColor: '#f1f1f1',
                    display: 'flex',
                    alignItems: 'center',
                    maxHeight: '30px',
                  }}
                >
                  <div className="d-flex align-items-center">
                    <div
                      className="rounded-circle me-2"
                      style={{
                        marginLeft: '5px',
                        width: '4px',
                        height: '4px',
                        backgroundColor: '#51C300',
                        boxShadow: '0 0 2px 4px rgba(81, 190, 0, 0.9)',
                      }}
                    ></div>
                    <img
                      src={currentPlayingIcon}
                      alt="currentPlayingIcon"
                      style={{
                        height: '15px',
                        width: '15px',
                        marginRight: '5px',
                      }}
                    />
                    <span
                      style={{
                        fontFamily: 'exo2',
                        fontSize: '12px',
                        fontWeight: '500',
                      }}
                    >
                      {challenge.currentlyPlaying ?? '0'}
                    </span>
                  </div>

                  {challenge.isWaiting && (
                    <div className="d-flex align-items-center">
                      <img
                        src={clockIcon}
                        alt="clock"
                        style={{
                          marginRight: '7px',
                          height: '15px',
                          width: '15px',
                        }}
                      />
                      <span
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          fontFamily: 'exo2',
                          fontSize: '12px',
                          fontWeight: 'bold',
                          marginRight: '5px',
                        }}
                      >
                        1 Waiting
                      </span>
                    </div>
                  )}
                </Card.Footer>
              </Card>

              {isAmountExceedingLimit && (
                <div
                  className="position-absolute d-flex flex-column align-items-center justify-content-center"
                  style={{
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: 'rgba(255, 255, 255, 0.7)',
                    borderRadius: '5px',
                    zIndex: 2,
                    cursor: userInCtx?.isVerified ? 'default' : 'pointer',
                  }}
                  onClick={() => {
                    if (!userInCtx?.isVerified) {
                      navigate('/kyc');
                    }
                  }}
                >
                  <img
                    src={lockIcon}
                    alt="lock-icon"
                    style={{
                      width: '30px',
                      height: '31px',
                      marginBottom: '5px',
                    }}
                  />
                  <p
                    style={{
                      fontSize: '10px',
                      fontWeight: 'bold',
                      color: '#000',
                      margin: '5px 0 0 0',
                      textAlign: 'center',
                      fontFamily: 'Poppins',
                    }}
                  >
                    {userInCtx?.isVerified
                      ? 'PLAY GAMES TO UNLOCK'
                      : 'COMPLETE KYC TO UNLOCK'}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </>
  );
};

export const PlayableChallenge = ({
  challenge,
  cancelled,
  rejected,
  maxRequest,
  low,
  localScopeSocket,
  user,
}: {
  challenge: Challenge;
  cancelled: string;
  rejected: string;
  maxRequest: string;
  low: string;
  localScopeSocket: import('socket.io-client').Socket | null;
  user: Customer;
}) => {
  if (!challenge) return null;
  const prizeAmount = challenge.prize;

  return (
    <div className="p-0 overflow-hidden appear-from-left" key={challenge._id}>
      <Card
        className="mb-2"
        style={{ margin: '10px', border: '1px solid #808080' }}
      >
        <Card.Body
          className="d-flex justify-content-between align-items-center"
          style={{ padding: '16px 8px', maxHeight: '70px' }}
        >
          <div className="d-flex" style={{ marginLeft: '10px' }}>
            <div className="d-flex flex-column me-5 text-center">
              <span
                style={{
                  fontFamily: 'exo2',
                  fontSize: '17px',
                  fontWeight: '600',
                }}
              >
                ₹{prizeAmount >= 0 ? prizeAmount : '-'}
              </span>
              <small style={{ fontFamily: 'Poppins', fontSize: '10px' }}>
                PRIZE
              </small>
            </div>
            <div className="d-flex flex-column text-center">
              <span
                style={{
                  fontFamily: 'exo2',
                  fontSize: '17px',
                  fontWeight: '600',
                }}
              >
                ₹{challenge.amount || '-'}
              </span>
              <small style={{ fontFamily: 'Poppins', fontSize: '10px' }}>
                ENTRY
              </small>
            </div>
          </div>
          {cancelled === challenge._id ? (
            <UnresponsiveCancelledButton />
          ) : rejected === challenge._id ? (
            <UnresponsiveRejectedButton />
          ) : maxRequest === challenge._id ? (
            <UnresponsiveMaxRequestButton />
          ) : low === challenge._id ? (
            <UnresponsiveLowBallanceButton />
          ) : (
            <PlayerPlayOrCancelButton
              challenge={challenge}
              localScopeSocket={localScopeSocket}
            />
          )}
        </Card.Body>
        <Card.Footer
          className="d-flex align-items-center p-2"
          style={{
            backgroundColor: '#f1f1f1',
            borderTopColor: '#d1d1d1',
            maxHeight: '30px',
          }}
        >
          <div className="d-flex align-items-center">
            <img
              src={TrophyImg}
              alt="trophy"
              style={{
                height: '15px',
                width: '15px',
                marginLeft: '10px',
                marginRight: '5px',
              }}
            />
            <span
              style={{
                fontFamily: 'exo2',
                fontSize: '10px',
                fontWeight: '500',
              }}
            >
              OPEN CHALLENGE
            </span>
          </div>
        </Card.Footer>
      </Card>
    </div>
  );
};

export const MyChallenge = ({
  challenge,
  cancelled,
  localScopeSocket,
}: {
  challenge: Challenge;
  cancelled: string;
  localScopeSocket: import('socket.io-client').Socket | null;
}) => {
  if (!challenge) return null;
  const prizeAmount = challenge.prize;
  return (
    <div className="p-0 overflow-hidden" key={challenge._id}>
      <Card
        className="mb-2"
        style={{ margin: '10px', border: '1px solid #808080' }}
      >
        <div
          className="d-flex align-items-center justify-content-between"
          style={{ padding: '16px 8px' }}
        >
          <div className="d-flex" style={{ marginLeft: '10px' }}>
            <div className="d-flex flex-column me-5 text-center">
              <span
                className=""
                style={{
                  fontFamily: 'exo2',
                  fontSize: '17px',
                  fontWeight: '600',
                }}
              >
                ₹{prizeAmount >= 0 ? prizeAmount : '-'}
              </span>
              <div
                className=""
                style={{ fontFamily: 'Poppins', fontSize: '10px' }}
              >
                PRIZE
              </div>
            </div>
            <div className="d-flex flex-column text-center">
              <span
                className=""
                style={{
                  fontFamily: 'exo2',
                  fontSize: '17px',
                  fontWeight: '600',
                }}
              >
                ₹{challenge.amount || '-'}
              </span>
              <div
                className=""
                style={{ fontFamily: 'Poppins', fontSize: '10px' }}
              >
                ENTRY
              </div>
            </div>
          </div>
          <Stack direction="horizontal" gap={2}>
            {cancelled === challenge._id ? (
              <UnresponsiveCancelledButton />
            ) : (
              <CreatorButtons
                challenge={challenge}
                localScopeSocket={localScopeSocket}
              />
            )}
          </Stack>
        </div>
        <Card.Footer
          className="d-flex align-items-center p-2"
          style={{
            backgroundColor: '#f1f1f1',
            borderTopColor: '#d1d1d1',
            maxHeight: '30px',
          }}
        >
          <div className="d-flex align-items-center">
            <div
              className="rounded-circle me-3"
              style={{
                marginLeft: '10px',
                width: '4px',
                height: '4px',
                backgroundColor: 'rgba(239, 236, 36, 0.9)',
                boxShadow: '0 0 2px 4px rgba(239, 236, 36, 0.9)',
              }}
            ></div>
            <span
              className=""
              style={{
                fontFamily: 'exo2',
                fontSize: '10px',
                fontWeight: '500',
              }}
            >
              WAITING TO JOIN
            </span>
          </div>
        </Card.Footer>
      </Card>
    </div>
  );
};

export const MyRunningChallenge = ({
  challenge,
  startButton,
  freeChallenge,
  localScopeSocket,
  isCreator,
}: {
  challenge: Challenge;
  startButton?: string;
  freeChallenge?: FreeChallenge;
  localScopeSocket: import('socket.io-client').Socket | null;
  isCreator: boolean;
}) => {
  const isFree = challenge.amount === 0;
  const winPrizePool = isFree ? freeChallenge?.reward : challenge.prize;
  if (!challenge) return null;
  if (challenge.gameMode === 'webludo/multiplayer-automatch') {
    return (
      <div className="p-0 overflow-hidden appear-from-left" key={challenge._id}>
        <Card className="my-2">
          <Card.Header className="d-flex align-items-center justify-content-between">
            <span className="text-capitalize">running challenge</span>
            <span className="text-success fw-bold">
              Rs {challenge.amount ? challenge.amount : '-'}
            </span>
          </Card.Header>
          <Card.Body
            className="d-flex align-items-center justify-content-between"
            style={{ maxHeight: '70px' }}
          >
            <div className="d-flex align-items-center flex-grow-1">
              <div key={challenge._id} className="d-flex align-items-center">
                <div className="d-flex flex-column">
                  <small
                    style={{
                      fontSize: '11px',
                      textAlign: 'start',
                    }}
                  >
                    Win Prize Pool
                  </small>
                  <h5 className="mb-0">
                    <img
                      src={TrophyImg}
                      alt="avatar"
                      style={{ height: '28px', width: '28px' }}
                    />{' '}
                    &#8377;
                    {winPrizePool?.toLocaleString?.('hi')}
                  </h5>
                </div>
              </div>
            </div>
            <div className="d-flex align-items-center">
              <ViewOrStartButton
                challenge={challenge}
                localScopeSocket={localScopeSocket}
                startButton={startButton}
              />
            </div>
          </Card.Body>
        </Card>
      </div>
    );
  }

  return (
    <>
      <div className="p-0 overflow-hidden" key={challenge._id}>
        <Card
          className="my-2"
          style={{ margin: '10px', border: '1px solid #808080' }}
        >
          <Card.Body
            className="d-flex justify-content-between align-items-center px-2"
            style={{ maxHeight: '70px' }}
          >
            <div className="d-flex" style={{ marginLeft: '10px' }}>
              <div className="d-flex flex-column me-5 text-center">
                <span
                  className=""
                  style={{
                    fontFamily: 'exo2',
                    fontSize: '17px',
                    fontWeight: '600',
                  }}
                >
                  ₹{winPrizePool}
                </span>
                <small
                  className=""
                  style={{ fontFamily: 'Poppins', fontSize: '10px' }}
                >
                  PRIZE
                </small>
              </div>
              <div className="d-flex flex-column text-center">
                <span
                  className=""
                  style={{
                    fontFamily: 'exo2',
                    fontSize: '17px',
                    fontWeight: '600',
                  }}
                >
                  ₹{challenge.amount}
                </span>
                <small
                  className=""
                  style={{ fontFamily: 'Poppins', fontSize: '10px' }}
                >
                  ENTRY
                </small>
              </div>
            </div>
            <div className="d-flex align-items-center">
              <ViewOrStartButton
                challenge={challenge}
                localScopeSocket={localScopeSocket}
                startButton={startButton}
              />
            </div>
          </Card.Body>
          <Card.Footer
            className="d-flex align-items-center p-2"
            style={{
              backgroundColor: '#f1f1f1',
              borderTopColor: '#d1d1d1',
              maxHeight: '30px',
            }}
          >
            <div
              className="rounded-circle me-3"
              style={{
                marginLeft: '10px',
                width: '4px',
                height: '4px',
                backgroundColor: '#51C300',
                boxShadow: '0 0 2px 4px rgba(81, 190, 0, 0.9)',
              }}
            ></div>
            <small
              className=""
              style={{
                fontFamily: 'exo2',
                fontSize: '10px',
                fontWeight: '500',
              }}
            >
              RUNNING CHALLENGE
            </small>
          </Card.Footer>
        </Card>
      </div>
    </>
  );
};
