import type { Customer } from '@/lib/models';
import { useEffect, useState } from 'react';
import { Card, Offcanvas } from 'react-bootstrap';
import { useNavigate } from '@/lib/navigation';
import { API_URL, assertSession, getHeader } from '../../utils';
import Avatar from './avatar';
import UsernameUpdatePopup from './UsernameUpdatePopup';
import HeaderSection from '../../components/HeaderSection';
import AVATARS from '../../assets/avatars';
import BottomBar from '../../components/bottomBar';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorPopup from '../../components/popupScreens/ErrorPopup';
import BonusCard from '../../components/BonusCard';

const languageIcon = '/media/profile/language_icon.png';
const legalIcon = '/media/profile/legal_icon.png';
const gameIcon = '/media/profile/game_icon.png';
const supportIcon = '/media/profile/support_icon.png';
const kycIcon = '/media/profile/kyc_icon.png';
const verifiedProfile = '/media/profile/kyc-verified.webp';
const avatarEditIcon = '/media/profile/avatar_edit.png';
const nameEditIcon = '/media/profile/name_edit.png';

import UnderMaintenancePopup from '../../components/popupScreens/UnderMaintenancePopup';

export default function Profile({ user: _user }: { user: Customer }) {
  const [user, setUser] = useState({
    ..._user,
  });
  const [loading, setLoading] = useState(false);
  const [showUsernamePopup, setShowUsernamePopup] = useState(false);
  const [usernameError, setUsernameError] = useState('');
  const [showKycDetails, setShowKycDetails] = useState(false);
  const [kycDetails, setKycDetails] = useState<Record<string, string>>({});
  const [selectedLanguage, setSelectedLanguage] = useState('english');
  const [initialLoadComplete, setInitialLoadComplete] = useState(false);
  const navigate = useNavigate();
  const [shouldShowKycPopup, setShouldShowKycPopup] = useState(false);
  const [isUsernameUpdating, setIsUsernameUpdating] = useState(false);

  const [errorPopupMessage, setErrorPopupMessage] = useState('');
  const [showErrorPopup, setShowErrorPopup] = useState(false);

  const [isAvatarUpdating, setIsAvatarUpdating] = useState(false);
  const [showAvatarOffcanvas, setShowAvatarOffcanvas] = useState(false);
  const [avatarReady, setAvatarReady] = useState(false);
  const currentAvatar = user.avatar ?? 'avatar-f-1';

  const [showKycMaintenance, setShowKycMaintenance] = useState(false);

  async function fetchKycDetails() {
    try {
      const response = await fetch(`${API_URL}/user/kyc-view`, {
        method: 'GET',
        mode: 'cors',
        headers: getHeader(),
      });

      const responseBody = await response.json();
      assertSession(responseBody);
      if (responseBody.err) {
        throw new Error(responseBody.err);
      } else {
        console.log(responseBody);
        setKycDetails(responseBody);
      }
    } catch (e) {
      if (e instanceof Error) {
        setErrorPopupMessage(e.message);
        setShowErrorPopup(true);
      } else {
        setErrorPopupMessage('Something Went Wrong');
        setShowErrorPopup(true);
      }
    }
  }

  async function fetchUser(isAvatarUpdate = false) {
    try {
      if (!localStorage.getItem('id')) {
        setLoading(false);
        setInitialLoadComplete(true);
        return;
      }
      const response = await fetch(`${API_URL}/user/me`, {
        mode: 'cors',
        headers: getHeader(),
      });

      const responseBody = await response.json();
      assertSession(responseBody);
      setUser(responseBody);
      if (!isAvatarUpdate && !responseBody.isVerified) {
        const isNavigatedFlag = sessionStorage.getItem('profileNavigated');
        if (!isNavigatedFlag) {
          setShouldShowKycPopup(true);
          sessionStorage.setItem('profileNavigated', 'true');
        }
      }
    } catch (e) {
      if (e instanceof Error) {
        setErrorPopupMessage(e.message);
        setShowErrorPopup(true);
      } else {
        setErrorPopupMessage('Something Went Wrong');
        setShowErrorPopup(true);
      }
    } finally {
      setLoading(false);
      setInitialLoadComplete(true);
    }
  }

  async function updateUsername(newUsername: string) {
    try {
      if (newUsername.trim() === user.username) {
        setShowUsernamePopup(false);
        return;
      }
      setIsUsernameUpdating(true);
      const response = await fetch(`${API_URL}/user/profile`, {
        method: 'PATCH',
        mode: 'cors',
        headers: getHeader(),
        body: JSON.stringify({ username: newUsername.trim() }),
      });
      const responseBody = await response.json();
      assertSession(responseBody);

      if (responseBody.err) {
        setUsernameError(responseBody.err);
      } else {
        await fetchUser();
        setShowUsernamePopup(false);
      }
    } catch (e) {
      setUsernameError(e instanceof Error ? e.message : 'Something Went Wrong');
    } finally {
      setIsUsernameUpdating(false);
    }
  }

  useEffect(() => {
    const isNavigatedFlag = sessionStorage.getItem('profileNavigated');

    if (initialLoadComplete && !user.isVerified && !isAvatarUpdating) {
      if (!isNavigatedFlag) {
        setShouldShowKycPopup(true);
        sessionStorage.setItem('profileNavigated', 'true');
      }
    }

    return () => {};
  }, [initialLoadComplete, user.isVerified, isAvatarUpdating]);

  useEffect(() => {
    const handleBeforeUnload = () => {
      sessionStorage.removeItem('profileNavigated');
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);

  useEffect(() => {
    if (user && user.avatar) {
      const img = new Image();
      img.src = AVATARS[user.avatar];

      img.onload = () => {
        setAvatarReady(true);
      };

      img.onerror = () => {
        setAvatarReady(true);
      };
    }
  }, [user]);

  useEffect(() => {
    let mounted = true;
    window.scrollTo(0, 0);

    const fetchUserData = async () => {
      if (!mounted) return;
      setLoading(true);
      try {
        if (!localStorage.getItem('id')) {
          setInitialLoadComplete(true);
          return;
        }
        const response = await fetch(`${API_URL}/user/me`, {
          mode: 'cors',
          headers: getHeader(),
        });
        const responseBody = await response.json();
        assertSession(responseBody);
        setUser(responseBody);
      } catch (e) {
        if (e instanceof Error) {
          setErrorPopupMessage(e.message);
          setShowErrorPopup(true);
        } else {
          setErrorPopupMessage('Something Went Wrong');
          setShowErrorPopup(true);
        }
      } finally {
        if (mounted) {
          setLoading(false);
          setInitialLoadComplete(true);
        }
      }
    };

    fetchUserData();

    return () => {
      mounted = false;
    };
  }, []);

  const handleShowKycDetails = () => {
    fetchKycDetails();
    setShowKycDetails(true);
  };

  const handleAvatarUpdate = async (newAvatar: string) => {
    setIsAvatarUpdating(true);
    setUser({ ...user, avatar: newAvatar });
    await fetchUser(true);
    setIsAvatarUpdating(false);
  };

  if (loading && !isUsernameUpdating) {
    return <LoadingSpinner />;
  }

  return (
    <>
      <HeaderSection amount={true} showLogo={true} showLogoutIcon={true} />

      <div className="p-3">
        <BonusCard text="Refer and Earn 5% Commission Lifetime!!" />
      </div>
      <div
        className="profile-container"
        style={{ padding: '16px', minHeight: '100vh' }}
      >
        <Card className="border-0 shadow mb-4">
          <Card.Body className="">
            <div className="text-center mb-4">
              <div
                className="position-relative mx-auto"
                style={{ width: '80px', height: '80px' }}
              >
                {avatarReady ? (
                  <div
                    style={{
                      width: '80px',
                      height: '80px',
                      background: `url(${AVATARS[currentAvatar]})`,
                      backgroundSize: 'cover',
                      borderRadius: '50%',
                      border: '2px solid #eee',
                      position: 'relative',
                    }}
                  >
                    <div
                      className="position-absolute d-flex align-items-center justify-content-center"
                      style={{
                        width: '24px',
                        height: '24px',
                        borderRadius: '50%',
                        bottom: '0',
                        right: '0',
                        cursor: 'pointer',
                      }}
                      onClick={() => setShowAvatarOffcanvas(true)}
                    >
                      <img
                        src={avatarEditIcon}
                        alt="edit"
                        style={{ width: '22px', height: '22px' }}
                      />
                    </div>
                  </div>
                ) : (
                  <div
                    style={{
                      width: '80px',
                      height: '80px',
                      borderRadius: '50%',
                      border: '2px solid #eee',
                      backgroundColor: '#f5f5f5',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  ></div>
                )}
              </div>

              <h2
                className="mt-4 mb-1"
                style={{
                  fontFamily: 'Poppins',
                  fontSize: '22px',
                  fontWeight: '700',
                }}
              >
                {user.username}
                <button
                  className="btn btn-link p-0 ms-2"
                  style={{ verticalAlign: 'middle' }}
                  onClick={() => setShowUsernamePopup(true)}
                  disabled={loading}
                >
                  <img
                    src={nameEditIcon}
                    alt="edit"
                    style={{
                      marginTop: '-20px',
                      width: '14px',
                      height: '14px',
                    }}
                  />
                </button>
              </h2>

              <div
                style={{
                  fontFamily: 'Poppins',
                  color: '#777',
                  marginBottom: '24px',
                }}
              >
                +91 {user.phone}
              </div>

              <div
                className="d-flex justify-content-between gap-2 mt-4"
                style={{
                  backgroundColor: '#F8F8F8',
                  borderRadius: '10px',
                  border: '2px solid #EEE',
                }}
              >
                <div className="flex-grow-1 rounded-4 p-3 text-center">
                  <div
                    style={{
                      color: '#888',
                      fontSize: '14px',
                      marginBottom: '4px',
                      fontFamily: 'Poppins',
                    }}
                  >
                    GAMES
                  </div>
                  <div
                    style={{
                      fontSize: '18px',
                      fontWeight: '700',
                      fontFamily: 'Poppins',
                      color: '#222',
                    }}
                  >
                    {user?.playerInfo?.totalGamePlayCount || 0}
                  </div>
                </div>
                <div className="flex-grow-1 rounded-4 p-3 text-center">
                  <div
                    style={{
                      color: '#888',
                      fontSize: '14px',
                      marginBottom: '4px',
                      fontFamily: 'Poppins',
                    }}
                  >
                    WON
                  </div>
                  <div
                    style={{
                      fontSize: '18px',
                      fontWeight: '700',
                      fontFamily: 'Poppins',
                      color: '#222',
                    }}
                  >
                    ₹{(user?.playerInfo?.totalWin || 0).toFixed(2)}
                  </div>
                </div>
              </div>
            </div>
          </Card.Body>
        </Card>

        <div style={{ marginTop: '20px', marginBottom: '100px' }}>
          <div className="setting-options d-flex flex-column gap-3">
            <div className="shadow rounded-3 d-flex justify-content-between align-items-center p-3 border-bottom language-selector">
              <div className="language-left">
                <span className="me-3">
                  <img
                    src={languageIcon}
                    alt="Language"
                    style={{ width: '20px', height: '20px' }}
                  />
                </span>
                <span>Language</span>
              </div>

              <div className="language-options">
                <label
                  className={`language-option ${
                    selectedLanguage === 'hindi' ? 'selected' : ''
                  }`}
                >
                  <input
                    type="radio"
                    name="language"
                    value="hindi"
                    checked={selectedLanguage === 'hindi'}
                    onChange={() => setSelectedLanguage('hindi')}
                  />
                  <span className="radio-container">
                    <span className="radio-circle"></span>
                  </span>
                  <span className="language-text">हिन्दी</span>
                </label>

                <label
                  className={`language-option ${
                    selectedLanguage === 'english' ? 'selected' : ''
                  }`}
                >
                  <input
                    type="radio"
                    name="language"
                    value="english"
                    checked={selectedLanguage === 'english'}
                    onChange={() => setSelectedLanguage('english')}
                  />
                  <span className="radio-container">
                    <span className="radio-circle"></span>
                  </span>
                  <span className="language-text">English</span>
                </label>
              </div>
            </div>
            <div
              className="shadow rounded-3 setting-item d-flex justify-content-between align-items-center p-3"
              onClick={() => navigate('/support')}
            >
              <div className="d-flex align-items-center">
                <span className="me-3">
                  <img
                    src={supportIcon}
                    alt="Support"
                    style={{ width: '20px', height: '20px' }}
                  />
                </span>
                <span>Support 24x7</span>
              </div>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 16 16"
                width="1em"
                height="1em"
                fill="currentColor"
                className="bi bi-chevron-right m-0 p-0 d-flex align-items-center justify-content-center"
              >
                <path
                  fillRule="evenodd"
                  d="M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708"
                ></path>
              </svg>
            </div>

            <div
              className="shadow rounded-3 setting-item d-flex justify-content-between align-items-center p-3 border-bottom"
              //onClick={() => navigate('/terms')}
            >
              <div className="d-flex align-items-center">
                <span className="me-3">
                  <img
                    src={legalIcon}
                    alt="Legal"
                    style={{ width: '24px', height: '24px' }}
                  />
                </span>
                <span>Legal Policies</span>
              </div>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 16 16"
                width="1em"
                height="1em"
                fill="currentColor"
                className="bi bi-chevron-right m-0 p-0 d-flex align-items-center justify-content-center"
              >
                <path
                  fillRule="evenodd"
                  d="M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708"
                ></path>
              </svg>
            </div>

            <div
              className="shadow rounded-3 setting-item d-flex justify-content-between align-items-center p-3 border-bottom"
              //onClick={() => navigate('/')}
            >
              <div className="d-flex align-items-center">
                <span className="me-3">
                  <img
                    src={gameIcon}
                    alt="Game"
                    style={{ width: '20px', height: '20px' }}
                  />
                </span>
                <span>Responsible Gaming</span>
              </div>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 16 16"
                width="1em"
                height="1em"
                fill="currentColor"
                className="bi bi-chevron-right m-0 p-0 d-flex align-items-center justify-content-center"
              >
                <path
                  fillRule="evenodd"
                  d="M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708"
                ></path>
              </svg>
            </div>
          </div>
        </div>

        {showUsernamePopup && (
          <UsernameUpdatePopup
            currentUsername={user.username}
            onClose={() => {
              setShowUsernamePopup(false);
              setUsernameError('');
            }}
            onUpdate={updateUsername}
            error={usernameError}
            loading={loading}
          />
        )}

        <Avatar
          setLoading={setLoading}
          loading={loading}
          show={showAvatarOffcanvas}
          onClose={() => setShowAvatarOffcanvas(false)}
          currentAvatar={currentAvatar}
          onUpdate={(newAvatar: string) => {
            setLoading(true);
            setIsAvatarUpdating(true);
            handleAvatarUpdate(newAvatar);
            setShowAvatarOffcanvas(false);
          }}
        />

        <Offcanvas
          show={showKycDetails}
          onHide={() => {
            setShowKycDetails(false);
          }}
          placement="bottom"
          style={{
            height: 'auto',
            borderTopLeftRadius: '20px',
            borderTopRightRadius: '20px',
          }}
        >
          <Offcanvas.Header closeButton>
            <Offcanvas.Title>
              <img
                src={kycIcon}
                alt="KYC"
                style={{ width: '30px', height: '30px', marginLeft: '0px' }}
              />
              <b
                style={{
                  marginLeft: '10px',
                  fontFamily: 'exo2',
                  fontSize: '20px',
                }}
              >
                KYC Details
              </b>
            </Offcanvas.Title>
          </Offcanvas.Header>
          <Offcanvas.Body>
            <p
              className="text-start"
              style={{ fontFamily: 'exo2', fontSize: '15px', opacity: '0.5' }}
            >
              Your KYC data is end-to-end encrypted and <br />
              available to you only.
            </p>
            <img
              className="d-flex position-absolute"
              src={verifiedProfile}
              alt="Verified"
              style={{
                width: '100px',
                height: '100px',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -20%)',
              }}
            />
            {Object.keys(kycDetails).map((key, idx) => (
              <div key={idx}>
                <div className="d-flex flex-row align-items-center justify-content-between">
                  <span
                    className="text-capitalize"
                    style={{
                      fontFamily: 'exo2',
                      fontSize: '14px',
                      fontWeight: '600',
                      color: '#000',
                    }}
                  >
                    {key}
                  </span>
                  <span
                    style={{
                      fontFamily: 'exo2',
                      fontSize: '14px',
                      fontWeight: '600',
                      color: '#000',
                    }}
                  >
                    {kycDetails[key]}
                  </span>
                </div>
                <hr style={{ borderTop: 'none', margin: '8px' }} />
              </div>
            ))}
          </Offcanvas.Body>
        </Offcanvas>

        <BottomBar activeTab="profile" />
      </div>

      <ErrorPopup
        errorMessage={errorPopupMessage}
        show={showErrorPopup}
        onClose={() => setShowErrorPopup(false)}
      />

      {showKycMaintenance && (
        <UnderMaintenancePopup
          message="KYC are currently stopped due to some technical issues. We're working to solve the issues. Try Again Later."
          onClose={() => setShowKycMaintenance(false)}
        />
      )}
    </>
  );
}
