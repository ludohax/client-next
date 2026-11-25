import { SetStateAction, useState } from 'react';
import { useLocation, useNavigate } from '@/lib/navigation';
import HeaderSection from '../../components/HeaderSection';
import MissingDepositRequest from '../../components/MissingDepositRequest';
import ErrorPopup from '../../components/popupScreens/ErrorPopup';
const infoIcon = '/media/icons/informationIcon.svg';

export default function MissingDepositPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const initialPendingDeposit = location.state?.pendingDeposit?.orderId
    ? location.state.pendingDeposit
    : null;
  const [errorPopupMessage, setErrorPopupMessage] = useState('');
  const [showErrorPopup, setShowErrorPopup] = useState(false);

  return (
    <>
      <HeaderSection
        title="Missing Deposit"
        amount={false}
        showBackButton={true}
        backUrl="/buy"
        showLogo={false}
        showPlayIcon={false}
        showSupportIcon={true}
        onBackButtonClick={() => navigate('/buy')}
      />
      <div className="flex-grow-1 d-flex flex-column justify-content-start">
        <div className="px-3">
          <div className="d-flex align-items-start gap-2 text-start">
            <img
              src={infoIcon}
              alt="info"
              style={{ width: '20px', height: '20px', marginTop: '2px' }}
            />
            <div style={{ fontSize: '13px', color: '#4a4a4a' }}>
              If money was deducted but not added to your wallet, find your
              deposit below and upload proof.
            </div>
          </div>
          <MissingDepositRequest
            initialPendingDeposit={initialPendingDeposit}
            onError={(message: SetStateAction<string>) => {
              setErrorPopupMessage(message);
              setShowErrorPopup(true);
            }}
          />
        </div>
      </div>

      <ErrorPopup
        errorMessage={errorPopupMessage}
        show={showErrorPopup}
        onClose={() => setShowErrorPopup(false)}
      />
    </>
  );
}
