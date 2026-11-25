import React, { useState, useEffect } from 'react';
import { Offcanvas, Button } from 'react-bootstrap';

const success_icon = '/media/kyc/success.png';

const SuccessPopup = ({
  show,
  onClose,
  message,
  title,
}: {
  show: boolean;
  onClose: () => void;
  message: string;
  title?: string;
}) => {
  const [localShow, setLocalShow] = useState(show);

  useEffect(() => {
    setLocalShow(show);
  }, [show]);

  const handleClose = () => {
    setLocalShow(false);
    setTimeout(() => {
      onClose();
    }, 300);
  };

  return (
    <Offcanvas
      show={localShow}
      onHide={handleClose}
      placement="bottom"
      style={{
        borderTopLeftRadius: '20px',
        borderTopRightRadius: '20px',
        height: 'auto',
      }}
    >
      <Offcanvas.Header closeButton>
        <Offcanvas.Title
          className="w-100 text-start"
          style={{
            fontFamily: 'exo2',
            fontSize: '20px',
            fontWeight: '600',
            color: '#000',
          }}
        >
          <img
            src={success_icon}
            alt="success"
            style={{
              width: '24px',
              height: '24px',
              marginRight: '10px',
            }}
          />
          {title || 'Success'}
        </Offcanvas.Title>
      </Offcanvas.Header>
      <Offcanvas.Body className="d-flex flex-column">
        <div className="text-start mb-4">
          <div
            style={{
              fontFamily: 'Poppins',
              fontSize: '16px',
              color: '#333',
            }}
          >
            {message || 'Done.'}
          </div>
        </div>

        <Button
          onClick={handleClose}
          style={{
            backgroundColor: '#FFCA37',
            color: 'black',
            border: 'none',
            borderRadius: '10px',
            fontFamily: 'Poppins',
            fontWeight: '600',
            width: '100%',
            marginTop: 'auto',
          }}
        >
          Okay
        </Button>
      </Offcanvas.Body>
    </Offcanvas>
  );
};

export default React.memo(SuccessPopup);
