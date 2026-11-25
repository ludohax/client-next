import { socketSubscriptions } from '@/lib/socketSubscriptions';
import type { Customer } from '@/lib/models';
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from '@/lib/navigation';
import {
  API_URL,
  assertSession,
  copyToClipboard,
  getHeader,
} from '../../utils';

import { Card, Spinner, Stack, Table } from 'react-bootstrap';
import { ClipboardFill } from 'react-bootstrap-icons';
import WinningResult from './WinningResult';
import CancelResult from './CancelResult';
import LossingResult from './LossingResult';
import { toast } from 'react-toastify';
import ErrorPopup from '../../components/popupScreens/ErrorPopup';
import HeaderSection from '../../components/HeaderSection';

const Room = ({
  user,
  socket: localScopeSocket,
  socketInitiated,
}: {
  user: Customer;
  socket: import('socket.io-client').Socket | null;
  socketInitiated: boolean;
}) => {
  const navigate = useNavigate();
  const match = { params: useParams() };

  const [challengeData, setChallengeData] = useState({
    gameMode: '',
    state: '',
    creatorUsername: '',
    playerUsername: '',
    creatorAvatar: 'avatar-m-1',
    playerAvatar: 'avatar-m-3',
    amount: 0,
  });
  const [code, setCode] = useState('');
  const [formCode, setFormCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [codeCopied, setCodeCopied] = useState(false);

  const [errorPopupMessage, setErrorPopupMessage] = useState('');
  const [showErrorPopup, setShowErrorPopup] = useState(false);

  useEffect(() => {
    const subscriptions = socketSubscriptions(localScopeSocket);
    if (!localScopeSocket) return;
    window.scrollTo(0, 0);
    //send initialization events
    localScopeSocket?.emit('init');
    localScopeSocket?.emit('joinRoom', match.params.id);
    subscriptions.on('try-again', () => {
      setTimeout(() => {
        localScopeSocket?.emit('joinRoom', match.params.id);
      }, 100);
    });

    subscriptions.on(
      'challenge_room_view',
      (
        challengeData: React.SetStateAction<{
          gameMode: string;
          state: string;
          creatorUsername: string;
          playerUsername: string;
          creatorAvatar: string;
          playerAvatar: string;
          amount: number;
        }>,
      ) => {
        setChallengeData(challengeData);
      },
    );

    //listen for code event
    subscriptions.on('code', (code: React.SetStateAction<string>) => {
      setCode(code);
    });
    subscriptions.on('error', ({ message }: { message: string }) => {
      // toast.error(message);
      setErrorPopupMessage(message);
      setShowErrorPopup(true);
    });

    // //listen for code changable event
    // subscriptions.on('code_changable', (by) => {
    // 	if (by == user._id) {
    // 		setCodeChangable(true);
    // 	}
    // });

    //listen for redirect event
    subscriptions.on(
      'redirect',
      ({
        to,
        challengeCode,
        importantRedirect,
        roomPageRedirect,
        redirectToMode,
      }: {
        to: string;
        challengeCode: string;
        importantRedirect: boolean;
        roomPageRedirect: string;
        redirectToMode: string;
      }) => {
        if (importantRedirect && to) {
          navigate(to);
        } else if (roomPageRedirect) {
          if (challengeCode === code) {
            if (redirectToMode) {
              if (to) {
                navigate(`/${to}`);
              } else {
                const redirectOnGameMode: Record<string, string> = {
                  classic: 'play',
                  automatch: 'ludo-lite',
                };
                const to = redirectOnGameMode[challengeData.gameMode] || 'play';
                navigate(`/${to}`);
              }
            }
          }
        }
      },
    );

    //handle reconnect
    localScopeSocket?.io.on('reconnect', () => {
      //send initialization events
      localScopeSocket?.emit('init', {
        id: localStorage.getItem('id'),
        key: localStorage.getItem('key'),
      });
      setTimeout(() => {
        localScopeSocket?.emit('joinRoom', match.params.id);
      }, 1000);
    });

    localScopeSocket?.emit('page_change');
    return () => {
      subscriptions.dispose();
    };
  }, [socketInitiated]);

  useEffect(() => {
    (async () => {
      if (!localStorage.getItem('id')) {
        return;
      }
      try {
        const response = await fetch(`${API_URL}/user/me`, {
          mode: 'cors',
          headers: getHeader(),
        });
        const responseBody = await response.json();
        assertSession(responseBody);
      } catch (e) {
        if (e instanceof Error) {
          // toast.error(e.message);
          setErrorPopupMessage(e.message);
          setShowErrorPopup(true);
        } else {
          // toast.error('Something Went Wrong');
          setErrorPopupMessage('Something Went Wrong');
          setShowErrorPopup(true);
        }
      }
    })();
  }, []);

  const postResult = async ({
    result,
    cancellationReason = '',
  }: {
    result: string;
    cancellationReason?: string;
  }) => {
    setLoading(true);
    localScopeSocket?.emit('update_result', {
      id: match.params.id,
      result,
      cancellationReason,
    });
    setLoading(false);
    toast.success('Your result has been saved!');
    const redirectOnGameMode: Record<string, string> = {
      'appludo/classic-automatch': 'appludo-lite',
      'appludo/classic-manual': 'appludo-rich',
    };
    const to = redirectOnGameMode[challengeData.gameMode] || 'play';
    navigate(`/${to}`);
  };

  return (
    <>
      <HeaderSection
        title={'App Mode'}
        showBackButton={true}
        backUrl={'/appludo-rich'}
        amount={true}
      />

      <div style={{ margin: '15px' }}>
        {/* <div className="d-flex alig-items-center justify-content-between mt-2 mb-3">
					<Button className="text-capitalize" onClick={() => navigate(-1)}>
						<ArrowLeftShort className="me-2" />
						<span className="text-capitalize">Back</span>
					</Button>
					<Guide
						showGuide={showGuide}
						handleCloseGuide={handleCloseGuide}
						handleShowGuide={handleShowGuide}
					/>
				</div> */}
        {/* <Card className="mb-3 shadow">
					<Card.Body className="text-start">
						<div className="d-flex align-items-center justify-content-between">
							<Stack gap={2} className="d-flex flex-column align-items-start">
								<div
									className="bg-dark rounded-circle me-2"
									style={{ height: '24px', width: '24px' }}
								>
									<img src={avatars[challengeData?.creatorAvatar]} alt="avatar" />
								</div>
								<span
									className="fw-semibold text-truncate text-start"
									style={{ width: '100px' }}
								>
									{challengeData.creatorUsername}
								</span>
							</Stack>
							<Stack gap={2} className="d-flex flex-column align-items-center">
								<span>
									<em>
										<img src={versesIcon} alt="verses-icon" width={24} />
									</em>
								</span>
								<span className="text-success fw-bold text-center">
									&#8377;{challengeData.amount}
								</span>
							</Stack>
							<Stack gap={2} className="d-flex flex-column align-items-end">
								<div
									className="bg-dark rounded-circle"
									style={{ height: '24px', width: '24px' }}
								>
									<img src={avatars[challengeData?.playerAvatar]} alt="avatar" />
								</div>
								<span
									className=" fw-semibold text-truncate text-end"
									style={{ width: '100px' }}
								>
									{challengeData?.playerUsername}
								</span>
							</Stack>
						</div>
					</Card.Body>
				</Card> */}
        {/* Room Code */}
        <Card className="mb-3 shadow">
          <Card.Header className="bg-light text-dark text-capitalize">
            room code
          </Card.Header>
          <Card.Body>
            {!challengeData.creatorUsername ? null : !code &&
              challengeData.creatorUsername === user.username ? (
              <>
                <input
                  type="tel"
                  className="mb-1 form-control"
                  placeholder="Enter Room Code"
                  value={formCode}
                  onChange={(e) => {
                    if (Number.isNaN(Number(e.target.value))) return;
                    if (e.target.value.length > 8) return;
                    setFormCode(e.target.value);
                  }}
                />
              </>
            ) : code ? (
              <h1 className="py-3 fw-bold">{code}</h1>
            ) : (
              <Stack
                gap={3}
                direction={'horizontal'}
                className="mb-3 d-flex align-items-center justify-content-center"
              >
                <Spinner animation="border" role="status">
                  <span className="visually-hidden">Loading Room Code</span>
                </Spinner>
                <span className="text-capitalize">waiting for Room Code</span>
              </Stack>
            )}
            <div className="d-grid mb-1">
              {challengeData.creatorUsername === user.username && !code && (
                <button
                  className={
                    'btn text-capitalize d-flex align-items-center justify-content-center'
                  }
                  style={{ backgroundColor: '#FFCA37', color: '#000' }}
                  disabled={formCode.length !== 8}
                  onClick={async () => {
                    localScopeSocket?.emit('code', {
                      code: formCode,
                      id: match.params.id,
                    });
                  }}
                >
                  <span>Submit Code</span>
                </button>
              )}
            </div>
            <div className="d-grid">
              <button
                disabled={!code}
                className={`btn text-capitalize d-flex align-items-center justify-content-center`}
                style={{
                  backgroundColor: codeCopied ? 'green' : '#FFCA37',
                  color: '#000',
                }}
                onClick={async () => {
                  await copyToClipboard(code?.toString());
                  setCodeCopied(true);
                  setTimeout(() => setCodeCopied(false), 1500);
                }}
              >
                <ClipboardFill color="#000" className="me-1" />
                <span>{codeCopied ? 'copied!!' : 'copy code'}</span>
              </button>
            </div>
          </Card.Body>
        </Card>
        {/* Game Result */}
        <Card className="mb-3 shadow">
          <Card.Header className="bg-light text-dark text-capitalize">
            game result
          </Card.Header>
          <Card.Body>
            <p>
              {
                'If You are Not Playing the Game or the Game has not been started within 2 minutes, Please Select Cancel with Proper Reason and Submit the Result'
              }
            </p>
            <div className="d-flex flex-column align-content-stretch">
              {challengeData.state === 'hold' ? (
                <>
                  <WinningResult
                    match={match}
                    loading={loading}
                    setLoading={setLoading}
                    postResult={postResult}
                    code={code}
                  />
                  <LossingResult
                    loading={loading}
                    postResult={postResult}
                    code={code}
                  />
                </>
              ) : null}
              <CancelResult
                loading={loading}
                postResult={postResult}
                code={code}
              />
            </div>
          </Card.Body>
        </Card>
        <Card>
          <Card.Header>Penalty</Card.Header>
          <Card.Body>
            <Table striped bordered hover>
              <thead>
                <tr>
                  <th>Amount</th>
                  <th>Reason</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>&#8377;100</td>
                  <td>Fraud / Fake Screenshot</td>
                </tr>
                <tr>
                  <td>&#8377;100</td>
                  <td>Wrong Update</td>
                </tr>
                <tr>
                  <td>&#8377;50</td>
                  <td>Abusing</td>
                </tr>
              </tbody>
            </Table>
          </Card.Body>
        </Card>
      </div>
      <ErrorPopup
        errorMessage={errorPopupMessage}
        show={showErrorPopup}
        onClose={() => setShowErrorPopup(false)}
      />
    </>
  );
};

export default Room;
