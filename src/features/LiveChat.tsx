import type { Customer } from '@/lib/models';
import { useEffect, useState } from 'react';
import { useNavigate } from '@/lib/navigation';
import { API_URL, assertSession } from '../utils';
import HeaderSection from '../components/HeaderSection';
import UnderMaintenancePopup from '../components/popupScreens/UnderMaintenancePopup';
import ErrorPopup from '../components/popupScreens/ErrorPopup';
const support_title_icon = '/media/support/support_title.png';
const support_main_icon = '/media/support/support_main.png';
const support_msg_icon = '/media/support/support_msg.png';
const support_social_icon = '/media/support/support_social.png';
const instagram_icon = '/media/support/instagram.png';
const whatsapp_icon = '/media/support/whatsapp.png';
const telegram_icon = '/media/support/telegram.png';

export default function LiveChat({ user }: { user: Customer }) {
  const [liveChatStatus, setLiveChatStatus] = useState(true);
  const [showMaintenancePopup, setShowMaintenancePopup] = useState(false);
  const [errorPopupMessage, setErrorPopupMessage] = useState('');
  const [showErrorPopup, setShowErrorPopup] = useState(false);
  const isLoggedIn = !!user?.username;
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const response = await fetch(`${API_URL}/site/status`, {
          mode: 'cors',
        });
        const responseBody = await response.json();
        assertSession(responseBody);
        setLiveChatStatus(responseBody?.support);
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
      window.Tawk_API?.minimize?.();
    };
  }, []);

  const handleMessageNowClick = () => {
    if (liveChatStatus && window.Tawk_API?.toggle) {
      window.Tawk_API.toggle();
    } else {
      setShowMaintenancePopup(true);
    }
  };

  return (
    <>
      <HeaderSection
        title="Support 24x7"
        titleAs="h1"
        amount={isLoggedIn}
        showBackButton={true}
        backUrl={isLoggedIn ? '/profile' : '/login'}
        showLogo={false}
        showPlayIcon={false}
        showSupportIcon={false}
      />
      <div
        className="container-fluid p-0"
        style={{
          height: '100vh',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Support Illustration */}
        {isLoggedIn && (
          <div className="shadow m-3" style={{ borderRadius: '10px' }}>
            <div style={{ margin: '10px' }}>
              <div className="d-flex start text-center py-2">
                <img
                  className="me-3"
                  src={support_title_icon}
                  alt="support"
                  style={{ width: '30px', height: '30px' }}
                />
                <h5
                  className="mb-3"
                  style={{
                    fontFamily: 'Poppins',
                    fontSize: '16px',
                    opacity: '0.7',
                  }}
                >
                  Instant Support – No Six Needed!
                </h5>
              </div>

              <div>
                <img
                  src={support_main_icon}
                  alt="support"
                  style={{ width: '150px', height: '140px' }}
                />
              </div>

              {/* Message Now Button */}
              {user?.username && (
                <div className="px-1 mt-5 mb-4">
                  <button
                    className="btn w-100 text-dark fw-bold"
                    style={{
                      backgroundColor: '#FFCA37',
                      borderRadius: '10px',
                    }}
                    onClick={handleMessageNowClick}
                  >
                    <img
                      className="me-2"
                      src={support_msg_icon}
                      alt=""
                      style={{ width: '24px', height: '24px' }}
                    />
                    Message Now
                  </button>
                </div>
              )}
              <div className="px-1 mb-3">
                <button
                  className="btn w-100 fw-semibold"
                  style={{
                    border: '1px solid #FFCA37',
                    color: '#333',
                    borderRadius: '10px',
                  }}
                  onClick={() => navigate('/missing-deposit')}
                >
                  Payment not credited? Raise a request
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Connect with Us Section */}
        <div className="shadow m-3" style={{ borderRadius: '10px' }}>
          <div style={{ margin: '10px' }}>
            <div style={{ paddingBottom: '10px' }}>
              <div className="d-flex start py-2">
                <img
                  className="me-3"
                  src={support_social_icon}
                  alt=""
                  style={{ marginLeft: '0px', width: '30px', height: '30px' }}
                />
                <h5
                  className="text-start"
                  style={{
                    fontFamily: 'Poppins',
                    fontWeight: 'bold',
                    fontSize: '18px',
                    opacity: '0.7',
                  }}
                >
                  Connect with Us!
                </h5>
              </div>
            </div>
            <div className="d-grid mb-4" style={{ gap: '15px' }}>
              <div
                style={{ border: '1px solid #FF69B4', borderRadius: '10px' }}
              >
                <a
                  // href="instagram://user?username=ludo__players"
                  href="https://www.instagram.com/ludo__room"
                  className="btn d-flex align-items-center justify-content-center"
                  style={{
                    background:
                      'linear-gradient(45deg, #f09433 0%,#e6683c 25%,#dc2743 50%,#cc2366 75%,#bc1888 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    borderRadius: '10px',
                    padding: '12px',
                  }}
                >
                  <img
                    className="me-2"
                    src={instagram_icon}
                    alt="instagram"
                    style={{ width: '24px', height: '24px' }}
                  />
                  Join 1 Million Followers
                </a>
              </div>

              <a
                href="https://whatsapp.com/channel/"
                className="btn d-flex align-items-center justify-content-center"
                style={{
                  color: '#198754',
                  border: '1px solid #198754',
                  borderRadius: '10px',
                  padding: '12px',
                }}
              >
                <img
                  className="me-2"
                  src={whatsapp_icon}
                  alt="whatsapp"
                  style={{ width: '24px', height: '24px' }}
                />
                Get All Latest Updates
              </a>

              <a
                href="https://t.me/LudoRoomOfficial"
                className="btn d-flex align-items-center justify-content-center"
                style={{
                  color: '#24A1DE',
                  border: '1px solid #24A1DE',
                  borderRadius: '10px',
                  padding: '12px',
                }}
              >
                <img
                  className="me-2"
                  src={telegram_icon}
                  alt="telegram"
                  style={{ width: '24px', height: '24px' }}
                />
                Join Telegram Community
              </a>
            </div>
          </div>
        </div>
      </div>
      {/* Maintenance Popup */}
      {showMaintenancePopup && (
        <UnderMaintenancePopup
          message="All our agents are either busy or unavailable to attend your message. Please try again later after sometime."
          onClose={() => setShowMaintenancePopup(false)}
          title="Live Chat Unavailable"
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
