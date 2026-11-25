import React, { useState, useContext } from 'react';
import { Offcanvas, Button, Stack, Spinner } from 'react-bootstrap';
import { useNavigate } from '@/lib/navigation';
import { UserContext } from '../../hook/User';
import { SiteStatusContext } from '../../hook/SiteStatus';
import { API_URL, assertSession, getHeader } from '../../utils';
import ErrorPopup from '../popupScreens/ErrorPopup';
const convert_to_deposit_icon = '/media/withdraw/convert_to_deposit_icon.png';
const cardBGIcon = '/media/card-bg.webp';
const bonusIcon = '/media/bonus.svg';

const ConvertToDepositsPopup = ({
  show,
  onClose,
  onConfirm,
}: {
  show: boolean;
  onClose: () => void;
  onConfirm: (amount: number) => void;
}) => {
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [showErrorPopup, setShowErrorPopup] = useState(false);
  const [amount, setAmount] = useState('');
  const MAX_AMOUNT = 10000;
  const MIN_AMOUNT = 10;
  const CASHBACK_RATE = 0.02;
  const { userInCtx } = useContext(UserContext);
  const winningBalance = Number(userInCtx?.winningBalance) || 0;
  const effectiveMaxAmount =
    winningBalance < MAX_AMOUNT ? winningBalance : MAX_AMOUNT;

  const navigate = useNavigate();

  const hasValidationError =
    amount &&
    (Number(amount) === 0 ||
      Number(amount) < MIN_AMOUNT ||
      Number(amount) > effectiveMaxAmount);

  const handleClose = () => {
    setAmount('');
    onClose();
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputAmount = e.target.value;

    if (inputAmount === '') {
      setAmount('');
      return;
    }

    const numericAmount = Number(inputAmount.slice(0, 6));
    if (!isNaN(numericAmount)) {
      setAmount(String(numericAmount));
    }
  };

  const handleMaxClick = () => {
    setAmount(String(effectiveMaxAmount));
  };

  const handleConfirm = async () => {
    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/user/convert-chips`, {
        method: 'POST',
        mode: 'cors',
        headers: getHeader(),
        body: JSON.stringify({ amount: Number(amount) }),
      });

      const result = await response.json();
      assertSession(result);

      if (result.success === true) {
        navigate('/history');
        onConfirm(Number(amount));
        onClose();
      } else {
        onClose();
        setErrorMessage(
          result.err ||
            result.message ||
            'Failed to convert chips. Please try again.',
        );
        setShowErrorPopup(true);
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Something went wrong',
      );
      setShowErrorPopup(true);
    } finally {
      onClose();
      setAmount('');
      setLoading(false);
    }
  };

  const cashbackReward = Number(amount) * CASHBACK_RATE;
  const totalReceived = amount + cashbackReward;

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
            className="d-flex align-items-center"
            style={{
              fontFamily: 'exo2',
              fontSize: '20px',
              fontWeight: '600',
            }}
          >
            <img
              src={convert_to_deposit_icon}
              alt=""
              style={{
                width: '25px',
                height: '25px',
                marginRight: '10px',
              }}
            />
            Convert to Deposits
          </Offcanvas.Title>
        </Offcanvas.Header>

        <Offcanvas.Body
          className="d-flex flex-column"
          style={{ paddingTop: '0' }}
        >
          <p
            style={{
              fontFamily: 'exo2',
              fontSize: '14px',
              opacity: '0.5',
              marginBottom: '15px',
              textAlign: 'start',
            }}
          >
            You are about to convert your winnings to your deposits. Please
            enter amount & review the details below:
          </p>

          <div
            className="mb-1"
            style={{
              border: hasValidationError
                ? '2px solid red'
                : '2px solid #929292',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              padding: '10px',
            }}
          >
            <label
              htmlFor="amount"
              className="me-2"
              style={{ fontSize: '25px' }}
            >
              ₹
            </label>
            <input
              id="amount"
              type="number"
              value={amount}
              onChange={handleAmountChange}
              placeholder="Enter Amount"
              min={MIN_AMOUNT}
              max={effectiveMaxAmount}
              className="form-control"
              style={{
                border: 'none',
                outline: 'none',
                padding: 0,
                flex: 1,
                boxShadow: 'none',
              }}
            />
            <Button
              variant="outline-secondary"
              size="sm"
              onClick={handleMaxClick}
              className="ms-2"
            >
              Max
            </Button>
          </div>

          {winningBalance < 10 ? (
            <div
              className="d-flex mb-3 text-muted"
              style={{
                marginTop: '5px',
                fontFamily: 'exo2',
                fontSize: '14px',
              }}
            >
              <span style={{ color: 'red' }}>
                Minimum ₹10 winnings required to convert.
              </span>
            </div>
          ) : (
            <div
              className="d-flex justify-content-between mb-3 text-muted"
              style={{
                marginTop: '5px',
                fontFamily: 'exo2',
                fontSize: '14px',
              }}
            >
              <span>Min. {MIN_AMOUNT}</span>
              <span>Max. {effectiveMaxAmount}</span>
            </div>
          )}

          <div
            className="d-flex justify-content-between mb-2"
            style={{
              fontFamily: 'exo2',
              fontSize: '14px',
            }}
          >
            <span>You Pay</span>
            <span>₹{amount || 0}</span>
          </div>

          <div
            className="d-flex justify-content-between mb-2"
            style={{
              fontFamily: 'exo2',
              fontSize: '14px',
              color: '#337A00',
            }}
          >
            <span>Cashback Reward</span>
            <span>₹{cashbackReward.toFixed(2)}</span>
          </div>

          <hr className="my-2" />

          <div
            className="d-flex justify-content-between mb-3"
            style={{
              fontFamily: 'exo2',
              fontSize: '14px',
            }}
          >
            <span>You'll Receive</span>
            <span>₹{Number(totalReceived).toFixed(2)}</span>
          </div>

          <p
            className="mb-3"
            style={{
              fontFamily: 'exo2',
              fontSize: '12px',
              opacity: '0.5',
              textAlign: 'start',
            }}
          >
            By clicking Confirm, you authorize to convert your winnings to
            deposit balance. Please note that once processed, this transaction
            cannot be reversed.
          </p>

          <span
            className="mb-3"
            style={{
              fontFamily: 'exo2',
              fontSize: '12px',
              opacity: '1',
              textAlign: 'start',
            }}
          >
            <span style={{ color: 'red' }}>नोट:</span> कन्वर्ट की गई राशि से
            केवल गेम खेले जा सकते हैं।
          </span>

          <Stack gap={2} className="mt-auto">
            <Button
              disabled={
                !amount ||
                Number(amount) < MIN_AMOUNT ||
                Number(amount) > MAX_AMOUNT ||
                !!hasValidationError
              }
              onClick={handleConfirm}
              style={{
                backgroundColor: '#FFCA37',
                color: 'black',
                border: 'none',
                borderRadius: '10px',
                fontFamily: 'Poppins',
                fontWeight: '600',
                boxShadow: 'none',
              }}
            >
              {loading ? (
                <Spinner
                  animation="border"
                  size="sm"
                  role="status"
                  variant="dark"
                  style={{ width: '20px', height: '20px' }}
                >
                  <span className="visually-hidden"></span>
                </Spinner>
              ) : (
                'Confirm'
              )}
            </Button>
          </Stack>
        </Offcanvas.Body>
      </Offcanvas>

      <ErrorPopup
        show={showErrorPopup}
        onClose={() => setShowErrorPopup(false)}
        errorMessage={errorMessage}
      />
    </>
  );
};

const ConvertSection = () => {
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [showErrorPopup, setShowErrorPopup] = useState(false);
  const { updateUser, userInCtx } = useContext(UserContext);
  const { siteStatus } = useContext(SiteStatusContext);
  const isConvertEnabled =
    userInCtx?.isTestAccount || (siteStatus?.convertChips ?? false);

  const handleConvertClick = () => {
    if (!isConvertEnabled) {
      return;
    }
    setIsPopupOpen(true);
  };

  const handleClosePopup = () => {
    setIsPopupOpen(false);
  };

  const handleConfirm = async (amount: number) => {
    try {
      const response = await fetch(`${API_URL}/user/me`, {
        mode: 'cors',
        headers: getHeader(),
      });

      const result = await response.json();
      assertSession(result);

      if (result) {
        updateUser(result);
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Failed to update balance',
      );
      setShowErrorPopup(true);
    }
  };

  return (
    <>
      <div
        className="convert-to-deposit m-3 mt-4 position-relative shadow rounded-3"
        style={{}}
      >
        <div className="">
          <div
            style={{
              backgroundColor: '#FFCA37',
              borderTopRightRadius: '10px',
              borderTopLeftRadius: '10px',
            }}
          >
            <div
              className="text-start"
              style={{
                paddingTop: '5px',
                paddingLeft: '5px',
                paddingBottom: '8px',
                marginLeft: '10px',
                fontFamily: 'exo2',
                fontSize: '18px',
                fontWeight: '700',
              }}
            >
              Convert to Deposit
            </div>
            <div className="position-absolute" style={{ top: '0', right: '0' }}>
              <svg
                width="54"
                height="40"
                viewBox="0 0 54 40"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M43.6212 0.574332L6.43195 0.00727422C4.80447 -0.00575266 0.697155 -0.107446 0.0897617 1.141C-0.548447 2.3797 2.38577 5.30143 3.54913 6.24346L53.1333 39.5576C53.875 40.1808 53.1333 39.2016 52.3427 40C53.1333 39.2016 55.6396 37.385 52.3427 39.6396C53.8516 39.1382 53.1479 40.5461 53.1333 39.2016V8.43962C53.1334 4.09577 48.8748 0.574332 43.6212 0.574332Z"
                  fill="#FF2007"
                />
                <path
                  d="M29.6745 13.4978C29.1568 13.4979 28.737 13.1063 28.7369 12.6231C28.7369 12.5643 28.7433 12.5056 28.7559 12.4479L30.0232 6.53187L26.5886 9.74278C26.2163 10.0784 25.6228 10.0688 25.2631 9.72129C24.9123 9.38221 24.9123 8.84472 25.2631 8.50572L30.8875 3.25633C31.2535 2.91463 31.847 2.91454 32.2131 3.25616C32.4345 3.46278 32.5308 3.75888 32.4698 4.04546L31.2024 9.96153L34.639 6.75587C34.9986 6.40834 35.5921 6.39867 35.9645 6.73438C36.3369 7.07001 36.3472 7.62391 35.9875 7.97152C35.98 7.97882 35.9723 7.98595 35.9645 7.99301L30.3401 13.2424C30.1635 13.4068 29.924 13.4987 29.6745 13.4978Z"
                  fill="#FAFAFA"
                />
                <path
                  d="M35.2989 18.7471C35.0501 18.7476 34.8113 18.6557 34.6352 18.4916L31.823 15.867C31.4571 15.5253 31.4571 14.9715 31.823 14.6298L37.4474 9.38042C37.8134 9.03888 38.4068 9.03888 38.7729 9.38042L41.5851 12.0051C41.9574 12.3408 41.9677 12.8946 41.6081 13.2423C41.2484 13.5898 40.655 13.5994 40.2826 13.2637C40.2748 13.2567 40.2671 13.2496 40.2596 13.2423L38.1111 11.2353L33.8122 15.2475L35.9607 17.2528C36.3273 17.594 36.328 18.148 35.9624 18.4901C35.7865 18.6546 35.5479 18.7471 35.2989 18.7471Z"
                  fill="#FAFAFA"
                />
                <path
                  d="M37.1737 15.2475C36.9249 15.2479 36.6862 15.156 36.5101 14.992L34.6353 13.2422C34.2757 12.8947 34.286 12.3408 34.6583 12.0051C35.0216 11.6777 35.5975 11.6777 35.9607 12.0051L37.8355 13.7549C38.201 14.0971 38.2001 14.651 37.8334 14.9922C37.6582 15.1552 37.4211 15.247 37.1737 15.2475Z"
                  fill="#FAFAFA"
                />
                <path
                  d="M42.7981 25.7464C42.2804 25.7461 41.861 25.354 41.8614 24.8708C41.8615 24.7771 41.8776 24.684 41.9094 24.595L43.1918 21.0061L39.3466 22.203C38.9866 22.3115 38.5919 22.2105 38.3417 21.9458C38.0938 21.6783 38.0427 21.2979 38.2123 20.9816L41.9619 13.9824C42.1933 13.55 42.7565 13.3745 43.2199 13.5904C43.6833 13.8064 43.8713 14.3321 43.6399 14.7646L40.9027 19.874L44.3804 18.7926C44.7176 18.6897 45.0881 18.7715 45.3403 19.0043C45.5917 19.2386 45.6796 19.5856 45.5671 19.9002L44.4085 23.1443L49.8828 20.5896C50.3461 20.3736 50.9094 20.5491 51.1408 20.9816C51.3722 21.414 51.1843 21.9397 50.7209 22.1557L43.2218 25.6554C43.0901 25.7164 42.9449 25.7476 42.7981 25.7464Z"
                  fill="#FAFAFA"
                />
              </svg>
            </div>
          </div>
          <div
            className="d-flex justify-content-between p-3"
            style={{
              backgroundImage: `url(${cardBGIcon})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              borderBottomLeftRadius: '10px',
              borderBottomRightRadius: '10px',
            }}
          >
            <div className="d-flex flex-column">
              <div
                className="d-flex align-items-center mb-2"
                style={{ fontFamily: 'Poopins' }}
              >
                <span className="me-1" style={{ fontSize: '0.9rem' }}>
                  Get
                </span>
                <div
                  className="me-1 rounded-4 p-1 text-center"
                  style={{
                    fontFamily: 'Poppins',
                    fontWeight: '600',
                    fontSize: '10px',
                    backgroundColor: '#FF0000',
                    marginLeft: '5px',
                    marginRight: '5px',
                  }}
                >
                  <span style={{ color: 'white', padding: '5px' }}>
                    2% Cashback
                  </span>
                </div>
                <span style={{ fontSize: '0.9rem' }}>Bonus on</span>
              </div>

              <p className="card-text mb-3" style={{ fontSize: '0.9rem' }}>
                converting your Winnings to Deposits
              </p>

              <button
                disabled={!isConvertEnabled}
                onClick={handleConvertClick}
                className="btn btn-warning fw-semibold py-1 px-3"
                style={{
                  opacity: !isConvertEnabled ? 0.6 : 1,
                  fontFamily: 'Poppins',
                  fontWeight: '600',
                  fontSize: '14px',
                  width: 'fit-content',
                }}
              >
                Convert{' '}
                <span className="ms-1">
                  <svg
                    width="14"
                    height="12"
                    viewBox="0 0 14 12"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <g clip-path="url(#clip0_1427_377)">
                      <path
                        d="M13.5972 5.2876L7.8452 0.296002C7.39153 -0.0976908 6.65575 -0.0976908 6.20208 0.296002C5.74841 0.689695 5.74841 1.3282 6.20208 1.7219L11.132 6.00005L6.20208 10.2782C5.74841 10.6719 5.74841 11.3104 6.20208 11.7041C6.65575 12.0978 7.39153 12.0978 7.8452 11.7041L13.5972 6.7125C14.0509 6.31979 14.0509 5.6813 13.5972 5.2876ZM6.68108 4.98534L2.11446 0.808613C1.6556 0.38945 0.912361 0.38945 0.453494 0.808613C-0.00537209 1.22778 -0.00537209 1.90775 0.453494 2.32743L4.18993 5.74475L0.453494 9.16206C-0.00537209 9.58125 -0.00537209 10.2617 0.453494 10.6809C0.912361 11.1001 1.6556 11.1001 2.11446 10.6809L6.68108 6.50415C7.13994 6.08499 7.13994 5.40501 6.68108 4.98534Z"
                        fill="black"
                      />
                    </g>
                    <defs>
                      <clipPath id="clip0_1427_377">
                        <path
                          d="M0.109375 5C0.109375 2.23858 2.34795 0 5.10938 0H8.9375C11.6989 0 13.9375 2.23858 13.9375 5V7C13.9375 9.76142 11.6989 12 8.9375 12H5.10938C2.34795 12 0.109375 9.76142 0.109375 7V5Z"
                          fill="white"
                        />
                      </clipPath>
                    </defs>
                  </svg>
                </span>
              </button>
            </div>

            <div
              className="d-flex align-items-center"
              style={{ width: '80px', opacity: '0.6' }}
            >
              <img
                src={bonusIcon}
                alt="bonus"
                style={{ width: '80px', height: '80px' }}
              />
            </div>
          </div>
        </div>
      </div>

      <ConvertToDepositsPopup
        show={isPopupOpen}
        onClose={handleClosePopup}
        onConfirm={handleConfirm}
      />

      <ErrorPopup
        show={showErrorPopup}
        onClose={() => setShowErrorPopup(false)}
        errorMessage={errorMessage}
      />
    </>
  );
};

export default React.memo(ConvertSection);
