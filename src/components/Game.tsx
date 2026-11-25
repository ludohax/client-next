import type { Customer, Tournament } from '@/lib/models';
import React, { useState, useContext, useEffect } from 'react';
import { Button, Col, Container, Row } from 'react-bootstrap';
import { Link, Navigate as Redirect, useNavigate } from '@/lib/navigation';
import { UserContext } from '../hook/User';
import { API_URL, getHeader } from '../utils';
import BottomBar from './bottomBar';
import InfoSlider from './InfoSlider';
import HeaderSection from './HeaderSection';
import LoadingSpinner from './LoadingSpinner';
import LimitedTimeOffer from '../components/popupScreens/LimitedTimeOffer';
const ClassicLite = '/media/games/classic-lite.png';
//const ClassicRich = '/media/games/classic-rich.png';
const ClassicAppMode = '/media/games/classic-app-mode.png';
//const LudoBattle = '/media/games/ludo-battle.png';
//const OneTokenLudo = '/media/games/1_ludo_token.png';
//const SnakesSprint = '/media/games/snakes-sprint.png';
const ReferIcon = '/media/icons/logos/referIcon.png';
const LiveChatIcon = '/media/icons/logos/liveChatSupport.png';
const InstantWithdrawIcon = '/media/icons/logos/instantWithdrawal.png';
const SecureIcon = '/media/icons/logos/secureIcon.png';
const DownloadApp = '/media/icons/logos/downloadAppIcon.png';
const LeaderboardIcon = '/media/icons/logos/leaderboardIcon.png';
//const KycIcon = '/media/icons/logos/kycIcon.png';
const TimerOverlay = '/media/icons/logos/timeOverLay.png';
const CertifiedOverlay = '/media/icons/logos/certifiedOverlay.png';
const InformationIcon = '/media/icons/informationIcon.svg';
const LudoBoard = '/media/games/ludo-board.webp';
const TournamentBanner = '/media/games/tournament-banner.webp';
const LudoBoardGlow = '/media/games/ludo-board-glow.webp';
const ClassicLudoBoard = '/media/games/classic-ludo-banner.png';
const trendingIcon = '/media/trendingIcon.png';
//import KYCBonusPopup from '../components/popupScreens/KYCBonusPopup';
import { useFirebaseMessaging } from '../hook/firebaseMessaging';
import BonusCard from './BonusCard';

function ResponsiveImage({
  desktop,
  tablet,
  mobile,
  imageStyles,
  imageClasses,
}: {
  desktop: string;
  tablet: string;
  mobile: string;
  imageStyles: React.CSSProperties;
  imageClasses: string;
}) {
  return (
    <picture>
      <source media="(min-width:1024px)" srcSet={desktop} />
      <source media="(min-width:768px)" srcSet={tablet} />
      <img
        src={mobile}
        alt="ludo classic"
        style={imageStyles}
        className={imageClasses}
      />
    </picture>
  );
}

const categoriesMap = {
  '1-token': 'oneToken',
  'quick-ludo': 'quickLudo',
  classic: 'classic',
  'Snakes Sprint': 'snl',
  'Multi Players': 'multiplayer',
};

const shimmerStyle = `
  @keyframes shimmer {
    0% {
      left: -50%;
    }
    100% {
      left: 150%;
    }
  }

  .play-button {
    position: relative;
    overflow: hidden;
  }

  .play-button::before {
    content: "";
    position: absolute;
    top: 0;
    left: -100%;
    width: 50%;
    height: 100%;
    background: linear-gradient(90deg, 
                               rgba(255, 255, 255, 0) 0%, 
                               rgba(255, 255, 255, 0.3) 50%, 
                               rgba(255, 255, 255, 0) 100%);
    animation: shimmer 1.5s infinite;
    z-index: 1;
  }
`;

function setValueWithExpiry(key: string, value: string, expiryMs: number) {
  const now = new Date();
  const item = {
    value: value,
    expiry: now.getTime() + expiryMs,
  };
  localStorage.setItem(key, JSON.stringify(item));
}

function getValueWithExpiry(key: string) {
  const itemStr = localStorage.getItem(key);
  if (!itemStr) {
    return null;
  }
  const item = JSON.parse(itemStr);
  const now = new Date();
  if (now.getTime() > item.expiry) {
    localStorage.removeItem(key);
    return null;
  }
  return item.value;
}

