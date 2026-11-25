import type { BankAccount } from '@/lib/models';
import React, { useEffect, useContext, useState, useMemo } from 'react';
import { UserContext } from '../../hook/User';
const upi_icon = '/media/withdraw/upi_icon.png';
const imps_icon = '/media/withdraw/imps_icon.png';
const tron_icon = '/media/withdraw/tron_icon.webp';
const edit_icon = '/media/withdraw/edit_icon.png';
const linkIcon = '/media/withdraw/link_icon.png';
//const upi_option_icon = '/media/withdraw/upi_option_icon.png';
const imps_option_icon = '/media/withdraw/imps_option_icon.png';
const crypto_option_icons = '/media/withdraw/crypto_options.webp';

const MIN_AMOUNT = 200;

const MethodOption = ({
  id,
  type,
  isSelected,
  onChange,
  label,
  value,
  onEdit,
  disabled = false,
}: {
  id: string;
  type: string;
  isSelected: boolean;
  onChange: (value: string) => void;
  label: string;
  value?: string;
  onEdit: () => void;
  disabled?: boolean;
}) => {
  const logoConfig: Record<
    string,
    {
      src: string;
      width: string | number;
      height: string | number;
      marginLeft?: string | number;
    }
  > = {
    UPI: { src: upi_icon, width: 53, height: 28, marginLeft: 32 },
    IMPS: { src: imps_icon, width: 73, height: 28, marginLeft: 15 },
    CRYPTO: { src: tron_icon, width: 71, height: 33, marginLeft: 15 },
  };

  const { src, width, height, marginLeft } = logoConfig[type] || {};

  return (
    <div
      className={`method-option ${isSelected ? 'selected-method' : ''} ${
        disabled ? 'disabled-method' : ''
      }`}
      style={{ opacity: disabled ? 0.5 : 1, marginBottom: 12 }}
    >
      <input
        type="radio"
        id={id}
        name="withdrawal-method"
        checked={isSelected}
        onChange={disabled ? undefined : () => onChange(type)}
        disabled={disabled}
        style={{ accentColor: '#FFCA37' }}
      />
      <label
        htmlFor={id}
        className="method-label"
        style={{
          maxHeight: '60px',
          cursor: disabled ? 'not-allowed' : 'pointer',
          width: '100%',
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <div
          className="left-section"
          style={{ display: 'flex', alignItems: 'center' }}
        >
          <div
            className="custom-radio"
            style={{
              width: 22,
              height: 22,
              borderRadius: '50%',
              marginRight: 12,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {isSelected && !disabled && (
              <div
                className="radio-dot"
                style={{
                  width: 12,
                  height: 12,
                  background: '#FFCA37',
                  borderRadius: '50%',
                }}
              ></div>
            )}
          </div>
          <div className="method-details">
            {src && (
              <img
                src={src}
                alt={type}
                style={{ width: `${width}px`, height: `${height}px` }}
              />
            )}
          </div>
        </div>
        <div
          className="method-info"
          style={{
            marginLeft: marginLeft,
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'start',
          }}
        >
          <span className="method-name">{label}</span>
          <span className="method-value">{value}</span>
        </div>
        <div
          className="edit-icon"
          onClick={disabled ? undefined : onEdit}
          style={{
            marginLeft: 'auto',
            cursor: disabled ? 'not-allowed' : 'pointer',
          }}
        >
          <img
            src={edit_icon}
            alt="edit"
            style={{ width: '24px', height: '24px' }}
          />
        </div>
      </label>
    </div>
  );
};

const LinkButton = ({
  type,
  disabled,
  onClick,
  icon,
  optionIcon,
  iconSize,
  optionIconSize,
  altText,
  logoClass,
}: {
  type: string;
  disabled: boolean;
  onClick: () => void;
  icon: string;
  optionIcon: string;
  iconSize: React.CSSProperties;
  optionIconSize: React.CSSProperties;
  altText: string;
  logoClass: string;
}) => (
  <div className="payment-option" style={{ opacity: disabled ? 0.5 : 1 }}>
    <div className="option-logo">
      <span className={logoClass}>
        <img src={icon} alt={altText} style={iconSize} />
      </span>
      <img src={optionIcon} alt={`${altText} Options`} style={optionIconSize} />
    </div>
    <button
      className="btn link-button"
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      style={{
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.7 : 1,
      }}
    >
      LINK
    </button>
  </div>
);

const WithdrawalForm = ({
  withdrawAmount,
  setWithdrawAmount,
  selectedMethod,
  setSelectedMethod,
  hasLinkedUpi,
  hasLinkedBank,
  hasLinkedTron,
  linkedUpi,
  linkedBankAccount,
  linkedTronAddress,
  onUpiLinkClick,
  onBankLinkClick,
  onTronLinkClick,
  onWithdraw,
  loading,
  disableUpi = false,
  disableBank = false,
  disableTron = false,
}: {
  withdrawAmount: string;
  setWithdrawAmount: (amount: string) => void;
  selectedMethod: string;
  setSelectedMethod: (method: string) => void;
  hasLinkedUpi: boolean;
  hasLinkedBank: boolean;
  hasLinkedTron: boolean;
  linkedUpi: string;
  linkedBankAccount: BankAccount | null;
  linkedTronAddress: string;
  onUpiLinkClick: () => void;
  onBankLinkClick: () => void;
  onTronLinkClick: () => void;
  onWithdraw: (amount: number) => void;
  loading: boolean;
  disableUpi?: boolean;
  disableBank?: boolean;
  disableTron?: boolean;
}) => {
  const { userInCtx } = useContext(UserContext);
  const [amountError, setAmountError] = useState('');

  const isUpiAvailable = hasLinkedUpi && !disableUpi;
  const isBankAvailable = hasLinkedBank && !disableBank;

  useEffect(() => {
    if (selectedMethod === 'upi' && !isUpiAvailable) {
      setSelectedMethod('');
    }
    if (selectedMethod === 'bank' && !isBankAvailable) {
      setSelectedMethod('');
    }
  }, [isUpiAvailable, isBankAvailable, selectedMethod, setSelectedMethod]);

  const paymentOptions = useMemo(
    () =>
      [
        hasLinkedTron && {
          id: 'tron-linked',
          type: 'linked',
          method: 'tron',
          disabled: disableTron,
          priority: disableTron ? 1 : 0,
          component: (
            <MethodOption
              key="tron-method"
              id="tron-method"
              type="CRYPTO"
              isSelected={selectedMethod === 'crypto'}
              onChange={() => setSelectedMethod('crypto')}
              label="USDT Address:"
              value={linkedTronAddress}
              onEdit={onTronLinkClick}
              disabled={disableTron}
            />
          ),
        },
        !hasLinkedTron && {
          id: 'tron-link',
          type: 'link',
          method: 'tron',
          disabled: disableTron,
          priority: disableTron ? 1 : 0,
          component: (
            <LinkButton
              key="tron-link"
              type="tron"
              disabled={disableTron}
              onClick={onTronLinkClick}
              icon={tron_icon}
              optionIcon={crypto_option_icons}
              iconSize={{ height: '33px', width: '71px' }}
              optionIconSize={{ height: '23px' }}
              altText="IMPS"
              logoClass="imps-logo"
            />
          ),
        },
        // Bank Options
        hasLinkedBank && {
          id: 'bank-linked',
          type: 'linked',
          method: 'bank',
          disabled: disableBank,
          priority: disableBank ? 1 : 0,
          component: (
            <MethodOption
              key="bank-method"
              id="bank-method"
              type="IMPS"
              isSelected={selectedMethod === 'bank'}
              onChange={() => {
                setSelectedMethod('bank');
              }}
              label="Account No."
              value={linkedBankAccount?.accountNumber}
              onEdit={onBankLinkClick}
              disabled={disableBank}
            />
          ),
        },
        !hasLinkedBank && {
          id: 'bank-link',
          type: 'link',
          method: 'bank',
          disabled: disableBank,
          priority: disableBank ? 1 : 0,
          component: (
            <LinkButton
              key="bank-link"
              type="bank"
              disabled={disableBank}
              onClick={onBankLinkClick}
              icon={imps_icon}
              optionIcon={imps_option_icon}
              iconSize={{ width: '75px', height: '27px' }}
              optionIconSize={{ width: '72px', height: '21px' }}
              altText="IMPS"
              logoClass="imps-logo"
            />
          ),
        },
      ]
        .filter((option) => !!option)
        .sort((a, b) => a.priority - b.priority),
    [
      hasLinkedUpi,
      hasLinkedBank,
      disableUpi,
      disableBank,
      selectedMethod,
      linkedUpi,
      linkedBankAccount?.accountNumber,
      onUpiLinkClick,
      onBankLinkClick,
      setSelectedMethod,
    ],
  );

  const validateAmount = (value: string) => {
    if (!value) return true;
    const numValue = parseInt(value);

    const MAX_AMOUNT =
      userInCtx?.levelDetails?.privileges?.withdraw?.perTransactionLimit ||
      2000;
    const winningBalance = Number(userInCtx?.winningBalance);

    if (winningBalance < MIN_AMOUNT) {
      setAmountError(`Min. ₹${MIN_AMOUNT}`);
      return false;
    }
    if (numValue < MIN_AMOUNT) {
      setAmountError(`Min. ₹${MIN_AMOUNT}`);
      return false;
    }
    const effectiveMaxAmount =
      winningBalance < MAX_AMOUNT ? winningBalance : MAX_AMOUNT;
    if (numValue > effectiveMaxAmount) {
      setAmountError(`Max. ₹${effectiveMaxAmount}`);
      return false;
    }
    setAmountError('');
    return true;
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.slice(0, 6);
    if (Number.isNaN(Number(value))) return;
    setWithdrawAmount(value);
    validateAmount(value);
  };

  const handleWithdraw = () => {
    const numericAmount = Number(withdrawAmount);
    onWithdraw(numericAmount);
  };

  const isWithdrawDisabled = () => {
    const basicConditions =
      !withdrawAmount ||
      !selectedMethod ||
      Number(withdrawAmount) < MIN_AMOUNT ||
      Number(withdrawAmount) > Number(userInCtx?.winningBalance) ||
      amountError;
    const methodConditions =
      (selectedMethod === 'upi' && (!linkedUpi || disableUpi)) ||
      (selectedMethod === 'bank' && (!linkedBankAccount || disableBank)) ||
      (selectedMethod === 'crypto' && (!linkedTronAddress || disableTron));
    return loading || basicConditions || methodConditions;
  };

  // Special case: both disabled and not linked
  if (
    !hasLinkedUpi &&
    !hasLinkedBank &&
    !hasLinkedTron &&
    disableUpi &&
    disableBank &&
    disableTron
  ) {
    return (
      <div className="withdrawal-form">
        <div className="mt-4 mb-4 d-flex justify-content-center align-items-center">
          <img
            src={linkIcon}
            alt="link"
            style={{ width: '70px', height: '70px' }}
          />
        </div>
        <div
          style={{
            fontSize: '15px',
            fontFamily: 'Poppins',
            textAlign: 'center',
            color: '#888',
            padding: '20px 0px',
          }}
        >
          Currently, withdrawal via UPI, Bank and Crypto is not available.
          <br />
          Please try again later.
        </div>
      </div>
    );
  }

  return (
    <div className="withdrawal-form">
      {!hasLinkedUpi && !hasLinkedBank && !hasLinkedTron ? (
        <>
          <div className="mt-4 mb-4 d-flex justify-content-center align-items-center">
            <img
              src={linkIcon}
              alt="link"
              style={{ width: '70px', height: '70px' }}
            />
          </div>
          <div
            style={{
              fontSize: '14px',
              fontFamily: 'Poppins',
              textAlign: 'center',
            }}
          >
            Link Your USDT Address for Withdrawals.
          </div>
        </>
      ) : (
        <>
          <div className="withdrawal-header">
            <div className="winning-balance-label">Winning Balance</div>
            <div className="winning-balance-value">
              ₹{userInCtx?.winningBalance}
            </div>
          </div>

          <div
            className="position-relative amount-input"
            style={{
              border:
                withdrawAmount && amountError
                  ? '1px solid red'
                  : '2px solid #B4B4B4',
            }}
          >
            <label
              style={{
                fontSize: '20px',
                fontFamily: 'exo2',
                marginLeft: '0px',
                fontWeight: '400',
              }}
            >
              ₹
            </label>
            <input
              style={{ fontSize: '20px', padding: '8px 0px' }}
              type="tel"
              placeholder="Enter Amount"
              value={withdrawAmount}
              onChange={handleAmountChange}
              min={MIN_AMOUNT}
              max="100000"
            />
            {withdrawAmount && amountError && (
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
        </>
      )}

      {paymentOptions.length > 0 && (
        <div style={{ marginTop: 16 }}>
          {paymentOptions.map((option) => option.component)}
        </div>
      )}

      <div className="withdraw-button-container">
        <button
          className="withdraw-button btn"
          style={{
            width: '100%',
            backgroundColor: '#FFCA37',
            color: 'black',
            opacity: isWithdrawDisabled() ? 0.6 : 1,
          }}
          onClick={handleWithdraw}
          disabled={!!isWithdrawDisabled()}
        >
          {loading ? 'Processing...' : 'Withdraw'}
        </button>
      </div>
    </div>
  );
};

export default React.memo(WithdrawalForm);
