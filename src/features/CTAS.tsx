import type { MatchOffer } from '@/lib/models';
import type { Customer, Challenge, FreeChallenge } from '@/lib/models';
import { useCallback, useEffect, useState } from 'react';
import { Spinner } from 'react-bootstrap';
import { useNavigate } from '@/lib/navigation';
import { getCountdownTime } from '../utils';
import InsufficientBalancePopup from '../components/popupScreens/InsufficientBalancePopup';
import ErrorPopup from '../components/popupScreens/ErrorPopup';
export const DeleteButton = ({
  challenge,
  localScopeSocket,
}: {
  challenge: Challenge;
  localScopeSocket: import('socket.io-client').Socket | null;
}) => (
  <button
    className="btn dltChallange btn-sm text-uppercase text-white"
    style={{
      backgroundColor: '#838383',
      fontFamily: 'Poppins',
      fontSize: '14px',
      padding: '4px 15px',
      borderRadius: '5px',
      fontWeight: '500',
      border: 'none',
      marginRight: '12px',
    }}
    onClick={() => {
      console.log(challenge._id);
      localScopeSocket?.emit('delete', challenge._id);
    }}
  >
    <Spinner
      animation="border"
      role="status"
      className="me-2"
      style={{ width: '12px', height: '12px' }}
    >
      <span className="visually-hidden">finding player..</span>
    </Spinner>
    DELETE
  </button>
);

export const UnresponsiveCancelledButton = () => (
  <button
    className="btn btn-danger cancelRequesting btn-sm disabled"
    style={{ fontFamily: 'Poppins', marginRight: '10px' }}
  >
    CANCELLED
  </button>
);

export const UnresponsiveRejectedButton = () => (
  <button
    className="btn btn-warning cancelRequesting btn-sm disabled"
    style={{ fontFamily: 'Poppins', marginRight: '10px' }}
  >
    REJECTED
  </button>
);

export const UnresponsiveMaxRequestButton = () => (
  <button
    className="btn btn-secondary btn-sm cancelRequesting"
    style={{ fontFamily: 'Poppins', marginRight: '10px' }}
  >
    MAX REQUEST
  </button>
);

export const UnresponsiveLowBallanceButton = () => (
  <button
    className="btn btn-secondary btn-sm cancelRequesting"
    style={{ fontFamily: 'Poppins', marginRight: '10px' }}
  >
    LOW BALANCE
  </button>
);

export const cancelRequest = ({
  challenge,
  localScopeSocket,
}: {
  challenge: Challenge;
  localScopeSocket: import('socket.io-client').Socket | null;
}) => {
  return () => {
    localScopeSocket?.emit('cancel', challenge._id);
  };
};

export const PlayAndCancelButton = ({
  challenge,
  localScopeSocket,
}: {
  challenge: Challenge;
  localScopeSocket: import('socket.io-client').Socket | null;
}) => {
  return (
    <>
      <button
        className="checkCancelRequest btn btn-success viewChallange btn-sm"
        onClick={() => {
          localScopeSocket?.emit('play', challenge._id);
        }}
      >
        PLAY
      </button>
      <button
        className="btn btn-danger cancelRequest btn-sm"
        onClick={cancelRequest({
          challenge,
          localScopeSocket,
        })}
      >
        CANCEL
      </button>
    </>
  );
};

export const CreatorButtons = ({
  challenge,
  localScopeSocket,
}: {
  challenge: Challenge;
  localScopeSocket: import('socket.io-client').Socket | null;
}) => {
  if (challenge.player) {
    return (
      <PlayAndCancelButton
        challenge={challenge}
        localScopeSocket={localScopeSocket}
      />
    );
  }

  return (
    <DeleteButton challenge={challenge} localScopeSocket={localScopeSocket} />
  );
};

export const ViewOrStartButton = ({
  challenge,
  localScopeSocket,
  startButton,
}: {
  challenge: Challenge;
  localScopeSocket: import('socket.io-client').Socket | null;
  startButton?: string;
}) => {
  const [showErrorPopup, setShowErrorPopup] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const navigate = useNavigate();
  return (
    <>
      <button
        className="btn playChallange btn-sm"
        style={{
          fontFamily: 'Poppins',
          marginRight: '12px',
          backgroundColor: '#2A6500',
          color: 'white',
          fontWeight: '500',
          padding: '4px 15px',
          border: 'none',
        }}
        onClick={() => {
          if (!challenge.gameUrl) {
            if (!localScopeSocket || !localScopeSocket.connected) {
              setErrorMessage(
                'Too many requests. Please try again after sometime.',
              );
              setShowErrorPopup(true);
              return;
            }
            localScopeSocket?.emit('view', challenge._id);
            return;
          }
          const { gameUrl, gameMode } = challenge;
          navigate('/web-ludo', {
            state: { gameUrl, gameMode },
          });
        }}
      >
        {/* {startButton === challenge._id ? 'Start' : 'View'} */}
        RESUME
      </button>

      {showErrorPopup && (
        <ErrorPopup
          show={showErrorPopup}
          errorMessage={errorMessage}
          onClose={() => setShowErrorPopup(false)}
        />
      )}
    </>
  );
};