export default function Game({ alert: siteAlert }: { alert: string }) {
  const navigate = useNavigate();
  const { token: _token } = useFirebaseMessaging();
  const { userInCtx: user } = useContext(UserContext);
  const [megaTournamentId, setMegaTournamentId] = useState('');
  const [currentlyPlayingUsers, setNumberOfPlayers] = useState('...');
  const [megaTournamentDetails, setMegaTournamentDetails] =
    useState<Tournament | null>(null);
  const [loading, setLoading] = useState(true);
  const [showOfferPopup, setShowOfferPopup] = useState(false);

  //async function fetchUserData() {
  //try {
  //const response = await fetch(`${API_URL}/user/me`, {
  //mode: 'cors',
  //headers: getHeader(),
  //});
  //const responseBody = await response.json();

  //} catch (error) {
  //console.error('Error fetching user data:', error);
  //setShowOfferPopup(false);
  //}
  //}

  //async function fetchMegaTournamentId() {
  //try {
  //setLoading(true);
  //const response = await fetch(`${API_URL}/user/mega-tournament`, {
  //method: 'GET',
  //headers: getHeader(),
  //});
  //const responseBody = await response.json();
  //if (responseBody.err) return;
  //setMegaTournamentId(responseBody.data.id || '');
  //setMegaTournamentDetails(responseBody.data);
  //} catch (error) {
  //console.error('Error fetching mega tournament ID:', error);
  //} finally {
  //setLoading(false);
  //}
  //}

  async function fetchNumberOfActivePlayers() {
    try {
      const response = await fetch(`${API_URL}/site/currently-playing`, {
        method: 'GET',
        headers: getHeader(),
      });
      const responseBody = await response.json();
      if (responseBody.err) return;
      setNumberOfPlayers(responseBody?.data?.count || 0);
    } catch (error) {
      console.error('Error fetching number of active players:', error);
    } finally {
      //setLoading(false);
    }
  }

  useEffect(() => {
    //await Promise.all([
    //fetchMegaTournamentId();
    fetchNumberOfActivePlayers();
  }, []);

  useEffect(() => {
    if (!user.phone) return;
    setLoading(false);
    //if (user.displayFirstDepositPopup) {
    //setShowOfferPopup(true);
    //}
  }, [user]);

  if (localStorage.getItem('otpConfirmed') === 'false') {
    return <Redirect to="/login" />;
  }

  const slidesData = [
    //{
    //icon: KycIcon,
    //title: 'Complete KYC',
    //description:
    //'Complete your KYC & Instantly Get Rs.10 Cashback Bonus in your wallet.',
    //buttonText: 'Submit KYC',
    //onClick: () => navigate('/kyc'),
    //bgGradient: 'linear-gradient(90deg, #262626, #391056, #61004A)',
    //path: '/kyc',
    //},
    {
      icon: ReferIcon,
      title: 'Refer & Earn',
      description: 'Get 5% of their lifetime winnings directly in your wallet.',
      buttonText: 'Invite Now',
      onClick: () => navigate('/refer'),
      buttonDesc: 'Get Rs. 10 Instant',
      bgGradient: 'linear-gradient(90deg, #262626, #391056, #61004A)',
      path: '/refer',
    },
    {
      icon: LiveChatIcon,
      title: 'Live Chat Support',
      description: 'Get Live Chat Support from our agents 24x7 for any issues.',
      buttonText: 'Chat Now!',
      onClick: () => navigate('/support'),
      bgGradient: 'linear-gradient(90deg, #262626, #391056, #61004A)',
      path: '/support',
    },
    {
      icon: InstantWithdrawIcon,
      title: 'Instant Withdrawals',
      description: 'Withdraw your winnings instantly via UPI or IMPS anytime.',
      overlayIcon: TimerOverlay,
      onClick: () => navigate('/sell'),
      bgGradient: 'linear-gradient(90deg, #262626, #391056, #61004A)',
      path: '/sell',
    },
    {
      icon: SecureIcon,
      title: 'Secure & Certified',
      description:
        'Bot-free gameplay & Anti-Cheat algorithms to ensure security.',
      overlayIcon: CertifiedOverlay,
      bgGradient: 'linear-gradient(90deg, #262626, #391056, #61004A)',
      // path: '/',
    },
    {
      icon: DownloadApp,
      title: 'Download App',
      description:
        'Get quick access to features and games instantly via the app.',
      buttonText: 'Download',
      onClick: () => alert('Download App!'),
      bgGradient: 'linear-gradient(90deg, #262626, #391056, #61004A)',
      // path: '/',
    },
    {
      icon: LeaderboardIcon,
      title: 'Checkout New Leaderboard',
      description: 'Win ₹1 Lacs every week! Join Games & Refer your friends!',
      buttonText: 'Check Now',
      onClick: () => navigate('/leaderboard'),
      bgGradient: 'linear-gradient(90deg, #262626, #391056, #61004A)',
      path: '/leaderboard',
    },
  ];

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div>
      <style>{shimmerStyle}</style>
      <HeaderSection backUrl="/" amount={true} showLogo={true} />
      <div className="p-3">
        <BonusCard text="Refer and Earn 5% Commission Lifetime!!" />
        <div className="d-flex align-items-center justify-content-between mt-3 mb-4">
          <div className="d-flex align-items-center gap-2">
            <h1
              style={{ color: 'rgba(0,0,0,0.75)' }}
              className="text-capitalize text-start m-0 fw-bold"
            >
              Games
            </h1>
            <img
              src={InformationIcon}
              alt="Information Icon"
              width={28}
              className="text-dark opacity-75"
            />
          </div>

          <div className="d-flex align-items-center gap-2">
            <span className="status-indicator" />
            <span className="text-dark fw-semibold">
              {currentlyPlayingUsers}+ Playing
            </span>
          </div>

          <BottomBar activeTab="play" />
        </div>
        <div className="flex justify-center">
          {!user.isVerified ? (
            <ClassicLudoCard
              user={user}
              megaTournamentDetails={megaTournamentDetails}
            />
          ) : megaTournamentDetails ? (
            <MegaTournamentCard
              user={user}
              megaTournamentDetails={megaTournamentDetails}
            />
          ) : (
            <ClassicLudoCard
              user={user}
              megaTournamentDetails={megaTournamentDetails}
            />
          )}
        </div>
        <div className="flex justify-center">
          <AppLudoCard
            user={user}
            megaTournamentDetails={megaTournamentDetails}
          />
        </div>
        {
          //<GameGrid user={user} megaTournamentId={megaTournamentId} />
        }
        <InfoSlider
          slides={user.isVerified ? slidesData.slice(1) : slidesData}
        />
      </div>

      <LimitedTimeOffer
        show={showOfferPopup}
        onHide={() => {
          setShowOfferPopup(false);
          setValueWithExpiry(
            'hasLimitedTimeOfferBeenShown',
            'true',
            60 * 60 * 1000,
          );
        }}
      />

      {
        //currentPopup && currentPopup.id === 'kycBonus' && (
        //<KYCBonusPopup
        //show={currentPopup.show}
        //onHide={() => {
        //currentPopup.setShow(false);
        //setValueWithExpiry(currentPopup.key, 'true', currentPopup.expiry);
        //}}
        ///>
        //)
      }

      {/* <VideoOffcanvas
				show={showVideoOffcanvas}
				onHide={() => {
					setShowVideoOffcanvas(false);
					setValueWithExpiry(
						'hasLeaderboardVideoBeenShown',
						'true',
						3 * 60 * 60 * 1000,
					);
				}}
				videoUrl={leaderboardVideoUrl}
				smallRatio={true}
			/> */}
    </div>
  );
}

