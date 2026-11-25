import { guest } from '@/session/customer';
import type { Customer, BankAccount } from '@/lib/models';
import { useEffect, useState, useContext } from 'react';
import { useNavigate } from '@/lib/navigation';
import { API_URL, assertSession, getHeader } from '../../utils';
import WithdrawalSteps from './WithdrawalSteps';
import HeaderSection from '../../components/HeaderSection';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorPopup from '../../components/popupScreens/ErrorPopup';
import { SiteStatusContext } from '../../hook/SiteStatus';

function SellChips() {
  const navigate = useNavigate();
  const { fetchSiteStatus } = useContext(SiteStatusContext);
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState<Customer | null>(null);
  const [withdrawableChips, setWithdrawableChips] = useState(0);
  const [linkedUpi, setLinkedUpi] = useState<string | null>(null);
  const [linkedBankAccount, setLinkedBankAccount] =
    useState<BankAccount | null>(null);
  const [linkedTronAddress, setLinkedTronAddress] = useState<string | null>(
    null,
  );
  const [errorPopupMessage, setErrorPopupMessage] = useState('');
  const [showErrorPopup, setShowErrorPopup] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!localStorage.getItem('id')) {
      navigate('/login');
      return;
    }
    fetchSiteStatus();
    fetchData();
  }, [navigate, fetchSiteStatus]);

  const getMe = async () => {
    try {
      const response = await fetch(`${API_URL}/user/me`, {
        mode: 'cors',
        headers: getHeader(),
      });

      const responseBody = await response.json();
      assertSession(responseBody);
      setUserData(responseBody);
      setWithdrawableChips(Number(responseBody?.wallet2) || 0);

      if (responseBody?.lastUsedUpiIdForWithdraw) {
        setLinkedUpi(responseBody?.lastUsedUpiIdForWithdraw);
      }
      return responseBody;
    } catch (error) {
      if (error instanceof Error) {
        setErrorPopupMessage(error.message);
        setShowErrorPopup(true);
      } else {
        setErrorPopupMessage('Something Went Wrong');
        setShowErrorPopup(true);
      }
      throw error;
    }
  };

  const fetchLinkedAccounts = async () => {
    try {
      // Fetch linked bank account
      const [bankResponse, tronResponse] = await Promise.all([
        fetch(`${API_URL}/user/linked-account`, {
          mode: 'cors',
          headers: getHeader(),
        }),
        fetch(`${API_URL}/user/linked-tron`, {
          mode: 'cors',
          headers: getHeader(),
        }),
      ]);
      if (bankResponse.status === 404) {
        setLinkedBankAccount(null);
      }
      const [bankResponseBody, tronResponseBody] = await Promise.all([
        bankResponse.json(),
        tronResponse.json(),
      ]);
      assertSession(bankResponseBody);

      if (bankResponseBody.accountNumber) {
        setLinkedBankAccount(bankResponseBody);
      }
      if (tronResponseBody?.data?.address) {
        setLinkedTronAddress(tronResponseBody.data.address);
      }
    } catch (error) {
      if (error instanceof Error) {
        setErrorPopupMessage(error.message);
        setShowErrorPopup(true);
      } else {
        setErrorPopupMessage('Something Went Wrong');
        setShowErrorPopup(true);
      }
      throw error;
    }
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      await Promise.all([getMe(), fetchLinkedAccounts()]);
    } catch (error) {
      setErrorPopupMessage('Failed to refresh data');
      setShowErrorPopup(true);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <>
      <HeaderSection
        title="Withdrawal"
        amount={true}
        showBackButton={true}
        backUrl="/wallet"
        showLogo={false}
        showPlayIcon={false}
        showSupportIcon={false}
      />

      <div className="withdrawal-container">
        {/* Location Access Popup */}
        <WithdrawalSteps
          userData={userData ?? guest}
          withdrawableChips={withdrawableChips}
          linkedUpi={linkedUpi || ''}
          linkedBankAccount={linkedBankAccount}
          linkedTronAddress={linkedTronAddress || ''}
          refreshData={fetchData}
        />
      </div>
      <ErrorPopup
        errorMessage={errorPopupMessage}
        show={showErrorPopup}
        onClose={() => setShowErrorPopup(false)}
      />
    </>
  );
}

export default SellChips;
