import { useContext, useState } from 'react';
import { Link, useNavigate } from '@/lib/navigation';
import { ArrowLeftShort } from 'react-bootstrap-icons';
import { UserContext } from '../hook/User';
import Logout from '../features/profile/logout';
import VideoOffcanvas from './VideoOffcanvas';
const logo_icon = '/media/lp_logo.webp';
const play_icon = '/media/icons/btn_play.png';
const support_icon = '/media/icons/btn_support.png';
const rupee_icon = '/media/wallet/rupee.png';

const HeaderSection = ({
  title = undefined,
  titleAs: Title = 'h2',
  amount = false,
  showBackButton = false,
  backUrl = '/',
  showLogo = true,
  showPlayIcon = true,
  showSupportIcon = true,
  showLogoutIcon = false,
  onBackButtonClick,
}: {
  title?: string;
  titleAs?: 'h1' | 'h2';
  amount?: boolean;
  showBackButton?: boolean;
  backUrl?: string;
  showLogo?: boolean;
  showPlayIcon?: boolean;
  showSupportIcon?: boolean;
  showLogoutIcon?: boolean;
  onBackButtonClick?: () => void;
}) => {
  const { userInCtx } = useContext(UserContext);
  const navigate = useNavigate();
  const [showVideoOffcanvas, setShowVideoOffcanvas] = useState(false);
  const signUpVideoUrl = 'https://assets.ludoroom.co/LP-Signup.mp4';

  const handleBack = () => {
    // If onBackButtonClick is provided, use it
    if (onBackButtonClick) {
      onBackButtonClick();
      return;
    }

    // Default back behavior
    if (backUrl) {
      navigate(backUrl);
    } else {
      navigate(-1);
    }
  };

  return (
    <>
      <div
        className="d-flex justify-content-between align-items-center py-2 pb-2"
        style={{
          padding: '0 20px',
          boxShadow: '0 .125rem .25rem rgba(0, 0, 0, 0.075)',
          height: '70px',
          position: 'relative',
          zIndex: 1,
        }}
      >
        {/* Left Section: Back Button or Logo */}
        <div className="d-flex align-items-center">
          {showBackButton ? (
            <div
              className="d-flex align-items-center"
              onClick={handleBack}
              style={{ cursor: 'pointer' }}
            >
              <ArrowLeftShort
                style={{
                  width: '32px',
                  height: '32px',
                  color: '#000',
                  marginLeft: '-10px',
                  marginRight: '.5rem',
                }}
              />
              {title && (
                <Title
                  style={{
                    margin: 0,
                    fontSize: '22px',
                    fontWeight: 'bold',
                    fontFamily: 'exo2',
                  }}
                >
                  {title}
                </Title>
              )}
            </div>
          ) : showLogo ? (
            <Link to={backUrl || '/login'}>
              <img
                src={logo_icon}
                alt="logo"
                style={{ width: '55px', height: '55px' }}
              />
            </Link>
          ) : title ? (
            <Title
              style={{
                margin: 0,
                fontSize: '18px',
                fontWeight: 'bold',
                fontFamily: 'exo2',
              }}
            >
              {title}
            </Title>
          ) : null}
        </div>

        {/* Right Section: Amount and/or Logout Button */}
        <div className="d-flex align-items-center gap-4">
          {amount && (
            <div
              onClick={() => navigate('/wallet')}
              style={{ cursor: 'pointer' }}
            >
              <div
                style={{
                  border: '1px solid rgb(255, 187, 0)',
                  borderRadius: '7px',
                  padding: '7px 10px',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <img
                  src={rupee_icon}
                  alt="rupee"
                  style={{ width: '22px', height: '22px', marginRight: '8px' }}
                />
                <span
                  style={{
                    fontFamily: 'Poppins',
                    fontWeight: '600',
                    fontSize: '16px',
                  }}
                >
                  {userInCtx?.wallet}
                </span>
              </div>
            </div>
          )}

          {!amount && showPlayIcon && (
            <div className="d-flex gap-5">
              <img
                onClick={() => setShowVideoOffcanvas(true)}
                src={play_icon}
                alt="play"
                style={{ width: '30px', height: '30px', cursor: 'pointer' }}
              />
              {showSupportIcon && (
                <Link to="/support">
                  <img
                    src={support_icon}
                    alt="support"
                    style={{ width: '30px', height: '30px' }}
                  />
                </Link>
              )}
            </div>
          )}

          {showLogoutIcon && <Logout />}
        </div>
      </div>
      <VideoOffcanvas
        show={showVideoOffcanvas}
        onHide={() => setShowVideoOffcanvas(false)}
        videoUrl={signUpVideoUrl}
      />
    </>
  );
};

export default HeaderSection;