function GameGrid() {
  //{ user, megaTournamentId }
  //const { isTestAccount } = user;
  return (
    <Container className="p-0" fluid>
      <Row className="mb-3 gx-0">
        <Col style={{ marginRight: '0.25rem' }}>
          <Link to="/appludo-lite" className="text-decoration-none text-black">
            <ResponsiveImage
              desktop={ClassicLite}
              tablet={ClassicLite}
              mobile={ClassicLite}
              imageStyles={{ width: '100%', cursor: 'pointer' }}
              imageClasses={'rounded-3'}
            />
          </Link>
        </Col>
        <Col style={{ marginLeft: '0.25rem' }}>
          <Link to="/appludo-rich" className="text-decoration-none text-black">
            <ResponsiveImage
              desktop={ClassicAppMode}
              tablet={ClassicAppMode}
              mobile={ClassicAppMode}
              imageStyles={{ width: '100%', cursor: 'pointer' }}
              imageClasses={'rounded-3'}
            />
          </Link>
        </Col>
      </Row>
    </Container>
  );
}

const MegaTournamentCard = ({
  user,
  megaTournamentDetails,
}: {
  user: Customer;
  megaTournamentDetails: Tournament | null;
}) => {
  let badgeText = 'Popular';
  if (!user?.isVerified) {
    badgeText = 'FREE';
  } else if (megaTournamentDetails) {
    badgeText = 'NEW';
  }
  const navigate = useNavigate();
  return (
    <div
      className="tournament-container"
      onClick={() => {
        navigate(`/ludo-tournament/${megaTournamentDetails?.id}`);
      }}
    >
      <div className="image-container">
        <img
          src={TournamentBanner}
          alt="Tournament Background"
          className="outer-main-image"
        />
        <div className="inner-container">
          <img
            src={LudoBoardGlow}
            alt="Glow Effect"
            className="white-bg-image"
          />
          <img src={LudoBoard} alt="Ludo Board" className="inner-ludo-logo" />
        </div>
        <div className="new-badge">
          {badgeText}
          <img src={trendingIcon} alt="Play Now" className="new-badge-icon" />
        </div>
      </div>

      <div className="text-content">
        <div className="text-left">
          <div className="mega-tournament">Mega Tournament</div>
          <div className="prize-info">
            First Prize: {megaTournamentDetails?.firstPrize} • Entry Fee: ₹
            {megaTournamentDetails?.entryFee} Only
          </div>
        </div>
        <Button
          className="play-button"
          style={{ verticalAlign: 'middle' }}
          onClick={() => {
            navigate(`/ludo-tournament/${megaTournamentDetails?.id}`);
          }}
        >
          Play Now
        </Button>
      </div>
    </div>
  );
};

