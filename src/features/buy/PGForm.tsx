import type { Coupon, DepositOrder } from '@/lib/models';
import { Card, Button, Form } from 'react-bootstrap';
import { ExclamationTriangle } from 'react-bootstrap-icons';
import { useNavigate } from '@/lib/navigation';
import { useEffect, useState, useContext, SetStateAction } from 'react';
import { API_URL, assertSession, getHeader } from '../../utils';
import { SiteStatusContext } from '../../hook/SiteStatus';

import PlayersBuyStats from '../../components/PlayersBuyStats';
import CouponInput from '../../components/CouponInput';
import CouponSection from '../../components/CouponSection';
import PaymentProviders from '../../components/PaymentProviders';
import HeaderSection from '../../components/HeaderSection';
import LeavePagePopup from '../../components/popupScreens/LeavePagePopup';
import UnderMaintenancePopup from '../../components/popupScreens/UnderMaintenancePopup';
import ErrorPopup from '../../components/popupScreens/ErrorPopup';
import KYCPendingPopup from '../../components/popupScreens/KYCPendingPopup';
import { UserContext } from '../../hook/User';
import VideoOffcanvas from '../../components/VideoOffcanvas';
import PendingDepositPopup from '../../components/popupScreens/PendingDepositPopup';
import SuccessPopup from '../../components/popupScreens/SuccessPopup';
import LoadingSpinner from '../../components/LoadingSpinner';
const couponDiscountIcon = '/media/wallet/coupon_discount.png';
const playIcon = '/media/icons/btn_play.png';
const walletIcon = '/media/wallet/wallet.png';

// Constants
//const MIN_AMOUNT = process.env.NEXT_PUBLIC_APP_ENV === 'STAGING' ? 1 : 10;
const MIN_AMOUNT = 150;
const AMOUNTS_BUTTONS = [300, 500, 1000, 2000];

const isMobileDevice = () => {
  const toMatch = [
    /Android/i,
    /webOS/i,
    /iPhone/i,
    /iPad/i,
    /iPod/i,
    /BlackBerry/i,
    /Windows Phone/i,
  ];
  return toMatch.some((toMatchItem) => navigator.userAgent.match(toMatchItem));
};

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

