import type { Customer, BankAccount } from '@/lib/models';
import { useState, useContext, useEffect, SetStateAction } from 'react';
import { toast } from 'react-toastify';
import { API_URL, assertSession, getHeader } from '../../utils';
import registerLocation from './geolocation';
import { SiteStatusContext } from '../../hook/SiteStatus';

// Component imports
import WithdrawalHeader from '../../components/withdraw/WithdrawalHeader';
import WithdrawalForm from '../../components/withdraw/WithdrawalForm';
import ConvertSection from '../../components/withdraw/ConvertSection';
import BankLinkModal from '../../components/withdraw/BankLinkModal';
import WithdrawalConfirmPopup from '../../components/withdraw/WithdrawalConfirmPopup';
import WithdrawalStatusPopup from '../../components/withdraw/WithdrawalStatusPopup';
import UnderMaintenancePopup from '../../components/popupScreens/UnderMaintenancePopup';
import ErrorPopup from '../../components/popupScreens/ErrorPopup';
import TronLinkModal from '../../components/withdraw/TronLinkModal';
import BonusCard from '../../components/BonusCard';

const LAST_USED_METHOD_KEY = 'lastUsedWithdrawalMethod';

const getLastUsedMethod = () => {
  try {
    return localStorage.getItem(LAST_USED_METHOD_KEY);
  } catch (error) {
    console.warn('Failed to read from localStorage:', error);
    return null;
  }
};

const setLastUsedMethod = (method: string) => {
  try {
    if (method) {
      localStorage.setItem(LAST_USED_METHOD_KEY, method);
    }
  } catch (error) {
    console.warn('Failed to write to localStorage:', error);
  }
};

