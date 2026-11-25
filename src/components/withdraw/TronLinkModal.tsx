import React, { useState, useEffect } from 'react';
import { Offcanvas, Button, Stack } from 'react-bootstrap';
import WAValidator from 'multicoin-address-validator';
//const profile_icon = '/media/withdraw/profile.png';
const tron_icon = '/media/withdraw/tron_icon.svg';
const bulb_icon = '/media/kyc/bulb.png';
const alert_icon = '/media/alert.png';

function validateTRC20USDTAddress(address: string) {
  return WAValidator.validate(address, 'TRX');
}

const TronLinkModal = ({
  //userData,
  loading,
  onClose,
  onSubmit,
  errorMessage,
  linkedTronAddress,
}: {
  loading: boolean;
  onClose: () => void;
  onSubmit: (account: { tronAddress: string }) => void;
  errorMessage: string;
  linkedTronAddress: string;
}) => {
  const [tronAddress, setTronAddress] = useState(linkedTronAddress);
  const [show, setShow] = useState(true);
  const [displayMessage, setDisplayMessage] = useState(
    'Please Ensure the Details are Correct!',
  );
  const [isError, setIsError] = useState(false);
  const [isTronAddressError, setIsTronAddressError] = useState(false);
  //const [isIfscError, setIsIfscError] = useState(false);
  //const [isAccountNumberError, setIsAccountNumberError] = useState(false);

  useEffect(() => {
    if (errorMessage) {
      setDisplayMessage(errorMessage);
      setIsError(true);
    } else {
      setDisplayMessage('Please Ensure the Details are Correct');
      setIsError(false);
    }
  }, [errorMessage]);

  const handleSubmit = () => {
    //if (!/^\d{9,18}$/.test(accountNumber)) {
    //setDisplayMessage('Invalid account number');
    //setIsError(true);
    //return;
    //}

    //if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc.toUpperCase())) {
    //setDisplayMessage('Invalid IFSC code format');
    //setIsError(true);
    //return;
    //}

    onSubmit({ tronAddress });
  };

  const handleClose = () => {
    setIsError(false);
    setDisplayMessage('Account Details must match with KYC Name.');
    setShow(false);

    setTimeout(() => {
      onClose();
    }, 300);
  };

  const handleTronAddressChange = (e: { target: { value: string } }) => {
    const value = e.target.value.replace(/\s/g, '');
    setTronAddress(value);

    if (value === '') {
      setIsTronAddressError(false);
    } else if (!validateTRC20USDTAddress(value)) {
      setIsTronAddressError(true);
    } else {
      setIsTronAddressError(false);
    }
  };

  const isSameAsLinkedAccount = false;
  //linkedBankAccount &&
  //accountNumber.toString() === linkedBankAccount.accountNumber.toString() &&
  //ifsc.trim().toUpperCase() === linkedBankAccount.ifsc.trim().toUpperCase() &&
  //accountType === linkedBankAccount.accountType;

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
        <Offcanvas.Header closeButton>
          <Offcanvas.Title
            className="text-center"
            style={{
              fontFamily: 'exo2',
              fontSize: '20px',
              fontWeight: '600',
            }}
          >
            Link USDT Address
          </Offcanvas.Title>
        </Offcanvas.Header>

        <Offcanvas.Body
          className="d-flex flex-column"
          style={{ paddingTop: '0' }}
        >
          <div
            className="form-group input-container mb-3"
            style={{
              borderRadius: '10px',
              border: `2px solid ${isTronAddressError ? 'red' : '#929292'}`,
              display: 'flex',
              alignItems: 'center',
              padding: '10px',
            }}
          >
            <img
              src={tron_icon}
              alt="bank"
              style={{
                marginRight: '10px',
                width: '32px',
                height: '28px',
              }}
            />
            <input
              type="text"
              className="form-control"
              placeholder="Your USDT TRC20 Address (Tron)"
              value={tronAddress}
              autoFocus
              onChange={handleTronAddressChange}
              //maxLength={18}
              disabled={loading}
              style={{
                border: 'none',
                fontFamily: 'Poppins',
                boxShadow: 'none',
                marginLeft: '0px',
              }}
            />
          </div>

          <div
            className="note d-flex align-items-center mb-3"
            style={{
              fontFamily: 'exo2',
              fontSize: '12px',
              color: isError ? 'red' : '#666',
            }}
          >
            <img
              src={isError ? alert_icon : bulb_icon}
              alt="info"
              style={{
                width: '22px',
                height: '22px',
                marginRight: '10px',
              }}
            />
            <span>{displayMessage}</span>
          </div>

          <Stack gap={2} className="mt-auto">
            <Button
              onClick={handleSubmit}
              disabled={
                loading ||
                !tronAddress ||
                isSameAsLinkedAccount ||
                isTronAddressError
              }
              style={{
                backgroundColor: '#FFCA37',
                color: 'black',
                border: 'none',
                borderRadius: '10px',
                fontFamily: 'Poppins',
                fontWeight: '600',
              }}
            >
              {loading ? 'Linking...' : 'Link Address'}
            </Button>
          </Stack>
        </Offcanvas.Body>
      </Offcanvas>
    </>
  );
};

export default React.memo(TronLinkModal);
