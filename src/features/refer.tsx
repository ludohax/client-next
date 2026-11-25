import { useState, useEffect, useRef } from 'react';
import { Button, Card, InputGroup, Form, Table } from 'react-bootstrap';
import {
  PlayCircleFill,
  Clipboard,
  VolumeUp,
  VolumeMute,
} from 'react-bootstrap-icons';
import LoadingSpinner from '../components/LoadingSpinner';
const GiftBox = '/media/svg/gift-box.svg';

import { API_URL, assertSession, copyToClipboard, getHeader } from '../utils';
import HeaderSection from '../components/HeaderSection';
import BottomBar from '../components/bottomBar';
import ErrorPopup from '../components/popupScreens/ErrorPopup';
import VideoOffcanvas from '../components/VideoOffcanvas';
const viewListIcon = '/media/svg/view-list.svg';
const shareIcon = '/media/referral/share.svg';
const referSound = '/media/sounds/refer-sound.mp3';

export default function ReferralPage() {
  const [referralCode, setReferalCode] = useState(
    localStorage.getItem('/user/referelcode'),
  );
  const [percentages, setPercentages] = useState({
    referBonus: 2,
    deduction: {
      bellow: 3,
      above: 3,
    },
  });
  const [errorPopupMessage, setErrorPopupMessage] = useState('');
  const [showErrorPopup, setShowErrorPopup] = useState(false);
  const [codeCopied, setCodeCopied] = useState(false);
  const [clipboardCopied, setClipboardCopied] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [activeStep, setActiveStep] = useState<number | null>(null);

  const [earningsData, setEarningsData] = useState({
    topReferrals: [] as {
      _id: string;
      name: string;
      games: number;
      earnings: number;
    }[],
    referred: 0,
    gamesBonus: 0,
    depositBonus: 0,
  });
  const [isLoadingEarnings, setIsLoadingEarnings] = useState(false);

  const [showVideoOffcanvas, setShowVideoOffcanvas] = useState(false);
  const referVideoUrl = 'https://assets.ludoroom.co/LP-Refer.mp4';

  const [activeTab, setActiveTab] = useState('how');
  const referalLink = `${window.location.origin}/register?refer=${referralCode}`;
  const referalLinkWithHash = `${window.location.origin}/register?refer=${referralCode}`;
  const whatsappUrl = `whatsapp://send?text=Play Ludo and earn Rs10000 daily.%0ACommission Charge - ${percentages.deduction?.bellow}% Only%0AReferral - ${percentages.referBonus}% On All Games%0A24x7 Live Chat Support%0AInstant Withdrawal Via UPI/Bank%0ARegister Now, My refer code is ${referralCode}.%0A👇👇%0A${referalLink}`;
  const telegramUrl = `tg://msg_url?url=${encodeURI(
    referalLinkWithHash,
  )}&text=Play Ludo and earn Rs10000 daily.%0ACommission Charge - ${
    percentages.deduction?.bellow
  }% Only%0AReferral - ${
    percentages.referBonus
  }% On All Games%0A24x7 Live Chat Support%0AInstant Withdrawal Via UPI/Bank%0ARegister Now, My refer code is ${referralCode}.`;
  const copyText =
    'Play Ludo and earn Rs10000 daily.\nCommission Charge - ' +
    `${percentages.deduction?.bellow}% Only\nReferral - ${percentages.referBonus}% On All Games\n24x7 Live Chat Support\nInstant Withdrawal Via UPI/Bank\nRegister Now, My refer code is ${referralCode}.\n👇👇\n${referalLinkWithHash}`;
  useEffect(() => {
    let mounted = true;
    window.scrollTo(0, 0);
    (async () => {
      try {
        const cachedReferelCodeString =
          localStorage.getItem('/user/referelcode');
        const cachedReferelCode =
          cachedReferelCodeString && JSON.parse(cachedReferelCodeString);
        let response =
          cachedReferelCode ??
          (await fetch(`${API_URL}/user/referelcode`, {
            method: 'GET',
            mode: 'cors',
            headers: getHeader(),
          }));
        let responseBody = cachedReferelCode ?? (await response.json());
        assertSession(responseBody);
        localStorage.setItem('/user/referelcode', JSON.stringify(responseBody));
        if (mounted) {
          setReferalCode(responseBody.code);
        }
        response = await fetch(`${API_URL}/site/percentages`, {
          method: 'GET',
          mode: 'cors',
        });
        responseBody = await response.json();
        assertSession(responseBody);
        if (mounted) {
          setPercentages(responseBody);
        }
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
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    let mounted = true;

    const fetchEarningsData = async () => {
      if (activeTab === 'earnings') {
        setIsLoadingEarnings(true);
        setErrorPopupMessage('');
        try {
          const response = await fetch(`${API_URL}/user/refer-earnings`, {
            method: 'GET',
            mode: 'cors',
            headers: getHeader(),
          });
          const responseBody = await response.json();
          assertSession(responseBody);

          if (mounted && responseBody.success) {
            setEarningsData(responseBody.data);
          } else if (mounted) {
            setErrorPopupMessage(
              responseBody.message || 'Failed to load earnings data',
            );
            setShowErrorPopup(true);
          }
        } catch (e) {
          if (mounted) {
            setErrorPopupMessage(
              e instanceof Error ? e.message : 'Something went wrong',
            );
            setShowErrorPopup(true);
          }
        } finally {
          if (mounted) {
            setIsLoadingEarnings(false);
          }
        }
      }
    };

    fetchEarningsData();

    return () => {
      mounted = false;
    };
  }, [activeTab]);

  const handleSoundToggle = () => {
    const newSoundState = !soundOn;
    setSoundOn(newSoundState);
    sessionStorage.setItem('referSoundOn', newSoundState ? 'true' : 'false');

    if (audioRef.current) {
      if (newSoundState) {
        audioRef.current.play().catch((error) => {
          console.log('Audio play error:', error);
        });
      } else {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
    }
  };

  useEffect(() => {
    const savedSoundPreference = sessionStorage.getItem('referSoundOn');
    if (savedSoundPreference !== null) {
      setSoundOn(savedSoundPreference === 'true');
    }

    audioRef.current = new Audio(referSound);
    audioRef.current.loop = false;

    const handleAudioEnded = () => {
      setSoundOn(false);
      sessionStorage.setItem('referSoundOn', 'false');
    };

    audioRef.current.addEventListener('ended', handleAudioEnded);

    if (savedSoundPreference !== 'false') {
      audioRef.current.play().catch((error) => {
        console.log('Auto-play was prevented:', error);
        setSoundOn(false);
        sessionStorage.setItem('referSoundOn', 'false');
      });
    }

    const handleBeforeUnload = () => {
      if (audioRef.current) {
        audioRef.current.pause();
        sessionStorage.setItem('referSoundOn', 'false');
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      if (audioRef.current) {
        audioRef.current.removeEventListener('ended', handleAudioEnded);
        audioRef.current.pause();
        audioRef.current = null;
        sessionStorage.setItem('referSoundOn', 'false');
      }
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);

  const formatAmount = (amount: number) => {
    return amount % 1 === 0 ? amount : amount.toFixed(2);
  };

  const totalEarnings = formatAmount(
    (earningsData.depositBonus || 0) + (earningsData.gamesBonus || 0),
  );

  const handleVideoOffcanvasShow = () => {
    setShowVideoOffcanvas(true);
    setSoundOn(false);
    sessionStorage.setItem('referSoundOn', 'false');
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  };

  return (
    <>
      <HeaderSection showLogo={true} amount={true} />
      <div
        className="p-0 py-3"
        style={{ display: 'block', height: 'auto', minHeight: '100vh' }}
      >
        <div className="ludo-tournament-game-list">
          <div
            className={`page-header ${activeTab === 'how' ? 'ls' : 'rs'}`}
            style={{}}
          >
            <div className="header-title" onClick={() => setActiveTab('how')}>
              How it Works?
            </div>
            <div
              className="header-title"
              onClick={() => setActiveTab('earnings')}
            >
              Your Earnings
            </div>
            <div className="custom-border"></div>
          </div>
        </div>

        {activeTab === 'how' ? (
          <>
            <Card className="shadow border-0 mx-3 mb-4 psition-relative overflow-hidden">
              <div className="position-absolute top-0 end-0">
                <img className="img-fluid" src={GiftBox} alt="" />
              </div>
              <Card.Body className="p-4">
                <div className="row align-items-center">
                  <div className="col-12 p-0">
                    <h2
                      className="title d-flex align-items-center mb-3"
                      style={{
                        fontFamily: 'exo2',
                        fontSize: '22px',
                        fontWeight: '600',
                      }}
                    >
                      Refer your friends{' '}
                      <PlayCircleFill
                        onClick={handleVideoOffcanvasShow}
                        style={{ cursor: 'pointer' }}
                        className="ms-2"
                        size={24}
                      />
                    </h2>
                    <p
                      className="text-start mb-0"
                      style={{ fontFamily: 'exo2', fontSize: '16px' }}
                    >
                      Earn ₹10 Instantly and 5% <br /> lifetime Commission on
                      your <br /> referred friend's winnings!
                    </p>
                  </div>
                </div>
              </Card.Body>
              <Card.Footer className="p-0 border-0">
                <InputGroup
                  className="border-dark rounded-3 overflow-hidden"
                  style={{
                    backgroundColor: '#FFDD80',
                    borderStyle: 'dashed',
                    borderWidth: '2px',
                  }}
                >
                  <Form.Control
                    value={referralCode || ''}
                    readOnly
                    className="border-0 bg-transparent text-start"
                    style={{ fontFamily: 'Poppins', fontSize: '20px' }}
                  />
                  <Button
                    className="border-0 me-2"
                    style={{ backgroundColor: '#FFDD80', boxShadow: 'none' }}
                    onClick={async () => {
                      await copyToClipboard(referralCode?.toString());
                      setClipboardCopied(true);
                      setTimeout(() => setClipboardCopied(false), 1500);
                    }}
                  >
                    {clipboardCopied ? (
                      <span
                        style={{
                          color: 'black',
                          fontFamily: 'exo2',
                          fontSize: '14px',
                          fontWeight: '500',
                        }}
                      >
                        Copied!
                      </span>
                    ) : (
                      <Clipboard size={24} color="black" />
                    )}
                  </Button>

                  <Button
                    style={{
                      backgroundColor: 'transparent',
                      border: 'none',
                      boxShadow: 'none',
                      width: '49px',
                      height: '40px',
                    }}
                    onClick={() => {
                      if (navigator.share) {
                        navigator
                          .share({
                            title: 'Refer & Earn',
                            // text: `Play Ludo and earn Rs10000 daily.\nCommission Charge - ${percentages.deduction?.bellow}% Only\nReferral - ${percentages.referBonus}% On All Games\n24x7 Live Chat Support\nInstant Withdrawal Via UPI/Bank\nRegister Now, My refer code is ${referralCode}.\n👇👇\n${referalLink}`,
                            text: `Play Ludo and earn Rs10000 daily.\nCommission Charge - 5% Only\nReferral - 5% On All Games\n24x7 Live Chat Support\nInstant Withdrawal Via UPI/Bank\nRegister Now, My refer code is ${referralCode}.\n👇👇\n${referalLink}`,
                            // url: referalLink,
                          })
                          .catch((error) =>
                            console.log('Error sharing:', error),
                          );
                      } else {
                        if (window.Android) {
                          try {
                            window.Android.shareText(
                              'Refer & Earn',
                              `Play Ludo and earn Rs10000 daily.\nCommission Charge - 5% Only \nReferral - 5% On All Games \n24x7 Live Chat Support \nInstant Withdrawal Via UPI/Bank \nRegister Now, My refer code is ${referralCode}. \n👇👇\n${referalLink}`,
                              window.location.href,
                            );
                          } catch (error) {
                            alert(error);
                          }
                        } else {
                          alert('Your device does not support native sharing.');
                        }
                      }
                    }}
                  >
                    <img
                      src={shareIcon}
                      alt="share"
                      style={{
                        marginLeft: '-10px',
                        marginTop: '-10px',
                        width: '48px',
                        height: '48px',
                      }}
                    />
                  </Button>
                </InputGroup>
              </Card.Footer>
            </Card>
            <div className="steps-refer mx-3">
              <div className="d-flex align-items-center mb-3">
                <div className="position-relative me-3">
                  <div
                    className={`step-item ${
                      activeStep === 1 ? 'active' : ''
                    } rounded-circle`}
                    onClick={() => setActiveStep(1)}
                  >
                    <span className="step fw-bold" style={{ fontSize: '14px' }}>
                      STEP
                      <br />1
                    </span>
                  </div>
                  <div
                    className="position-absolute"
                    style={{
                      height: '50px',
                      borderLeft: '3px dashed #000',
                      left: '50%',
                      top: '78px',
                    }}
                  ></div>
                </div>
                <div>
                  <h5
                    className="step-title text-start"
                    style={{ color: activeStep === 1 ? '#FFCA37' : '#000' }}
                  >
                    Share & Invite Friends 📩
                  </h5>
                  <p
                    className="step-p mb-0 text-start"
                    style={{ color: activeStep === 1 ? '#FFCA37' : '#000' }}
                  >
                    Copy the link and send it to your friends <br /> to join.
                  </p>
                </div>
              </div>
              <div className="d-flex align-items-start mb-1">
                <div className="position-relative me-3">
                  <div
                    className={`step-item ${
                      activeStep === 2 ? 'active' : ''
                    } rounded-circle`}
                    onClick={() => setActiveStep(2)}
                    style={{ marginTop: '9px' }}
                  >
                    <span className="step fw-bold" style={{ fontSize: '14px' }}>
                      STEP
                      <br />2
                    </span>
                  </div>
                  <div
                    className="position-absolute"
                    style={{
                      height: '50px',
                      borderLeft: '3px dashed #000',
                      left: '50%',
                      top: '86px',
                    }}
                  ></div>
                </div>
                <div>
                  <h5
                    className="step-title text-start"
                    style={{
                      color: activeStep === 2 ? '#FFCA37' : '#000',
                      marginTop: '10px',
                    }}
                  >
                    Friend Signs Up - Get ₹30 🎉
                  </h5>
                  <p
                    className="step-p text-start"
                    style={{ color: activeStep === 2 ? '#FFCA37' : '#000' }}
                  >
                    On sign up, he gets ₹20 Instantly & you <br /> get ₹10 when
                    he makes first deposit.
                  </p>
                </div>
              </div>
              <div className="d-flex align-items-start mb-1">
                <div className="position-relative me-3">
                  <div
                    className={`step-item ${
                      activeStep === 3 ? 'active' : ''
                    } rounded-circle`}
                    onClick={() => setActiveStep(3)}
                    style={{ marginTop: '13px' }}
                  >
                    <span className="step fw-bold" style={{ fontSize: '14px' }}>
                      STEP
                      <br />3
                    </span>
                  </div>
                </div>
                <div>
                  <h5
                    className="step-title text-start"
                    style={{
                      color: activeStep === 3 ? '#FFCA37' : '#000',
                      marginTop: '13px',
                    }}
                  >
                    Earn 5% Commission for Life 💸
                  </h5>
                  <p
                    className="step-p text-start"
                    style={{ color: activeStep === 3 ? '#FFCA37' : '#000' }}
                  >
                    Every time your friend wins, you get 5% <br /> commission on
                    their earnings.
                  </p>
                </div>
              </div>
            </div>

            <div className="text-center" style={{ marginBottom: '100px' }}>
              {soundOn ? (
                <Button
                  variant="link"
                  className="text-warning mx-2"
                  onClick={handleSoundToggle}
                >
                  <VolumeUp size={60} className="opacity-100" />
                </Button>
              ) : (
                <Button
                  variant="link"
                  className="text-warning mx-2"
                  onClick={handleSoundToggle}
                >
                  <VolumeMute size={60} className="opacity-100" />
                </Button>
              )}
            </div>
          </>
        ) : (
          <>
            {isLoadingEarnings ? (
              <LoadingSpinner />
            ) : // ) : earningsData.topReferrals && earningsData.topReferrals.length > 0 ? (
            earningsData.referred && earningsData.referred > 0 ? (
              <>
                <Card className="shadow earning-card mx-3 mb-5 position-relative overflow-hidden">
                  <div className="position-absolute top-0 end-0">
                    <img className="img-fluid" src={GiftBox} alt="" />
                  </div>
                  <Card.Body className="p-4">
                    <div className="row align-items-center">
                      <div className="your-earnings col-12 p-0">
                        <h3 className="title mb-2 text-start">
                          Your Lifetime Earnings
                        </h3>
                        <h1 className="fw-bold mb-1 text-start">
                          ₹{totalEarnings}
                        </h1>
                        <p className="fs-12 fw-medium text-uppercase mb-0 text-start">
                          (SIGNUP BONUS + GAMES BONUS)
                        </p>
                      </div>
                    </div>
                  </Card.Body>
                  <div
                    className="d-flex align-items-center text-center border-top border-black"
                    style={{ backgroundColor: '#FFE082' }}
                  >
                    <div className="flex-grow-1 p-3 py-2">
                      <div
                        className="fs-14 fw-semibold mb-2"
                        style={{ fontFamily: 'exo2' }}
                      >
                        Referred
                      </div>
                      <div className="fs-16">{earningsData.referred || 0}</div>
                    </div>
                    <div
                      style={{ border: '1px solid #000', height: '26px' }}
                    ></div>
                    <div className="flex-grow-1 p-3 py-2">
                      <div
                        className="fs-14 fw-semibold mb-2"
                        style={{ fontFamily: 'exo2' }}
                      >
                        Deposit
                      </div>
                      <div className="fs-16">
                        ₹{formatAmount(earningsData.depositBonus || 0)}
                      </div>
                    </div>
                    <div
                      style={{ border: '1px solid #000', height: '26px' }}
                    ></div>
                    <div className="flex-grow-1 p-3 py-2">
                      <div
                        className="fs-14 fw-semibold mb-2"
                        style={{ fontFamily: 'exo2' }}
                      >
                        Games Bonus
                      </div>
                      <div className="fs-16">
                        ₹{formatAmount(earningsData.gamesBonus || 0)}
                      </div>
                    </div>
                  </div>
                </Card>

                <div className="mx-3 mb-4">
                  <h3
                    className="mb-3 text-start"
                    style={{
                      fontFamily: 'exo2',
                      fontSize: '22px',
                      fontWeight: '600',
                    }}
                  >
                    Your Top Referrals
                  </h3>
                  <Table
                    responsive
                    borderless
                    className=""
                    style={{ marginBottom: '60px' }}
                  >
                    <thead style={{ backgroundColor: '#DDDDDD' }}>
                      <tr>
                        <th
                          className="py-2 text-start"
                          style={{
                            borderTopLeftRadius: '15px',
                            backgroundColor: '#DDDDDD',
                          }}
                        >
                          #
                        </th>
                        <th
                          className="py-2 text-start"
                          style={{ backgroundColor: '#DDDDDD' }}
                        >
                          Name
                        </th>
                        <th
                          className="py-2 text-start"
                          style={{ backgroundColor: '#DDDDDD' }}
                        >
                          Games
                        </th>
                        <th
                          className="py-2 text-start"
                          style={{
                            borderTopRightRadius: '15px',
                            backgroundColor: '#DDDDDD',
                          }}
                        >
                          Earning
                        </th>
                      </tr>
                    </thead>
                    {/* <tbody>
											{earningsData.topReferrals.map((referral, index) => (
												<tr key={referral._id || index}>
													<td className="text-start">
														<div className="table-badge text-start">
															<div className="tbadge text-start">
																<span>{index + 1}</span>
															</div>
														</div>
													</td>
													<td className="text-start">{referral.username}</td>
													<td className="text-start">₹ {referral.games}</td>
													<td className="text-start">₹ {referral.earnings.toFixed(2)}</td>
												</tr>
											))}
										</tbody> */}

                    <tbody>
                      {earningsData.topReferrals.map((referral, index) => {
                        const formatNumber = (num: number) => {
                          if (num >= 1000) {
                            return (
                              (num / 1000).toFixed(1).replace(/\.0$/, '') + 'k'
                            );
                          } else if (num >= 1000000) {
                            return (
                              (num / 1000000).toFixed(1).replace(/\.0$/, '') +
                              'M'
                            );
                          } else if (num >= 1000000000) {
                            return (
                              (num / 1000000000)
                                .toFixed(1)
                                .replace(/\.0$/, '') + 'B'
                            );
                          }
                          return num;
                        };

                        return (
                          <tr key={referral._id || index}>
                            <td className="text-start">
                              <div className="table-badge text-start">
                                <div className="tbadge text-start">
                                  <span>{index + 1}</span>
                                </div>
                              </div>
                            </td>
                            <td className="text-start">{referral.name}</td>
                            <td className="text-start">
                              {formatNumber(referral.games)}
                            </td>
                            <td className="text-start">
                              ₹{' '}
                              {formatNumber(
                                Number(referral.earnings.toFixed(2)),
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </Table>
                </div>
              </>
            ) : (
              <div
                className="text-center align-items-center"
                style={{ marginTop: '100px' }}
              >
                <img
                  src={viewListIcon}
                  alt=""
                  style={{ width: '80px', height: '80px' }}
                />
                <p
                  style={{
                    marginTop: '10px',
                    fontFamily: 'Poppins',
                    fontSize: '14px',
                    fontWeight: '600',
                  }}
                >
                  Not Enough Data
                </p>
              </div>
            )}
          </>
        )}
      </div>
      <BottomBar activeTab="referral" />
      <ErrorPopup
        errorMessage={errorPopupMessage}
        show={showErrorPopup}
        onClose={() => setShowErrorPopup(false)}
      />

      <VideoOffcanvas
        show={showVideoOffcanvas}
        onHide={() => setShowVideoOffcanvas(false)}
        videoUrl={referVideoUrl}
      />
    </>
  );
}