const ClassicLudoCard = ({
  user,
  megaTournamentDetails,
}: {
  user: Customer;
  megaTournamentDetails: Tournament | null;
}) => {
  let badgeText = 'Trending';
  const navigate = useNavigate();

  return (
    <div
      className="tournament-container"
      onClick={() => {
        navigate('/web-manual');
      }}
    >
      <div className="image-container">
        <img
          src={TournamentBanner}
          alt="Tournament Background"
          className="outer-main-image"
        />
        <div className="inner-container">
          <img
            src={LudoBoardGlow}
            alt="Glow Effect"
            className="white-bg-image"
          />
          <img
            src={ClassicLudoBoard}
            alt="Ludo Board"
            className="inner-ludo-logo"
          />
        </div>
        <div className="new-badge">
          {badgeText}
          <img src={trendingIcon} alt="Play Now" className="new-badge-icon" />
        </div>
      </div>

      <div className="text-content">
        <div className="text-left">
          <div className="mega-tournament">Classic Web Ludo</div>
          <div className="prize-info">
            Play the Most Popular Ludo Game Format
          </div>
        </div>
        <Button
          className="play-button"
          onClick={() => {
            navigate('/ludo-web');
          }}
        >
          {' '}
          Play Now
        </Button>
      </div>
    </div>
  );
};

const AppLudoCard = ({
  user,
  megaTournamentDetails,
}: {
  user: Customer;
  megaTournamentDetails: Tournament | null;
}) => {
  let badgeText = 'Trending';
  const navigate = useNavigate();

  return (
    <div
      className="tournament-container"
      onClick={() => {
        navigate('/appludo-rich');
      }}
    >
      <div className="image-container">
        <img
          src={TournamentBanner}
          alt="Tournament Background"
          className="outer-main-image"
        />
        <div className="inner-container">
          <img
            src={LudoBoardGlow}
            alt="Glow Effect"
            className="white-bg-image"
          />
          <img
            src={ClassicLudoBoard}
            alt="Ludo Board"
            className="inner-ludo-logo"
          />
        </div>
      </div>

      <div className="text-content">
        <div className="text-left">
          <div className="mega-tournament">Classic App Ludo </div>
          <div className="prize-info">
            {
              //Play the Most Popular Ludo Game Format,
            }
            Ludo King Mode is now Available!
          </div>
        </div>
        <Button
          className="play-button"
          onClick={() => {
            navigate('/ludo-web');
          }}
        >
          Play Now
        </Button>
      </div>
    </div>
  );
};
