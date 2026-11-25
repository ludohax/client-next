import type { BankAccount } from '@/lib/models';
import React, { useState, useEffect } from 'react';
import { Offcanvas, Button, Stack } from 'react-bootstrap';
//const profile_icon = '/media/withdraw/profile.png';
const bank_icon = '/media/withdraw/bank_icon.png';
const bulb_icon = '/media/kyc/bulb.png';
const alert_icon = '/media/alert.png';

const BankLinkModal = ({
  //userData,
  loading,
  onClose,
  onSubmit,
  errorMessage,
  linkedBankAccount,
}: {
  loading: boolean;
  onClose: () => void;
  onSubmit: (account: BankAccount) => void;
  errorMessage: string;
  linkedBankAccount: BankAccount | null;
}) => {
  const [accountNumber, setAccountNumber] = useState(
    linkedBankAccount?.accountNumber,
  );
  const [ifsc, setIfsc] = useState(linkedBankAccount?.ifsc);
  const [accountType, setAccountType] = useState(
    linkedBankAccount?.accountType ?? '',
  );
  const [show, setShow] = useState(true);
  const [displayMessage, setDisplayMessage] = useState(
    'Please Ensure the Details are Correct!',
  );
  const [isError, setIsError] = useState(false);
  const [isIfscError, setIsIfscError] = useState(false);
  const [isAccountNumberError, setIsAccountNumberError] = useState(false);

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
    if (!accountNumber || !ifsc) {
      setDisplayMessage('Please fill all required fields');
      setIsError(true);
      return;
    }

    if (!/^\d{9,18}$/.test(accountNumber)) {
      setDisplayMessage('Invalid account number');
      setIsError(true);
      return;
    }

    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc.toUpperCase())) {
      setDisplayMessage('Invalid IFSC code format');
      setIsError(true);
      return;
    }

    onSubmit({ accountNumber, ifsc, accountType });
  };

  const handleClose = () => {
    setIsError(false);
    setDisplayMessage('Account Details must match with KYC Name.');
    setShow(false);

    setTimeout(() => {
      onClose();
    }, 300);
  };

  const handleAccountTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setAccountType(value);
  };
  const handleAccountNumberChange = (e: { target: { value: string } }) => {
    const value = e.target.value.replace(/\s/g, '');
    if (Number.isNaN(Number(value))) return;
    setAccountNumber(value);

    if (value === '') {
      setIsAccountNumberError(false);
    } else if (!/^\d{9,18}$/.test(value)) {
      setIsAccountNumberError(true);
    } else {
      setIsAccountNumberError(false);
    }
  };

  const handleIfscChange = (e: { target: { value: string } }) => {
    const value = e.target.value.replace(/\s/g, '');
    setIfsc(value);

    if (value === '') {
      setIsIfscError(false);
    } else if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(value.toUpperCase())) {
      setIsIfscError(true);
    } else {
      setIsIfscError(false);
    }
  };

  const isSameAsLinkedAccount =
    !!linkedBankAccount?.accountNumber &&
    !!linkedBankAccount.ifsc &&
    accountNumber?.toString() === linkedBankAccount.accountNumber.toString() &&
    ifsc?.trim().toUpperCase() ===
      linkedBankAccount.ifsc.trim().toUpperCase() &&
    accountType === linkedBankAccount.accountType;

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
            Link Bank Account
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
              border: `2px solid ${isAccountNumberError ? 'red' : '#929292'}`,
              display: 'flex',
              alignItems: 'center',
              padding: '10px',
            }}
          >
            <img
              src={bank_icon}
              alt="bank"
              style={{
                marginRight: '10px',
                width: '32px',
                height: '28px',
              }}
            />
            <input
              type="tel"
              className="form-control"
              placeholder="Your Bank Account Number"
              value={accountNumber}
              autoFocus
              onChange={handleAccountNumberChange}
              maxLength={18}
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
            className="form-group input-container mb-3"
            style={{
              borderRadius: '10px',
              border: `2px solid ${isIfscError ? 'red' : '#929292'}`,
              display: 'flex',
              alignItems: 'center',
              padding: '10px',
            }}
          >
            <img
              src={bank_icon}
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
              placeholder="IFSC Code"
              value={ifsc}
              onChange={handleIfscChange}
              maxLength={11}
              disabled={loading}
              style={{
                border: 'none',
                fontFamily: 'Poppins',
                boxShadow: 'none',
                marginLeft: '0px',
                textTransform: 'uppercase',
              }}
            />
          </div>
          <div
            className="form-group input-container mb-3"
            style={{
              borderRadius: '10px',
              border: `2px solid #929292`,
              display: 'flex',
              alignItems: 'center',
              padding: '10px',
            }}
          >
            <img
              src={bank_icon}
              alt="account-type"
              style={{
                marginRight: '10px',
                width: '32px',
                height: '28px',
              }}
            />
            <select
              className="form-control"
              value={accountType}
              onChange={handleAccountTypeChange}
              disabled={loading}
              style={{
                border: 'none',
                fontFamily: 'Poppins',
                boxShadow: 'none',
                marginLeft: '0px',
                background: 'transparent',
                outline: 'none',
              }}
            >
              <option value="" disabled>
                Select Account Type
              </option>
              <option value="savings">Savings</option>
              <option value="current">Current</option>
            </select>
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
                !accountNumber ||
                !accountType ||
                !ifsc ||
                !/^\d{9,18}$/.test(accountNumber) ||
                !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc.toUpperCase()) ||
                isSameAsLinkedAccount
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
              {loading ? 'Linking...' : 'Link Account'}
            </Button>
          </Stack>
        </Offcanvas.Body>
      </Offcanvas>
    </>
  );
};

export default React.memo(BankLinkModal);
