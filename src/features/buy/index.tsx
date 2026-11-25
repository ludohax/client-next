import { useContext, useEffect, useState } from 'react';
import { useNavigate } from '@/lib/navigation';
import { UserContext } from '../../hook/User';
import { API_URL, assertSession, getHeader } from '../../utils';
//import PGAdd from './PGAdd';
import PGForm from './PGForm';
import { SiteStatusContext } from '../../hook/SiteStatus';

import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorPopup from '../../components/popupScreens/ErrorPopup';

export default function Buy({}: {}) {
  const navigate = useNavigate();
  const { updateUser } = useContext(UserContext);
  const [orderToken, setOrderToken] = useState('');
  // const [playAudio, setPlayAudio] = useState(false);
  const [loading, setLoading] = useState(false);
  const { fetchSiteStatus } = useContext(SiteStatusContext);
  const [errorPopupMessage, setErrorPopupMessage] = useState('');
  const [showErrorPopup, setShowErrorPopup] = useState(false);

  useEffect(() => {
    fetchSiteStatus();
  }, [fetchSiteStatus]);

  const fetchMe = async () => {
    if (!localStorage.getItem('id')) {
      return;
    }
    try {
      const response = await fetch(`${API_URL}/user/me`, {
        mode: 'cors',
        headers: getHeader(),
      });
      const responseBody = await response.json();
      assertSession(responseBody);
      updateUser(responseBody);
    } catch (e) {
      if (e instanceof Error) {
        // toast.error(e.message);
        setErrorPopupMessage(e.message);
        setShowErrorPopup(true);
      } else {
        // toast.error('Something Went Wrong');
        setErrorPopupMessage('Something Went Wrong');
        setShowErrorPopup(true);
      }
    }
  };

  useEffect(() => {
    let isMounted = true;
    window.scrollTo(0, 0);
    if (isMounted) {
      fetchMe();
    }
    return () => {
      isMounted = false;
    };
  }, []);

  const fetchPGSuccessResponse = async (data: unknown) => {
    try {
      const response = await fetch(`${API_URL}/user/buy-pg/verify`, {
        method: 'POST',
        mode: 'cors',
        headers: getHeader(),
        body: JSON.stringify(data),
      });
      const responseBody = await response.json();
      assertSession(responseBody);
      if (responseBody.success) {
        // toast.success(responseBody.message || 'Successfully Added Chips');
        await fetchMe();
        navigate('/history?filter=wallet');
      } else {
        // toast.error(responseBody.err || 'Something went wrong');
        setErrorPopupMessage(responseBody.err || 'Something went wrong');
        setShowErrorPopup(true);
      }
      setLoading(false);
    } catch (e) {
      if (e instanceof Error) {
        // toast.error(e.message);
        setErrorPopupMessage(e.message);
        setShowErrorPopup(true);
      } else {
        // toast.error('Something Went Wrong');
        setErrorPopupMessage('Something Went Wrong');
        setShowErrorPopup(true);
      }
    }
  };

  const fetchPGErrorResponse = async (data: unknown) => {
    try {
      const response = await fetch(`${API_URL}/user/buy-pg/verify`, {
        method: 'POST',
        mode: 'cors',
        headers: getHeader(),
        body: JSON.stringify(data),
      });
      const responseBody = await response.json();
      assertSession(responseBody);
      setLoading(false);
      if (responseBody.err) {
        throw new Error(responseBody.err);
      }
      throw new Error('Something went wrong!!');
    } catch (e) {
      if (e instanceof Error) {
        // toast.error(e.message);
        setErrorPopupMessage(e.message);
        setShowErrorPopup(true);
      } else {
        // toast.error('Something Went Wrong');
        setErrorPopupMessage('Something Went Wrong');
        setShowErrorPopup(true);
      }
    }
  };

  const cbs = async (data: unknown) => {
    setOrderToken('');
    fetchPGSuccessResponse(data);
  };
  const cbf = async (data: unknown) => {
    setOrderToken('');
    fetchPGErrorResponse(data);
  };

  if (loading && orderToken) {
    return <LoadingSpinner />;
  }

  return (
    <>
      {/* {orderToken ? (
				<PGAdd paymentSessionId={orderToken} cbs={cbs} cbf={cbf} />
			) : (
				<PGForm
					loading={loading}
					setLoading={setLoading}
					setOrderToken={setOrderToken}
					orderToken={orderToken}
				/>
			)} */}
      <PGForm
        loading={loading}
        setLoading={setLoading}
        setOrderToken={setOrderToken}
        orderToken={orderToken}
      />
      <ErrorPopup
        errorMessage={errorPopupMessage}
        show={showErrorPopup}
        onClose={() => setShowErrorPopup(false)}
      />
    </>
  );
}