const PGForm = ({
  loading,
  setLoading,
  orderToken,
  setOrderToken,
}: {
  loading: boolean;
  setLoading: (loading: boolean) => void;
  orderToken: string;
  setOrderToken: (token: string) => void;
}) => {
  const [amount, setAmount] = useState('');
  const [selectedCoupon, setSelectedCoupon] = useState<Coupon | null>(null);
  const [promoCodeList, setPromoCodeList] = useState<Coupon[]>([]);
  const [suggestedAmount, setSuggestedAmount] = useState<{
    code: string;
    targetAmount: number;
    bonusAmount?: number;
    message?: string;
    isWarning?: boolean;
  } | null>(null);
  const [appliedCouponFromInput, setAppliedCouponFromInput] =
    useState<Coupon | null>(null);

  const [amountError, setAmountError] = useState('');
  const [showLeavePopup, setShowLeavePopup] = useState(false);
  const [backUrl, setBackUrl] = useState('/wallet');
  const [showMaintenancePopup, setShowMaintenancePopup] = useState(false);
  const [errorPopupMessage, setErrorPopupMessage] = useState('');
  const [showErrorPopup, setShowErrorPopup] = useState(false);
  const [successPopupMessage, setSuccessPopupMessage] = useState('');
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [showPendingDepositPopup, setShowPendingDepositPopup] = useState(false);
  const [pendingDeposit, setPendingDeposit] = useState<DepositOrder | null>(
    null,
  );
  const [isCancellingDeposit, setIsCancellingDeposit] = useState(false);
  const { siteStatus } = useContext(SiteStatusContext);
  const [showKYCPendingPopup, setShowKYCPendingPopup] = useState(false);
  const [juspayLaunched, setJuspayLaunched] = useState(false);
  const { userInCtx } = useContext(UserContext);
  const navigate = useNavigate();

  const [showVideoOffcanvas, setShowVideoOffcanvas] = useState(false);
  const depositVideoUrl = 'https://assets.ludoroom.co/LP-Deposit.mp4';

  const maxPerTransaction =
    userInCtx?.levelDetails?.privileges?.deposit?.maxPerTransaction;

  useEffect(() => {
    fetchPromoCodeList();
  }, []);

  const fetchPromoCodeList = async () => {
    try {
      const response = await fetch(`${API_URL}/user/promocode`, {
        mode: 'cors',
        headers: getHeader(),
      });
      const responseBody = await response.json();
      assertSession(responseBody);

      if (responseBody.success && Array.isArray(responseBody.data)) {
        const depositPromoCodes = responseBody.data;
        setPromoCodeList(depositPromoCodes);
      }
    } catch (error) {
      console.error('Error fetching promo codes:', error);
      setPromoCodeList([]);
    }
  };

  const handleApplyCouponFromInput = async (couponCode: string | null) => {
    if (!couponCode) {
      setAppliedCouponFromInput(null);
      setSelectedCoupon(null);
      return { success: true, message: 'Coupon removed' };
    }

    try {
      const validateResponse = await fetch(
        `${API_URL}/user/promocode/is-valid?code=${couponCode}`,
        {
          method: 'GET',
          mode: 'cors',
          headers: getHeader(),
        },
      );

      const validateResponseBody = await validateResponse.json();
      assertSession(validateResponseBody);

      if (!validateResponseBody.success) {
        setAppliedCouponFromInput(null);
        setSelectedCoupon(null);
        return {
          success: false,
          message: validateResponseBody.message || 'Invalid coupon code',
        };
      }

      const couponData = {
        code: couponCode,
        ...validateResponseBody.data,
      };

      setAppliedCouponFromInput(couponData);
      setSelectedCoupon(couponData);

      return {
        success: true,
        message: validateResponseBody.message || 'Applied!',
      };
    } catch (error) {
      console.error('Error validating coupon:', error);
      setAppliedCouponFromInput(null);
      setSelectedCoupon(null);
      return {
        success: false,
        message: 'Network error. Please try again.',
      };
    }
  };

  const validateAmount = (value: string) => {
    if (!value) return true;
    const numValue = Number.parseInt(String(value));
    if (numValue < MIN_AMOUNT) {
      setAmountError(`Min. ${MIN_AMOUNT}`);
      return false;
    }

    if (numValue > maxPerTransaction) {
      setAmountError(`Max. ${maxPerTransaction}`);
      return false;
    }
    setAmountError('');
    return true;
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (Number.isNaN(Number(value))) return;
    setAmount(value);
    validateAmount(value);

    updateSuggestedAmount(value);

    if (selectedCoupon && parseInt(value) < selectedCoupon.minDepositAmount) {
      setSelectedCoupon(null);
    }
  };

  const updateSuggestedAmount = (value: string) => {
    if (!value || !promoCodeList.length) {
      setSuggestedAmount(null);
      return;
    }

    const numValue = Number.parseInt(String(value));

    for (const promo of promoCodeList) {
      if (promo.cashbackRange && promo.cashbackRange.length > 0) {
        let applicableRange = null;

        const sortedRanges = [...promo.cashbackRange].sort(
          (a, b) => a.from - b.from,
        );

        for (const range of sortedRanges) {
          if ('from' in range && range.to !== undefined) {
            if (numValue >= range.from && numValue <= range.to) {
              applicableRange = range;
              break;
            }
          } else if ('from' in range && !(range.to !== undefined)) {
            if (numValue >= range.from) {
              applicableRange = range;
              break;
            }
          }
        }

        if (!applicableRange && numValue < promo.minDepositAmount) {
          setSuggestedAmount({
            code: promo.code,
            targetAmount: promo.minDepositAmount,
            bonusAmount: promo.cashbackRange[0].cashback,
            message: `Deposit ₹${promo.minDepositAmount} and Get ₹${promo.cashbackRange[0].cashback} Extra Cashback in your wallet with ${promo.code}`,
          });
          return;
        }

        if (
          applicableRange &&
          sortedRanges.indexOf(applicableRange) < sortedRanges.length - 1
        ) {
          const nextRange =
            sortedRanges[sortedRanges.indexOf(applicableRange) + 1];
          setSuggestedAmount({
            code: promo.code,
            targetAmount: nextRange.from,
            bonusAmount: nextRange.cashback,
            message: `Deposit ₹${nextRange.from} and Get ₹${nextRange.cashback} Extra Cashback in your wallet with ${promo.code}`,
          });
          return;
        }

        if (
          applicableRange &&
          sortedRanges.indexOf(applicableRange) === sortedRanges.length - 1
        ) {
          if (promo.code === 'NEW50' && numValue >= 200) {
            setSuggestedAmount({
              code: 'NEW50',
              message: `Get ₹${promo.maxCashbackAmount} Extra Cashback in your wallet with NEW50.`,
              targetAmount: 200,
              bonusAmount: promo.maxCashbackAmount,
            });
          } else {
            setSuggestedAmount(null);
          }
          return;
        }
      } else {
        if (numValue < promo.minDepositAmount) {
          setSuggestedAmount({
            code: promo.code,
            targetAmount: promo.minDepositAmount,
            bonusAmount: Math.min(
              (promo.minDepositAmount * promo.discountPercent) / 100,
              promo.maxCashbackAmount || Infinity,
            ),
          });
          return;
        } else if (
          numValue >= promo.minDepositAmount &&
          numValue < promo.minDepositAmount * 2
        ) {
          const doubledAmount = promo.minDepositAmount * 2;
          const bonus = Math.min(
            (doubledAmount * promo.discountPercent) / 100,
            promo.maxCashbackAmount || Infinity,
          );

          setSuggestedAmount({
            code: promo.code,
            targetAmount: doubledAmount,
            bonusAmount: bonus,
          });
          return;
        }
      }
    }

    setSuggestedAmount(null);
  };

  const handleQuickAmount = (value: number) => {
    const newAmount = (parseInt(amount) || 0) + value;
    setAmount(newAmount.toString());
    validateAmount(String(newAmount));

    updateSuggestedAmount(newAmount.toString());
  };

  const handleSelectCoupon = (coupon: Coupon) => {
    if (selectedCoupon && selectedCoupon.code === coupon.code) {
      setSelectedCoupon(null);
      return;
    }

    if (parseInt(amount) < coupon.minDepositAmount) {
      setErrorPopupMessage(
        `Minimum deposit amount for this coupon is ₹${coupon.minDepositAmount}`,
      );
      setShowErrorPopup(true);
      return;
    }

    setAppliedCouponFromInput(null);
    setSelectedCoupon(coupon);
  };

  const calculateBonusAmount = () => {
    if (!selectedCoupon || !amount) return 0;

    const depositAmount = parseInt(amount);

    if (
      selectedCoupon.maxCashbackAmount &&
      !selectedCoupon.discountPercent &&
      (!selectedCoupon.cashbackRange ||
        selectedCoupon.cashbackRange.length === 0)
    ) {
      return selectedCoupon.maxCashbackAmount.toFixed(2);
    }

    if (
      selectedCoupon.cashbackRange &&
      selectedCoupon.cashbackRange.length > 0
    ) {
      let applicableRange = null;

      const sortedRanges = [...selectedCoupon.cashbackRange].sort(
        (a, b) => a.from - b.from,
      );

      for (const range of sortedRanges) {
        if ('from' in range && range.to !== undefined) {
          if (depositAmount >= range.from && depositAmount <= range.to) {
            applicableRange = range;
            break;
          }
        } else if ('from' in range && !(range.to !== undefined)) {
          if (depositAmount >= range.from) {
            applicableRange = range;
            break;
          }
        }
      }

      if (applicableRange && 'cashback' in applicableRange) {
        return applicableRange.cashback.toFixed(2);
      }
    }

    let bonusAmount = depositAmount * (selectedCoupon.discountPercent / 100);

    if (
      selectedCoupon.maxCashbackAmount &&
      bonusAmount > selectedCoupon.maxCashbackAmount
    ) {
      bonusAmount = selectedCoupon.maxCashbackAmount;
    }

    return bonusAmount.toFixed(2);
  };

  const handleCancelPendingDeposit = async (orderId: string) => {
    if (!orderId || isCancellingDeposit) return;
    setIsCancellingDeposit(true);
    try {
      const response = await fetch(`${API_URL}/user/buy-pg/cancel`, {
        method: 'POST',
        mode: 'cors',
        headers: getHeader(),
        body: JSON.stringify({ orderId }),
      });
      const responseBody = await response.json();
      assertSession(responseBody);

      if (!responseBody.success) {
        throw new Error(responseBody.err || 'Unable to cancel deposit');
      }

      setShowPendingDepositPopup(false);
      setPendingDeposit(null);
      setSuccessPopupMessage(
        'Pending deposit cancelled. You can start a new deposit now.',
      );
      setShowSuccessPopup(true);
    } catch (error) {
      setErrorPopupMessage(
        (error instanceof Error && error.message) ||
          'Unable to cancel deposit. Please try again.',
      );
      setShowErrorPopup(true);
    } finally {
      setIsCancellingDeposit(false);
    }
  };

  const handleReportMissingDeposit = () => {
    if (!pendingDeposit?.orderId) return;
    const depositSnapshot = pendingDeposit;
    setShowPendingDepositPopup(false);
    setPendingDeposit(null);
    navigate('/missing-deposit', {
      state: { pendingDeposit: depositSnapshot },
    });
  };

  const handleSubmit = async (e: { preventDefault: () => void }) => {
    e.preventDefault();
    if (loading) return;

    if (!siteStatus?.buyChips) {
      setShowMaintenancePopup(true);
      return;
    }

    if (!userInCtx?.isVerified && Number(amount) > maxPerTransaction) {
      setShowKYCPendingPopup(true);
      return;
    }

    if (!validateAmount(amount)) {
      setErrorPopupMessage(amountError);
      setShowErrorPopup(true);
      return;
    }

    try {
      if (orderToken) {
        throw new Error('Please refresh the page and try again');
      }

      setLoading(true);

      const requestBody: {
        amount: number;
        isMobileDevice: boolean;
        promocode?: string;
      } = {
        amount: parseInt(amount),
        isMobileDevice: isMobileDevice(),
      };

      if (selectedCoupon) {
        requestBody.promocode = selectedCoupon.code;
      }

      const response = await fetch(`${API_URL}/user/buy-pg/create`, {
        method: 'POST',
        mode: 'cors',
        headers: getHeader(),
        body: JSON.stringify(requestBody),
      });

      const responseBody = await response.json();
      assertSession(responseBody);

      if (responseBody.code === 'PENDING_DEPOSIT_AMOUNT') {
        setPendingDeposit(responseBody.pendingDeposit || null);
        setShowPendingDepositPopup(true);
        setLoading(false);
        return;
      }

      if (responseBody.code === 'KYC') {
        setShowKYCPendingPopup(true);
        setLoading(false);
        return;
      }

      if (responseBody.code === 'MAINTENANCE') {
        setShowMaintenancePopup(true);
        setLoading(false);
        return;
      }

      if (!responseBody.success) {
        throw new Error(responseBody.err || 'Something went wrong');
      }

      if (!responseBody.orderId) {
        throw new Error('Invalid order ID received');
      }

      const INTENT_FLOW_PGS = new Set([
        'pay10',
        'enkash',
        'cashfree',
        'easebuzz',
        'juspayDirect',
      ]);

      if (responseBody?.data?.payment_url) {
        window.location.href = responseBody.data.payment_url;
        return;
      }

      if (INTENT_FLOW_PGS.has(responseBody.whichPG)) {
        navigate('/buy/payment', {
          state: {
            amount: Number(amount),
            whichPG: responseBody.whichPG,
            orderId: responseBody.orderId,
            upiPaymentLinks: responseBody.data,
          },
        });
        return;
      }

      // Razorpay flow
      if (responseBody.whichPG === 'razorpay') {
        if (!responseBody.data?.rzpId) {
          setErrorPopupMessage('Invalid Razorpay order details');
          setShowErrorPopup(true);
          setLoading(false);
          return;
        }

        const scriptLoaded = await loadRazorpayScript();
        if (!scriptLoaded || !window.Razorpay) {
          setErrorPopupMessage('Failed to load Razorpay. Please try again.');
          setShowErrorPopup(true);
          setLoading(false);
          return;
        }

        const options = {
          key: process.env.NEXT_PUBLIC_RAZORPAY_KEY,
          amount: responseBody.amount,
          currency: 'INR',
          description: responseBody.orderId,
          order_id: responseBody.data.rzpId,
          webview_intent: true,
          handler: function () {
            navigate('/history?category=wallet');
          },
          prefill: {
            name: userInCtx?.fullName || '',
            email: userInCtx?.email || '',
            contact: userInCtx?.phone || '',
          },
          theme: {
            color: '#FFCA37',
          },
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
        setLoading(false);
        return;
      }

      // Juspay flow
      if (responseBody.whichPG === 'juspay') {
        setJuspayLaunched(true);
        window.location.href = responseBody?.data?.payment_links.web;
        return;
      }

      if (responseBody.orderToken) {
        setOrderToken(responseBody.orderToken);
      }

      setLoading(false);
    } catch (e) {
      if (e instanceof Error) {
        setErrorPopupMessage(e.message);
        setShowErrorPopup(true);
      } else {
        setErrorPopupMessage('Something went wrong');
        setShowErrorPopup(true);
      }
      setLoading(false);
    }
  };

  const handleBackButtonClick = () => {
    if (amount) {
      setShowLeavePopup(true);
    } else {
      navigate('/wallet');
    }
  };

  const confirmLeave = () => {
    setShowLeavePopup(false);
    navigate(backUrl);
  };

  const cancelLeave = () => {
    setShowLeavePopup(false);
  };

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && juspayLaunched) {
        window.location.reload();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [juspayLaunched]);

  return (
    <>
      {loading && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100"
          style={{ zIndex: 2000 }}
        >
          <LoadingSpinner />
        </div>
      )}

      {showKYCPendingPopup && (
        <KYCPendingPopup
          onClose={() => setShowKYCPendingPopup(false)}
          onComplete={() => navigate('/kyc')}
          message="Your account is not verified. Please complete KYC to unlock higher deposit and withdrawal limits."
        />
      )}

      {showMaintenancePopup && (
        <UnderMaintenancePopup
          message="Deposits are currently stopped as the Bank Servers are under maintenance. Please try again after sometime"
          onClose={() => setShowMaintenancePopup(false)}
        />
      )}

      {showPendingDepositPopup && (
        <PendingDepositPopup
          show={showPendingDepositPopup}
          pendingDeposit={pendingDeposit}
          onClose={() => {
            setShowPendingDepositPopup(false);
            setPendingDeposit(null);
          }}
          onConfirmCancel={handleCancelPendingDeposit}
          onReportMissingDeposit={handleReportMissingDeposit}
          isCancelling={isCancellingDeposit}
        />
      )}

      <HeaderSection
        title="Deposit"
        amount={true}
        showBackButton={true}
        backUrl="/wallet"
        showLogo={false}
        showPlayIcon={false}
        showSupportIcon={false}
        onBackButtonClick={handleBackButtonClick}
      />
      <div className="flex-grow-1 d-flex flex-column justify-content-between">
        <div className="d-flex flex-column">
          <div className="add-money-container shadow">
            <div className="add-money-header">
              <div className="text-start add-money-title">
                <h1 style={{ marginBottom: '5px' }}>Add Money</h1>
                <img
                  onClick={() => setShowVideoOffcanvas(true)}
                  src={playIcon}
                  alt="play"
                  className="add-money-play-icon"
                  style={{ width: '24px', height: '24px', cursor: 'pointer' }}
                />
              </div>
              <div className="add-money-wallet-icon">
                <img
                  src={walletIcon}
                  alt="wallet"
                  style={{ width: '90px', height: '90px' }}
                />
              </div>
            </div>
            <Card
              className="mt-0 mb-1"
              style={{ margin: '10px', border: 'none' }}
            >
              <Card.Body className="p-0">
                <div className="d-flex flex-column">
                  <Form onSubmit={handleSubmit}>
                    <div className="mb-1">
                      <div
                        className="text-start position-relative enter-amount"
                        style={{
                          border:
                            amount && amountError
                              ? '1px solid red'
                              : '2px solid #B4B4B4',
                        }}
                      >
                        <span
                          className=""
                          style={{
                            paddingLeft: '12px',
                            fontFamily: 'exo2',
                            fontSize: '20px',
                          }}
                        >
                          ₹
                          <span
                            style={{
                              height: '20px',
                              width: '3px',
                              color: '#B4B4B4',
                              margin: '0 4px',
                            }}
                          />
                        </span>
                        <input
                          type="tel"
                          style={{ width: '80%', padding: '8px 0px' }}
                          placeholder="Enter Amount"
                          value={amount}
                          onChange={handleAmountChange}
                          className="enter-amount-input"
                          disabled={loading}
                          maxLength={6}
                        />

                        {amount && amountError && (
                          <small
                            className="text-danger position-absolute"
                            style={{
                              right: '10px',
                              top: '50%',
                              transform: 'translateY(-50%)',
                              fontSize: '14px',
                              fontFamily: 'Poppins',
                              color: '#FF0000',
                              fontWeight: '600',
                            }}
                          >
                            {amountError}
                          </small>
                        )}
                      </div>
                    </div>

                    {selectedCoupon ? (
                      <div className="mt-2">
                        <small className="d-flex text-start">
                          <span className="me-2">
                            <img
                              src={couponDiscountIcon}
                              alt="discount"
                              style={{
                                filter:
                                  'brightness(0) saturate(100%) invert(22%) sepia(100%) saturate(1000%) hue-rotate(75deg) brightness(92%) contrast(92%)',
                              }}
                            />
                          </span>
                          <span
                            style={{
                              color: '#337A00',
                              fontFamily: 'Poppins',
                              fontSize: '14px',
                            }}
                          >
                            {selectedCoupon.code} Applied. You'll get ₹
                            {calculateBonusAmount()} Bonus in your wallet
                          </span>
                        </small>
                      </div>
                    ) : (
                      <>
                        {amount && suggestedAmount && (
                          <div className="mb-3 mt-2">
                            <small className="d-flex text-start">
                              <span className="me-2">
                                {suggestedAmount.isWarning ? (
                                  <ExclamationTriangle
                                    color="#FF0000"
                                    size={18}
                                  />
                                ) : (
                                  <img
                                    src={couponDiscountIcon}
                                    alt="discount"
                                  />
                                )}
                              </span>
                              <span
                                style={{
                                  color: suggestedAmount.isWarning
                                    ? '#FF0000'
                                    : 'inherit',
                                  fontWeight: suggestedAmount.isWarning
                                    ? '400'
                                    : 'normal',
                                }}
                              >
                                {suggestedAmount.message ? (
                                  <>{suggestedAmount.message}</>
                                ) : (
                                  <>
                                    Deposit ₹{suggestedAmount.targetAmount} and
                                    Get ₹{suggestedAmount.bonusAmount} Extra
                                    Cashback in your wallet with{' '}
                                    {suggestedAmount.code}
                                  </>
                                )}
                              </span>
                            </small>
                          </div>
                        )}
                      </>
                    )}

                    <div className="mt-4 d-flex flex-wrap add-amount-btn-container">
                      {AMOUNTS_BUTTONS.map((btn) => (
                        <Button
                          key={btn}
                          variant="outline-warning"
                          className="px-2 add-amount-btn"
                          onClick={(e) => {
                            e.preventDefault();
                            handleQuickAmount(btn);
                          }}
                          type="button"
                        >
                          +₹{btn}
                        </Button>
                      ))}
                    </div>

                    <div className="d-grid">
                      <Button
                        type="submit"
                        variant="warning"
                        className="mt-4 py-2 rounded-3 fw-bold shadow"
                        style={{
                          fontSize: '18px',
                          fontFamily: 'Poppins',
                          height: 'auto',
                        }}
                        disabled={
                          loading || !amount || Number(amount) < MIN_AMOUNT
                        }
                      >
                        Pay Now
                      </Button>
                    </div>
                    <div
                      className="d-flex justify-content-center"
                      style={{ marginTop: '20px' }}
                    ></div>
                  </Form>
                </div>
              </Card.Body>
            </Card>
          </div>
          <div style={{ margin: '0 15px' }}>
            <h2
              style={{
                fontSize: '20px',
                fontFamily: 'exo2',
                fontWeight: 'bold',
                marginTop: '15px',
                marginBottom: '15px',
                textAlign: 'left',
              }}
            >
              Offers and Coupons
            </h2>
          </div>
          <CouponInput
            onApplyCoupon={handleApplyCouponFromInput}
            promoCodeList={promoCodeList}
            currentAmount={parseInt(amount) || 0}
            selectedCoupon={selectedCoupon}
            appliedCouponFromInput={appliedCouponFromInput}
            onShowError={(message: SetStateAction<string>) => {
              setErrorPopupMessage(message);
              setShowErrorPopup(true);
            }}
          />
          <CouponSection
            promoCodeList={promoCodeList}
            selectedCoupon={selectedCoupon}
            onSelectCoupon={handleSelectCoupon}
            currentAmount={parseInt(amount) || 0}
          />
          <Card
            className="mt-3 shadow-sm"
            style={{ margin: '0 15px', border: '1px solid #f2f2f2' }}
          >
            <Card.Body className="d-flex align-items-center justify-content-between">
              <div className="text-start">
                <div
                  className="fw-semibold"
                  style={{ fontSize: '15px', fontFamily: 'Poppins' }}
                >
                  Payment not credited?
                </div>
                <div className="text-muted" style={{ fontSize: '12px' }}>
                  Submit your payment proof so we can track it.
                </div>
              </div>
              <Button
                variant="outline-warning"
                size="sm"
                onClick={() => navigate('/missing-deposit')}
                className="fw-semibold"
              >
                Raise Request
              </Button>
            </Card.Body>
          </Card>
        </div>
        <div
          className={
            !promoCodeList || promoCodeList.length === 0 ? 'mt-4' : 'mt-2'
          }
        >
          <PlayersBuyStats />
        </div>
        <PaymentProviders />
      </div>

      {showLeavePopup && (
        <LeavePagePopup
          onClose={cancelLeave}
          onConfirm={confirmLeave}
          message="We're offering 10% Additional Cashback on Deposits. Continue making payment to get the bonus"
          confirmText="Leave"
          cancelText="Continue Payment"
        />
      )}

      <ErrorPopup
        errorMessage={errorPopupMessage}
        show={showErrorPopup}
        onClose={() => setShowErrorPopup(false)}
      />
      <SuccessPopup
        message={successPopupMessage}
        show={showSuccessPopup}
        onClose={() => setShowSuccessPopup(false)}
      />

      <VideoOffcanvas
        show={showVideoOffcanvas}
        onHide={() => setShowVideoOffcanvas(false)}
        videoUrl={depositVideoUrl}
      />
    </>
  );
};

export default PGForm;
