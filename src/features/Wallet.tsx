import { useContext, useEffect, useState } from 'react';
import { Link } from '@/lib/navigation';
import { ChevronRight, Info } from 'react-bootstrap-icons';
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import { padNumbers } from '../utils';
import { UserContext } from '../hook/User';
import PaymentProviders from '../components/PaymentProviders';
import HeaderSection from '../components/HeaderSection';
import BottomBar from '../components/bottomBar';
import ErrorPopup from '../components/popupScreens/ErrorPopup';
import LoadingSpinner from '../components/LoadingSpinner';

const walletIcon = '/media/wallet/wallet.png';
const historyIcon = '/media/wallet/transaction_history.png';

const shimmerStyle = `
  @keyframes shimmer {
    0% {
      left: -50%;
    }
    100% {
      left: 150%;
    }
  }

  .add-button {
    position: relative;
    overflow: hidden;
  }

  .add-button::before {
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

export default function ModernWallet({
  fetchUser,
}: {
  fetchUser: () => Promise<void>;
}) {
  const { userInCtx: user } = useContext(UserContext);
  //const [user, setUser] = useState({});
  const [loading, setLoading] = useState(false);
  const [errorPopupMessage, setErrorPopupMessage] = useState('');
  const [showErrorPopup, setShowErrorPopup] = useState(false);

  //async function fetchUser() {
  //if (!localStorage.getItem('id')) {
  //return;
  //}
  //try {
  //const response = await fetch(`${API_URL}/user/me`, {
  //mode: 'cors',
  //headers: getHeader(),
  //});
  //const responseBody = await response.json();
  //assertSession(responseBody);
  //setUser(responseBody);
  //updateUser(responseBody);
  //} catch (e) {
  //if (e instanceof Error) {
  //setErrorPopupMessage(e.message);
  //setShowErrorPopup(true);
  //} else {
  //setErrorPopupMessage('Something Went Wrong');
  //setShowErrorPopup(true);
  //}
  //}
  //}

  useEffect(() => {
    let mounted = true;
    window.scrollTo(0, 0);
    if (mounted) {
      (async () => {
        await fetchUser();
        setLoading(false);
      })();
    }
    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <>
      <style>{shimmerStyle}</style>
      <HeaderSection amount={true} showLogo={true} />
      <div className="wallet-container shadow m-3">
        {/* Main Wallet Card */}
        <div className="wallet-card">
          <div className="wallet-balance-section">
            <div className="d-flex justify-content-between align-items-center">
              <div className="m-4">
                <div className="text-start balance-header">
                  <span>Total Balance</span>
                  <OverlayTrigger
                    placement="top"
                    trigger={['click', 'hover', 'focus']}
                    overlay={
                      <Tooltip id="tooltip-top">
                        Total Balance = Deposit + Winnings
                      </Tooltip>
                    }
                  >
                    <div style={{ display: 'inline-block', padding: '2px' }}>
                      <Info className="info-icon" />
                    </div>
                  </OverlayTrigger>
                </div>
                <div className="text-start balance-amount">
                  ₹{padNumbers(user?.depositWallet, user?.wallet2)}
                </div>
              </div>
              <div className="add-money-wallet-icon">
                <img
                  src={walletIcon}
                  alt="wallet"
                  style={{ width: '90px', height: '90px' }}
                />
              </div>
            </div>
          </div>

          <div className="wallet-divider"></div>

          {/* Deposit Section */}
          <div className="wallet-section m-4">
            <div className="section-header">
              <span>Deposit Amount</span>
              <OverlayTrigger
                placement="top"
                trigger={['click', 'hover', 'focus']}
                overlay={
                  <Tooltip id="tooltip-top">
                    Deposit Chips can be used to play games only
                  </Tooltip>
                }
              >
                <div style={{ display: 'inline-block', padding: '2px' }}>
                  <Info className="info-icon" />
                </div>
              </OverlayTrigger>
            </div>
            <div className="section-content">
              <div className="amount">
                ₹{padNumbers(user?.depositWallet) || '-'}
              </div>
              <Link to="/buy" className="add-button">
                + Add Cash
              </Link>
            </div>
          </div>

          <div className="wallet-divider"></div>

          {/* Winning Section */}
          <div className="wallet-section m-4" style={{ paddingBottom: '20px' }}>
            <div className="section-header">
              <span>Winning Amount</span>
              <OverlayTrigger
                placement="top"
                trigger={['click', 'hover', 'focus']}
                overlay={
                  <Tooltip id="tooltip-top">
                    Chips from wins/referral - usable for games and withdrawable
                    to Bank/UPI
                  </Tooltip>
                }
              >
                <div style={{ display: 'inline-block', padding: '2px' }}>
                  <Info className="info-icon" />
                </div>
              </OverlayTrigger>
            </div>
            <div className="section-content">
              <div className="amount">
                ₹{padNumbers(user?.wallet2) || '20000.50'}
              </div>
              <Link to="/sell" className="withdraw-button-main">
                Withdraw
              </Link>
            </div>
          </div>
        </div>
      </div>
      {/* Transaction History Card */}
      <div className="transaction-history-container shadow m-3">
        <Link
          to={{ pathname: '/history', search: '?filter=wallet' }}
          className="transaction-card"
        >
          <div className="transaction-content">
            <img
              src={historyIcon}
              alt="history"
              style={{ width: '25px', height: '25px' }}
            />
            <span>Transaction History</span>
          </div>
          <ChevronRight className="chevron-icon" />
        </Link>
      </div>
      <PaymentProviders />
      <BottomBar activeTab="wallet" />
      <ErrorPopup
        errorMessage={errorPopupMessage}
        show={showErrorPopup}
        onClose={() => setShowErrorPopup(false)}
      />
    </>
  );
}