export const WaitingStartOrPlayButton = ({
  challenge,
  localScopeSocket,
  mode,
  subCategory,
  setAmount,
  freeChallenge,
  user,
  onCountdownUpdate,
  disabled = false,
}: {
  challenge: MatchOffer;
  localScopeSocket: import('socket.io-client').Socket | null;
  mode: string;
  subCategory?: string;
  setAmount?: (amount: number) => void;
  freeChallenge?: FreeChallenge;
  user?: Customer;
  disabled?: boolean;
  onCountdownUpdate?: (time: {
    countdown: string;
    isPlayable: boolean;
  }) => void;
}) => {
  const [countdown, setCountdown] = useState('');
  const [isPlayable, setIsPlayable] = useState(false);
  const [showInsufficientBalancePopup, setShowInsufficientBalancePopup] =
    useState(false);
  const [showErrorPopup, setShowErrorPopup] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const userBalance = user?.wallet || 0;

  const updateCountdown = useCallback(() => {
    if (freeChallenge?.availableAfter) {
      const { countdown: newCountdown, isPlayable: newIsPlayable } =
        getCountdownTime(freeChallenge?.availableAfter);

      setCountdown(newCountdown);
      setIsPlayable(newIsPlayable);

      if (onCountdownUpdate) {
        onCountdownUpdate({
          countdown: newCountdown,
          isPlayable: newIsPlayable,
        });
      }
    }
  }, [freeChallenge?.availableAfter, onCountdownUpdate]);

  useEffect(() => {
    let intervalId: string | number | NodeJS.Timeout | undefined;

    if (freeChallenge?.availableAfter) {
      updateCountdown();
      intervalId = setInterval(updateCountdown, 1000);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [freeChallenge?.availableAfter, updateCountdown]);

  const handlePlayClick = () => {
    if (!localScopeSocket || !localScopeSocket.connected) {
      setErrorMessage('Too many requests. Please try again after sometime.');
      setShowErrorPopup(true);
      return;
    }

    if (challenge.amount === 0) {
      setAmount?.(challenge.amount);
      localScopeSocket?.emit('automatch/bid', {
        mode,
        subCategory,
        amount: challenge?._id,
      });
      return;
    }

    if (userBalance < challenge.amount) {
      setShowInsufficientBalancePopup(true);
    } else {
      setAmount?.(challenge.amount);
      localScopeSocket?.emit('automatch/bid', {
        mode,
        subCategory,
        amount: challenge?._id,
      });
    }
  };

  if (challenge?.waiting) {
    return (
      <button
        className="btn btn-secondary btn-sm cancelRequesting"
        style={{ fontFamily: 'Poppins', marginRight: '10px' }}
        onClick={() => {
          localScopeSocket?.emit('automatch/exit', challenge._id);
        }}
      >
        REQUESTED&nbsp;
        <span
          className="spinner-border spinner-border-sm"
          role="status"
          aria-hidden="true"
        ></span>
      </button>
    );
  }

  // Show countdown button when game is NOT playable
  if (
    freeChallenge?.success &&
    freeChallenge?.isFreeGameRunning == false &&
    challenge?.amount === 0 &&
    !isPlayable
  ) {
    return (
      <button
        className="btn btn-sm cancelRequesting"
        disabled
        style={{
          marginRight: '12px',
          textAlign: 'center',
          verticalAlign: 'middle',
          backgroundColor: '#FFCA37',
          fontFamily: 'Poppins',
          fontSize: '13px',
          fontWeight: '600',
          padding: '4px 15px',
          border: 'none',
        }}
      >
        {/* PLAY AFTER {countdown} */}
        PLAY
      </button>
    );
  }

  return (
    // <button
    // 	className="btn playChallange"
    // 	style={{ textAlign: 'center', verticalAlign: 'middle', backgroundColor: '#FFCA37', fontFamily: 'Poppins', fontSize: '13px', fontWeight: '600', marginRight: '12px', padding: '4px 15px' }}
    // 	onClick={() => {
    // 		setAmount?.(challenge.amount);
    // 		localScopeSocket?.emit('automatch/bid', {
    // 			mode,
    // 			subCategory,
    // 			amount: challenge?._id,
    // 		});
    // 	}}
    // >
    // 	PLAY
    // </button>

    <>
      <button
        className="btn playChallange"
        style={{
          textAlign: 'center',
          verticalAlign: 'middle',
          backgroundColor: '#FFCA37',
          fontFamily: 'Poppins',
          fontSize: '13px',
          fontWeight: '600',
          marginRight: '12px',
          padding: '4px 15px',
        }}
        disabled={disabled}
        onClick={handlePlayClick}
      >
        PLAY
      </button>

      {showInsufficientBalancePopup && (
        <InsufficientBalancePopup
          show={showInsufficientBalancePopup}
          onClose={() => setShowInsufficientBalancePopup(false)}
        />
      )}

      {showErrorPopup && (
        <ErrorPopup
          show={showErrorPopup}
          errorMessage={errorMessage}
          onClose={() => setShowErrorPopup(false)}
        />
      )}
    </>
  );
};

export const PlayerPlayOrCancelButton = ({
  challenge,
  localScopeSocket,
}: {
  challenge: Challenge;
  localScopeSocket: import('socket.io-client').Socket | null;
}) => {
  if (challenge.player) {
    return (
      <button
        className="btn btn-sm cancelRequesting"
        onClick={cancelRequest({
          challenge,
          localScopeSocket,
        })}
        style={{
          fontFamily: 'Poppins',
          marginRight: '12px',
          backgroundColor: '#FFCA37',
          color: 'black',
          fontWeight: '600',
          padding: '4px 15px',
        }}
      >
        REQUESTED
      </button>
    );
  }
  return (
    <button
      className="btn btn-primary playChallange btn-sm"
      style={{
        fontFamily: 'Poppins',
        marginRight: '12px',
        backgroundColor: '#FFCA37',
        color: 'black',
        fontWeight: '600',
        padding: '4px 15px',
        border: 'none',
      }}
      onClick={() => {
        //emmit the power
        localScopeSocket?.emit('request', challenge._id);
      }}
    >
      PLAY
    </button>
  );
};