function WithdrawalSteps({
  userData,
  withdrawableChips,
  linkedUpi,
  linkedBankAccount,
  linkedTronAddress,
  refreshData,
}: {
  userData: Customer;
  withdrawableChips: number;
  linkedUpi: string;
  linkedBankAccount: BankAccount | null;
  linkedTronAddress: string;
  refreshData: () => void;
}) {
  const { siteStatus } = useContext(SiteStatusContext);
  const isUPIEnabled = Boolean(siteStatus?.isUPIEnabled);
  const isBankEnabled = Boolean(siteStatus?.isBankEnabled);
  const [loading, setLoading] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [selectedMethod, setSelectedMethod] = useState('');

  // Modal visibility states
  const [showUpiLinkModal, setShowUpiLinkModal] = useState(false);
  const [showBankLinkModal, setShowBankLinkModal] = useState(false);
  const [showTronLinkModal, setShowTronLinkModal] = useState(false);

  const hasLinkedUpi = Boolean(linkedUpi);
  const hasLinkedBank = Boolean(linkedBankAccount);
  const hasLinkedTron = Boolean(linkedTronAddress);

  const disableUpi = !isUPIEnabled && !userData.isTestAccount;
  const disableBank = !isBankEnabled && !userData.isTestAccount;
  const isUpiAvailable = hasLinkedUpi && !disableUpi;
  const isBankAvailable = hasLinkedBank && !disableBank;

  const [showConfirmPopup, setShowConfirmPopup] = useState(false);
  const [tdsAmount, setTdsAmount] = useState(0);
  const [cryptoTokenAmount, setCryptoTokenAmount] = useState<number | null>(
    null,
  );
  const [cryptoFeeDeducted, setCryptoFeeDeducted] = useState<number | null>(
    null,
  );

  // Status popup states
  const [showStatusPopup, setShowStatusPopup] = useState(false);
  const [withdrawalStatus, setWithdrawalStatus] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [limitType, setLimitType] = useState('');
  const [showMaintenancePopup, setShowMaintenancePopup] = useState(false);

  const [statusTitle, setStatusTitle] = useState('');

  const [bankLinkError, setBankLinkError] = useState('');
  const [upiLinkError, setUpiLinkError] = useState('');
  const [tronLinkError, setTronLinkError] = useState('');

  const [showErrorPopup, setShowErrorPopup] = useState(false);
  const [errorPopupMessage, setErrorPopupMessage] = useState('');
  const showError = (message: SetStateAction<string>) => {
    setErrorPopupMessage(message);
    setShowErrorPopup(true);
  };

  useEffect(() => {
    if (selectedMethod) return;

    const lastUsedMethod = getLastUsedMethod();

    if (lastUsedMethod === 'upi' && isUpiAvailable) {
      setSelectedMethod('upi');
    } else if (lastUsedMethod === 'bank' && isBankAvailable) {
      setSelectedMethod('bank');
    }
  }, [
    hasLinkedUpi,
    hasLinkedBank,
    isUPIEnabled,
    userData.isTestAccount,
    selectedMethod,
  ]);

  const handleWithdrawClick = async () => {
    if (!selectedMethod) {
      setErrorPopupMessage('Please select a withdrawal method');
      setShowErrorPopup(true);
      return;
    }

    try {
      setLoading(true);
      registerLocation();

      const response = await fetch(`${API_URL}/user/presell-validate`, {
        method: 'POST',
        mode: 'cors',
        headers: getHeader(),
        body: JSON.stringify({ amount: parseInt(withdrawAmount) }),
      });

      const result = await response.json();
      assertSession(result);

      if (result.success) {
        const tdsValue = result.data.tdsDeducted || 0;
        const { cryptoTokenAmount, cryptoFeeDeducted } = result.data;
        setCryptoTokenAmount(cryptoTokenAmount);
        setCryptoFeeDeducted(cryptoFeeDeducted);
        setTdsAmount(tdsValue);
        setShowConfirmPopup(true);
      } else if (result.code === 'MAINTENANCE') {
        setShowMaintenancePopup(true);
      } else {
        setWithdrawalStatus('limit');
        setStatusTitle(result.title || 'Limit Exceeded');
        setErrorMessage(
          result.message || 'Withdrawals are limited. Please try again later.',
        );
        setShowStatusPopup(true);
      }
    } catch (error) {
      toast.error('Failed to validate withdrawal');
      setWithdrawalStatus('failed');
      setStatusTitle('Error');
      setErrorMessage(
        error instanceof Error ? error.message : 'Something went wrong',
      );
      setShowStatusPopup(true);
    } finally {
      setLoading(false);
    }
  };

  // Form submission handlers
  const handleUpiLink = async (upiId: string) => {
    try {
      setUpiLinkError('');
      setLoading(true);
      registerLocation();

      const response = await fetch(`${API_URL}/user/update-vpa`, {
        method: 'PATCH',
        mode: 'cors',
        headers: getHeader(),
        body: JSON.stringify({ vpa: upiId }),
      });

      const responseBody = await response.json();
      assertSession(responseBody);

      if (responseBody.err) {
        setUpiLinkError(responseBody.err);
        throw new Error(responseBody.err);
      } else {
        // toast.success('UPI linked successfully!');
        refreshData();
        setShowUpiLinkModal(false);
        setSelectedMethod('upi');
      }
    } catch (error) {
      if (error instanceof Error) {
        setUpiLinkError(error.message);
        // toast.error(error.message);
        // showError(error.message);
      } else {
        setUpiLinkError('Something Went Wrong');
        // toast.error('Something Went Wrong');
        // showError('Something Went Wrong');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleBankLink = async (accountData: BankAccount) => {
    const { accountNumber, ifsc, accountType } = accountData;

    try {
      setBankLinkError('');
      setLoading(true);
      registerLocation();

      const response = await fetch(`${API_URL}/user/link-bank`, {
        method: 'POST',
        mode: 'cors',
        headers: getHeader(),
        body: JSON.stringify({
          accountNumber,
          ifsc: ifsc.toUpperCase(),
          accountType,
        }),
      });

      const responseBody = await response.json();
      assertSession(responseBody);

      if (responseBody.err) {
        setBankLinkError(responseBody.err);
        throw new Error(responseBody.err);
      } else {
        refreshData();
        setShowBankLinkModal(false);
        setSelectedMethod('bank');
      }
    } catch (error) {
      if (error instanceof Error) {
        setBankLinkError(error.message);
      } else {
        setBankLinkError('Something Went Wrong');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleTronLink = async (accountData: { tronAddress: string }) => {
    const { tronAddress } = accountData;

    try {
      setBankLinkError('');
      setLoading(true);
      registerLocation();

      const response = await fetch(`${API_URL}/user/link-tron`, {
        method: 'POST',
        mode: 'cors',
        headers: getHeader(),
        body: JSON.stringify({ address: tronAddress }),
      });

      const responseBody = await response.json();
      assertSession(responseBody);

      if (responseBody.err) {
        setBankLinkError(responseBody.err);
        throw new Error(responseBody.err);
      } else {
        refreshData();
        setShowBankLinkModal(false);
        setSelectedMethod('bank');
      }
    } catch (error) {
      if (error instanceof Error) {
        setBankLinkError(error.message);
      } else {
        setBankLinkError('Something Went Wrong');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleWithdraw = async () => {
    const numericAmount = Number(withdrawAmount);

    if (!selectedMethod) {
      // toast.error('Please select a withdrawal method');
      setErrorPopupMessage('Please select a withdrawal method');
      setShowErrorPopup(true);
      return;
    }

    try {
      setLoading(true);
      registerLocation();

      const endpointUrl = `${API_URL}/user/sell`;

      // Construct request body based on selected method
      let requestBody = {};

      if (selectedMethod === 'upi') {
        if (!linkedUpi) {
          // toast.error('UPI ID is required for withdrawal.');
          setErrorPopupMessage('UPI ID is required for withdrawal.');
          setShowErrorPopup(true);
          setLoading(false);
          return;
        }

        requestBody = {
          paymentMethod: 'UPI',
          upiID: linkedUpi,
          amount: numericAmount,
        };
      } else if (selectedMethod === 'bank') {
        if (!linkedBankAccount?.accountNumber || !linkedBankAccount?.ifsc) {
          // toast.error('Bank account number and IFSC code are required.');
          setErrorPopupMessage(
            'Bank account number and IFSC code are required.',
          );
          setShowErrorPopup(true);
          setLoading(false);
          return;
        }

        requestBody = {
          paymentMethod: 'BANK',
          accountNumber: linkedBankAccount.accountNumber,
          ifsc: linkedBankAccount.ifsc,
          amount: numericAmount,
        };
      } else if (selectedMethod === 'crypto') {
        requestBody = {
          paymentMethod: 'CRYPTO',
          amount: numericAmount,
        };
      }

      const response = await fetch(endpointUrl, {
        method: 'POST',
        mode: 'cors',
        headers: getHeader(),
        body: JSON.stringify(requestBody),
      });

      const responseBody = await response.json();
      assertSession(responseBody);

      if (responseBody.success === false) {
        switch (responseBody.code) {
          case 'MAINTENANCE':
            setShowConfirmPopup(false);
            setShowMaintenancePopup(true);
            break;
          case 'WITHDRAW_FAILED':
            setStatusTitle(responseBody.title || 'Withdrawal Failed');
            setErrorMessage(
              responseBody.message ||
                'Something went wrong with your withdrawal request. Please try again later.',
            );
            setWithdrawalStatus('failed');
            setShowConfirmPopup(false);
            setShowStatusPopup(true);
            //refreshData();
            break;
          default:
            setErrorMessage(
              responseBody.message || 'An unexpected error occurred.',
            );
            setErrorPopupMessage(
              responseBody.message || 'An unexpected error occurred.',
            );
            setShowConfirmPopup(false);
            setShowErrorPopup(true);
            break;
        }
      } else {
        setLastUsedMethod(selectedMethod);
        setWithdrawalStatus('success');
        setStatusTitle(responseBody.title || 'Withdrawal Successful');
        setShowConfirmPopup(false);
        setShowStatusPopup(true);
        setWithdrawAmount('');
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Something went wrong',
      );
      setErrorPopupMessage(
        error instanceof Error ? error.message : 'Something went wrong',
      );
      setShowErrorPopup(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="p-3">
        <BonusCard text="Withdraw Above ₹5,000 with No Network Fee!!" />
      </div>
      <div className="withdraw-steps-container shadow rounded-3 m-3">
        {showMaintenancePopup && (
          <UnderMaintenancePopup
            message="Withdrawals are currently stopped due to banking issues. Please Try Again after sometime."
            onClose={() => setShowMaintenancePopup(false)}
          />
        )}

        <WithdrawalHeader />

        <div className="withdraw-content">
          <WithdrawalForm
            withdrawAmount={withdrawAmount}
            setWithdrawAmount={setWithdrawAmount}
            selectedMethod={selectedMethod}
            setSelectedMethod={setSelectedMethod}
            hasLinkedUpi={hasLinkedUpi}
            hasLinkedBank={hasLinkedBank}
            hasLinkedTron={hasLinkedTron}
            linkedUpi={linkedUpi}
            linkedBankAccount={linkedBankAccount}
            linkedTronAddress={linkedTronAddress}
            onUpiLinkClick={() => setShowUpiLinkModal(true)}
            onBankLinkClick={() => setShowBankLinkModal(true)}
            onTronLinkClick={() => setShowTronLinkModal(true)}
            disableUpi={disableUpi}
            disableBank={disableBank}
            onWithdraw={handleWithdrawClick}
            loading={loading}
          />
        </div>
      </div>
      <ConvertSection />

      {showBankLinkModal && (
        <BankLinkModal
          loading={loading}
          onClose={() => {
            setShowBankLinkModal(false);
            setBankLinkError('');
          }}
          onSubmit={handleBankLink}
          errorMessage={bankLinkError}
          linkedBankAccount={linkedBankAccount}
        />
      )}
      {showTronLinkModal && (
        <TronLinkModal
          loading={loading}
          onClose={() => {
            setShowTronLinkModal(false);
            setTronLinkError('');
          }}
          onSubmit={handleTronLink}
          errorMessage={tronLinkError}
          linkedTronAddress={linkedTronAddress}
        />
      )}

      {/* Confirmation Popup */}
      <WithdrawalConfirmPopup
        show={showConfirmPopup}
        onClose={() => setShowConfirmPopup(false)}
        onConfirm={() => {
          handleWithdraw();
        }}
        amount={parseInt(withdrawAmount) || 0}
        paymentMethod={selectedMethod}
        loading={loading}
        cryptoFeeDeducted={cryptoFeeDeducted ?? 0}
        cryptoTokenAmount={cryptoTokenAmount ?? 0}
      />

      {/* Status Popup */}
      <WithdrawalStatusPopup
        show={showStatusPopup}
        onClose={() => {
          refreshData();
          setShowStatusPopup(false);
        }}
        status={withdrawalStatus}
        errorMessage={errorMessage}
        statusTitle={statusTitle}
      />

      {/* ErrorPopup component */}
      <ErrorPopup
        show={showErrorPopup}
        onClose={() => setShowErrorPopup(false)}
        errorMessage={errorPopupMessage}
      />
    </div>
  );
}

export default WithdrawalSteps;
