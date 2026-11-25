import { Button } from 'react-bootstrap';
import HeaderSection from './HeaderSection';
import { useNavigate } from '@/lib/navigation';
const CompleteKYC = '/media/referral/completeKYC.svg';
const Alert = '/media/referral/alert.svg';

export default function NoKYC() {
  const navigate = useNavigate();

  const handleButtonClick = () => {
    navigate('/kyc');
  };

  return (
    <>
      <HeaderSection
        title={'TDS'}
        backUrl="/profile"
        showBackButton={true}
        amount={true}
      />

      <div className="nokyc-content shadow">
        <div style={{ marginTop: '20px', marginBottom: '10px', width: '100%' }}>
          <img src={CompleteKYC} alt="KYC" className="kyc-image" />
          <div className="nokyc-message">
            <img
              src={Alert}
              alt="Alert"
              className="alert-image"
              style={{ width: '24px', height: '24px' }}
            />
            Complete KYC to View TDS Returns Data
          </div>
          <div style={{ margin: '10px' }}>
            <Button
              onClick={handleButtonClick}
              variant="none"
              className="btn d-grid mt-4 py-2 kyc-button"
            >
              Complete KYC
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
