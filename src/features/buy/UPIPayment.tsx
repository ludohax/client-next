import type { UpiApp } from '@/lib/models';
import { useState, useEffect, useRef } from 'react';
import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';
import { useNavigate, useLocation } from '@/lib/navigation';
import HeaderSection from '../../components/HeaderSection';
import { API_URL, getHeader } from '../../utils';
import { toast } from 'react-toastify';
import { Spinner } from 'react-bootstrap';
const phonePayIcon = '/media/payment/phonepay.png';
const gpayIcon = '/media/payment/gpay.png';
const paytmIcon = '/media/payment/paytm.png';
const upiIcon = '/media/payment/upi.png';
const upiHeaderIcon = '/media/payment/upi-1.png';
const clockIcon = '/media/clock.png';

dayjs.extend(duration);

let timer: string | number | NodeJS.Timeout | undefined;

function delay(ms: number | undefined) {
  return new Promise((res, rej) => {
    timer = setTimeout(res, ms);
  });
}

const GET_DELAY: Record<string, number> = {
  1: 3000,
  2: 5000,
  3: 10000,
};

const LAST_UPI_APP_KEY = 'last_upi_app_used';

const UPIPayment = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [shouldRender, setShouldRender] = useState(false);
  const amount = location.state?.amount || 0;
  const orderId = location.state?.orderId;
  const whichPG = location.state?.whichPG;
  const upiPaymentLinks = location.state?.upiPaymentLinks || {};
  const [isLoading, setIsLoading] = useState(false);
  const [appLaunched, setAppLaunched] = useState(false);
  const [timeLeft, setTimeLeft] = useState(15 * 60);
  const appLaunchTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const isEnkashPG = whichPG === 'enkash';
  const isPay10PG = whichPG === 'pay10';
  const isCashfreePG = whichPG === 'cashfree';
  const isEasebuzzPG = whichPG === 'easebuzz';
  const isJuspayDirectPG = whichPG === 'juspayDirect';
  const isInboxoPG = whichPG === 'inboxo';
  const TIMER_KEY = `upi-timer-${orderId}`;

  const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);
  const [lastUsedApp, setLastUsedApp] = useState<UpiApp | null>(null);
  const [currentSelectedApp, setCurrentSelectedApp] = useState<UpiApp | null>(
    null,
  );
  const LOADING_STATE_KEY = `upi-loading-state-${orderId}`;

  const allUPIApps = [
    {
      id: 1,
      name: 'PhonePe',
      icon: phonePayIcon,
      link: upiPaymentLinks.phonepe || null,
    },
    {
      id: 2,
      name: 'Paytm',
      icon: paytmIcon,
      link: upiPaymentLinks.paytm || null,
    },
    {
      id: 3,
      name: 'Google Pay',
      icon: gpayIcon,
      link: upiPaymentLinks.gpay || null,
    },
  ];

  const otherUpiLink = upiPaymentLinks.upi || upiPaymentLinks.default || null;

  useEffect(() => {
    return () => {
      clearAllTimeouts();
    };
  }, []);

  useEffect(() => {
    if (isLoading) {
      sessionStorage.setItem(LOADING_STATE_KEY, 'true');
    }
  }, [isLoading]);

  useEffect(() => {
    const isPageRefreshed = () => {
      if (performance.navigation && performance.navigation.type === 1) {
        return true;
      }

      const navEntries =
        performance.getEntriesByType &&
        performance.getEntriesByType('navigation');
      if (
        navEntries &&
        navEntries[0] &&
        (navEntries[0] as PerformanceNavigationTiming).type === 'reload'
      ) {
        return true;
      }

      return false;
    };

    const hadLoadingState =
      sessionStorage.getItem(LOADING_STATE_KEY) === 'true';

    if (isPageRefreshed() && hadLoadingState) {
      sessionStorage.removeItem(LOADING_STATE_KEY);
      navigate('/buy', { replace: true });
      return;
    }
    setShouldRender(true);
  }, [navigate]);

  useEffect(() => {
    return () => {
      if (!isLoading) {
        sessionStorage.removeItem(LOADING_STATE_KEY);
      }
    };
  }, [isLoading]);

  useEffect(() => {
    const lastApp = localStorage.getItem(LAST_UPI_APP_KEY);
    if (lastApp) {
      const found = allUPIApps.find((app) => app.name === lastApp);
      if (found) setLastUsedApp(found);
    }
  }, []);

  // Timer UI effect
  useEffect(() => {
    if (!shouldRender) return;
    let startTimestamp = sessionStorage.getItem(TIMER_KEY);
    let now = Date.now();
    let totalSeconds = 15 * 60;

    if (startTimestamp) {
      const elapsed = Math.floor((now - Number(startTimestamp)) / 1000);
      const remaining = totalSeconds - elapsed;
      setTimeLeft(remaining > 0 ? remaining : 0);
      if (remaining <= 0) {
        handleTimeExpired();
      }
    } else {
      sessionStorage.setItem(TIMER_KEY, now.toString());
      setTimeLeft(totalSeconds);
    }

    return () => {
      clearAllTimeouts();
    };
  }, [shouldRender]);

  useEffect(() => {
    if (!shouldRender) return;
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          handleTimeExpired();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearInterval(timerRef.current);
    };
  }, [shouldRender]);

  const handleTimeExpired = () => {
    clearAllTimeouts();
    sessionStorage.removeItem(TIMER_KEY);
    sessionStorage.removeItem(LOADING_STATE_KEY);
    setIsLoading(false);
    setAppLaunched(false);
    navigate('/buy');
  };

  const formatTime = (seconds: number) => {
    const duration = dayjs.duration(seconds, 'seconds');
    const minutes = Math.floor(duration.asMinutes());
    const secs = duration.seconds();
    return `${minutes.toString().padStart(2, '0')}:${secs
      .toString()
      .padStart(2, '0')} Minutes`;
  };

  useEffect(() => {
    return () => {
      clearAllTimeouts();
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && appLaunched) {
        clearTimeout(timer);
        checkPaymentStatusWithDelay();
        setAppLaunched(false);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [appLaunched]);

  const clearAllTimeouts = () => {
    if (appLaunchTimeoutRef.current) {
      clearTimeout(appLaunchTimeoutRef.current);
      appLaunchTimeoutRef.current = undefined;
    }
  };

  const checkPaymentStatusWithDelay = async () => {
    // console.log('visibility changed');
    await delay(2000);
    await checkPaymentStatus({ retryCount: 1 });
  };

  const handleCancelPayment = () => {
    clearAllTimeouts();
    sessionStorage.removeItem(LOADING_STATE_KEY);
    setIsLoading(false);
    setAppLaunched(false);
    setCurrentSelectedApp(null);
    toast.info('Payment cancelled', {
      autoClose: 5000,
    });
    navigate('/buy');
  };

  const checkPaymentStatus = async ({ retryCount }: { retryCount: number }) => {
    try {
      if (retryCount === 4) return;
      const apiEndpoint = `${API_URL}/user/pg-order/${whichPG}/${orderId}`;

      if (!apiEndpoint) {
        toast.error('Invalid payment gateway.');
        setIsLoading(false);
        return;
      }

      const response = await fetch(apiEndpoint, {
        method: 'GET',
        mode: 'cors',
        headers: getHeader(),
      });
      const result = await response.json();

      if (result.success) {
        switch (result.data.status.toLowerCase()) {
          case 'success':
            setIsLoading(false);
            sessionStorage.removeItem(LOADING_STATE_KEY);
            if (currentSelectedApp) {
              localStorage.setItem(LAST_UPI_APP_KEY, currentSelectedApp.name);
            }
            toast.success('Payment successful!', {
              autoClose: 5000,
            });
            navigate('/history?category=wallet');
            break;
          case 'failed':
            setIsLoading(false);
            sessionStorage.removeItem(LOADING_STATE_KEY);
            setCurrentSelectedApp(null);
            toast.error('Payment Failed. Please try again after sometime.', {
              autoClose: 5000,
            });
            navigate('/history?category=wallet');
            break;
          case 'pending':
            setAppLaunched(true);
            // console.log(
            // 	'retry count :: ',
            // 	retryCount,
            // 	'delay was :: ',
            // 	GET_DELAY[retryCount],
            // );
            if (retryCount === 3) {
              toast.info(
                'Payment Pending. Please check status after sometime.',
                {
                  autoClose: 5000,
                },
              );
              break;
            }
            await delay(GET_DELAY[retryCount]);
            checkPaymentStatus({ retryCount: retryCount + 1 });
            break;
          default:
            setIsLoading(false);
            setCurrentSelectedApp(null);
            sessionStorage.removeItem(LOADING_STATE_KEY);
            toast.error('Something went wrong. Please try again.', {
              autoClose: 5000,
            });
        }
        return;
      } else {
        setCurrentSelectedApp(null);
        sessionStorage.removeItem(LOADING_STATE_KEY);
        toast.error('Payment verification failed. Please try again.', {
          autoClose: 5000,
        });
      }
    } catch (error) {
      setIsLoading(false);
      setCurrentSelectedApp(null);
      sessionStorage.removeItem(LOADING_STATE_KEY);
      toast.error('Connection error. Please try again.', {
        autoClose: 5000,
      });
      console.error('Error checking payment status:', error);
    }
  };

  const handleAppClick = (app: UpiApp | null) => {
    if (!app) return;
    try {
      setCurrentSelectedApp(app);
      setIsLoading(true);
      setAppLaunched(true);

      let upiUrl;

      if (
        (isEnkashPG ||
          isPay10PG ||
          isCashfreePG ||
          isEasebuzzPG ||
          isJuspayDirectPG ||
          isInboxoPG) &&
        app.link
      ) {
        upiUrl = app.link;
      }

      const isAndroid = /Android/i.test(navigator.userAgent);
      const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);

      if (isAndroid || isIOS) {
        if (!upiUrl) throw new Error('Payment app link unavailable');
        window.location.href = upiUrl;

        if (appLaunchTimeoutRef.current) {
          clearTimeout(appLaunchTimeoutRef.current);
        }

        appLaunchTimeoutRef.current = setTimeout(() => {
          if (isLoading) {
            checkPaymentStatus({ retryCount: 1 });
          }
        }, 30000);
      } else {
        setIsLoading(false);
        setAppLaunched(false);
        setCurrentSelectedApp(null);
        toast.error('UPI apps are only supported on mobile devices.');
      }
    } catch (error) {
      setIsLoading(false);
      setAppLaunched(false);
      setCurrentSelectedApp(null);
      toast.error('Error launching UPI app. Please try again.');
      console.error('Error launching UPI app:', error);
    }
  };

  const handleOtherAppsClick = () => {
    try {
      setCurrentSelectedApp({
        id: 0,
        name: 'Other',
        icon: upiIcon,
        link: otherUpiLink,
      });
      setIsLoading(true);
      setAppLaunched(true);

      const upiUrlToUse = otherUpiLink;

      if (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) {
        if (upiUrlToUse) window.location.href = upiUrlToUse;

        if (appLaunchTimeoutRef.current) {
          clearTimeout(appLaunchTimeoutRef.current);
        }

        appLaunchTimeoutRef.current = setTimeout(() => {
          if (isLoading) {
            checkPaymentStatus({ retryCount: 1 });
          }
        }, 30000);
      } else {
        setIsLoading(false);
        setAppLaunched(false);
        setCurrentSelectedApp(null);
        toast.error('UPI apps are only supported on mobile devices.');
      }
    } catch (error) {
      setIsLoading(false);
      setAppLaunched(false);
      setCurrentSelectedApp(null);
      toast.error('Error launching UPI app. Please try again.');
      console.error('Error launching UPI app:', error);
    }
  };

  if (!shouldRender) {
    return null;
  }

  return (
    <>
      {isLoading && (
        <div className="loading-overlay">
          <div className="loading-content">
            <p style={{ fontFamily: 'exo2' }}>Processing payment...</p>
            <p style={{ fontFamily: 'exo2' }}>
              Complete Transaction on the UPI App
            </p>
            {/* <button
							className="cancel-payment-btn"
							onClick={handleCancelPayment}
						>
							Cancel Payment
						</button> */}
            <Spinner
              animation="border"
              role="status"
              style={{ fontFamily: 'Poppins', marginRight: '10px' }}
            ></Spinner>
          </div>
        </div>
      )}

      <HeaderSection
        showBackButton={true}
        title="Complete Purchase"
        backUrl="/buy"
        amount={false}
        showPlayIcon={false}
        showSupportIcon={false}
      />

      <div className="main-content-wrapper">
        <div className={isLoading ? 'blurred-content' : ''}>
          <div className="amount-to-pay-container shadow m-3 rounded-3">
            <div className="amount-to-pay">Amount to Pay:</div>
            <div>
              <span className="amount-value">₹{amount || '0.00'}</span>
            </div>
          </div>

          {lastUsedApp && (
            <div className="recommended-header shadow m-3 rounded-3">
              <div className="upi-header">
                <span>Recommended</span>
                <div
                  style={{
                    fontFamily: 'exo2',
                    fontSize: '12px',
                    fontWeight: '400',
                  }}
                >
                  Last payment method used by you.
                </div>
              </div>
              <div className="payment-apps-container">
                <div
                  className="payment-item"
                  style={{ marginTop: 12 }}
                  onClick={() => handleAppClick(lastUsedApp)}
                >
                  <div className="payment-box">
                    <div className="payment-icon-wrapper">
                      <img src={lastUsedApp.icon} alt={lastUsedApp.name} />
                    </div>
                    <span className="payment-app-name">{lastUsedApp.name}</span>
                  </div>
                  <svg
                    width="12"
                    height="24"
                    viewBox="0 0 15 25"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M14.4448 11.5245L3.31944 0.399387C3.06212 0.141869 2.71863 0 2.35237 0C1.98611 0 1.64262 0.141869 1.38531 0.399387L0.566003 1.21849C0.0328772 1.75222 0.0328772 2.61969 0.566003 3.15262L9.9082 12.4948L0.555637 21.8474C0.298322 22.1049 0.15625 22.4482 0.15625 22.8142C0.15625 23.1807 0.298322 23.524 0.555637 23.7817L1.37494 24.6006C1.63246 24.8581 1.97575 25 2.34201 25C2.70826 25 3.05176 24.8581 3.30907 24.6006L14.4448 13.4653C14.7027 13.207 14.8443 12.8621 14.8435 12.4954C14.8443 12.1273 14.7027 11.7826 14.4448 11.5245Z"
                      fill="black"
                      fillOpacity="0.5"
                    />
                  </svg>
                </div>
              </div>
            </div>
          )}

          <div
            className="shadow rounded-3 upi-payment-container"
            style={{ borderRadius: '20px' }}
          >
            <div className="upi-header">
              <span>Pay Via</span>
              <img
                src={upiHeaderIcon}
                alt="upi"
                style={{ width: '57px', height: '29px' }}
              />
              <div
                style={{
                  fontFamily: 'exo2',
                  fontSize: '12px',
                  fontWeight: '400',
                }}
              >
                Pay using UPI apps available in your phone.
              </div>
            </div>

            <div className="payment-apps-container">
              {allUPIApps.map((app) => (
                <div
                  className="payment-item"
                  key={app.id}
                  onClick={() => handleAppClick(app)}
                >
                  <div className="payment-box">
                    <div className="payment-icon-wrapper">
                      <img src={app.icon} alt={app.name} />
                    </div>
                    <span className="payment-app-name">{app.name}</span>
                  </div>
                  <svg
                    width="12"
                    height="24"
                    viewBox="0 0 15 25"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M14.4448 11.5245L3.31944 0.399387C3.06212 0.141869 2.71863 0 2.35237 0C1.98611 0 1.64262 0.141869 1.38531 0.399387L0.566003 1.21849C0.0328772 1.75222 0.0328772 2.61969 0.566003 3.15262L9.9082 12.4948L0.555637 21.8474C0.298322 22.1049 0.15625 22.4482 0.15625 22.8142C0.15625 23.1807 0.298322 23.524 0.555637 23.7817L1.37494 24.6006C1.63246 24.8581 1.97575 25 2.34201 25C2.70826 25 3.05176 24.8581 3.30907 24.6006L14.4448 13.4653C14.7027 13.207 14.8443 12.8621 14.8435 12.4954C14.8443 12.1273 14.7027 11.7826 14.4448 11.5245Z"
                      fill="black"
                      fillOpacity="0.5"
                    />
                  </svg>
                </div>
              ))}

              {!isIOS && (
                <div className="payment-item" onClick={handleOtherAppsClick}>
                  <div className="payment-box">
                    <div className="payment-icon-wrapper">
                      <img src={upiIcon} alt="upi" />
                    </div>
                    <span className="payment-app-name">Other</span>
                  </div>
                  <svg
                    width="12"
                    height="24"
                    viewBox="0 0 15 25"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M14.4448 11.5245L3.31944 0.399387C3.06212 0.141869 2.71863 0 2.35237 0C1.98611 0 1.64262 0.141869 1.38531 0.399387L0.566003 1.21849C0.0328772 1.75222 0.0328772 2.61969 0.566003 3.15262L9.9082 12.4948L0.555637 21.8474C0.298322 22.1049 0.15625 22.4482 0.15625 22.8142C0.15625 23.1807 0.298322 23.524 0.555637 23.7817L1.37494 24.6006C1.63246 24.8581 1.97575 25 2.34201 25C2.70826 25 3.05176 24.8581 3.30907 24.6006L14.4448 13.4653C14.7027 13.207 14.8443 12.8621 14.8435 12.4954C14.8443 12.1273 14.7027 11.7826 14.4448 11.5245Z"
                      fill="black"
                      fillOpacity="0.5"
                    />
                  </svg>
                </div>
              )}
            </div>
          </div>
        </div>
        {/* Timer Section */}
        <div className="timer-container">
          <div className="flex items-center justify-center gap-2">
            <span
              style={{
                fontFamily: 'exo2',
                fontSize: '16px',
                fontWeight: '400',
              }}
            >
              Complete your Purchase within
            </span>
          </div>
          <div className="text-center mt-1">
            <img
              src={clockIcon}
              alt="clock"
              style={{
                marginRight: '7px',
                height: '20px',
                width: '20px',
              }}
            />
            <span
              style={{
                fontFamily: 'exo2',
                fontSize: '15px',
                fontWeight: '700',
              }}
            >
              {formatTime(timeLeft)}
            </span>
          </div>
        </div>
      </div>
    </>
  );
};

export default UPIPayment;
