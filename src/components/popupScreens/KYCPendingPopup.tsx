import { useState, useContext } from 'react';
import { useNavigate } from '@/lib/navigation';
import { Offcanvas, Button } from 'react-bootstrap';
import { SiteStatusContext } from '../../hook/SiteStatus';
import UnderMaintenancePopup from './UnderMaintenancePopup';

export default function KYCPendingPopup({
  onComplete,
  onClose,
  message = 'Your account is not verified. Please complete KYC to enable deposits and withdrawals.',
}: {
  onComplete: () => void;
  onClose: () => void;
  message?: string;
}) {
  const navigate = useNavigate();
  const [show, setShow] = useState(true);
  const [showKycMaintenance, setShowKycMaintenance] = useState(false);
  const { siteStatus } = useContext(SiteStatusContext);

  const handleClose = () => {
    setShow(false);
  };

  const handleCompleteKYC = () => {
    if (siteStatus.kyc) {
      navigate('/kyc');
    } else {
      handleClose();
      setShowKycMaintenance(true);
    }
  };

  return (
    <>
      <Offcanvas
        show={show}
        onHide={handleClose}
        placement="bottom"
        style={{
          borderTopLeftRadius: '20px',
          borderTopRightRadius: '20px',
          height: 'auto',
        }}
      >
        <Offcanvas.Header
          closeButton
          className="pb-0"
          style={{
            borderBottom: 'none',
          }}
        >
          <Offcanvas.Title
            style={{
              fontFamily: 'Exo2',
              fontSize: '20px',
              fontWeight: '600',
              width: '100%',
              textAlign: 'start',
            }}
          >
            Your KYC is Pending !
          </Offcanvas.Title>
        </Offcanvas.Header>

        <Offcanvas.Body
          className="d-flex flex-column text-center pt-2"
          style={{ paddingTop: '0' }}
        >
          <p
            style={{
              fontFamily: 'Poppins',
              fontSize: '14px',
              opacity: '0.7',
              marginTop: '20px',
              marginBottom: '20px',
              textAlign: 'start',
            }}
          >
            {message}
          </p>

          <Button
            onClick={handleCompleteKYC}
            style={{
              backgroundColor: '#FFCA37',
              color: 'black',
              border: 'none',
              borderRadius: '10px',
              fontFamily: 'Poppins',
              fontWeight: '600',
              marginBottom: '15px',
              // padding: '10px'
            }}
          >
            Complete KYC
          </Button>

          <Button
            onClick={handleClose}
            style={{
              backgroundColor: '#999999',
              color: 'white',
              border: 'none',
              borderRadius: '10px',
              fontFamily: 'Poppins',
              fontWeight: '600',
            }}
          >
            Not Now
          </Button>
        </Offcanvas.Body>
      </Offcanvas>

      {showKycMaintenance && (
        <UnderMaintenancePopup
          message="KYC are currently stopped due to some technical issues. We're working to solve the issues. Try Again Later."
          onClose={() => setShowKycMaintenance(false)}
        />
      )}
    </>
  );
}
