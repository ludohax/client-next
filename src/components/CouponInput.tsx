import type { CouponResult } from '@/lib/models';
import type { Coupon } from '@/lib/models';
import { useState, useEffect, SetStateAction } from 'react';

const CouponInput = ({
  onApplyCoupon,
  promoCodeList = [],
  currentAmount = 0,
  onShowError,
  selectedCoupon,
  appliedCouponFromInput,
}: {
  onApplyCoupon: (code: string | null) => Promise<CouponResult>;
  promoCodeList?: Coupon[];
  currentAmount?: number;
  onShowError: (message: string) => void;
  selectedCoupon: Coupon | null;
  appliedCouponFromInput: Coupon | null;
}) => {
  const [couponCode, setCouponCode] = useState('');
  const [apiResponse, setApiResponse] = useState<CouponResult | null>(null);
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    message: string;
  } | null>(null);
  const [isApplying, setIsApplying] = useState(false);

  useEffect(() => {
    if (appliedCouponFromInput) {
      setAppliedCoupon({
        code: appliedCouponFromInput.code,
        message: 'Applied!',
      });
      setCouponCode(appliedCouponFromInput.code);
      setApiResponse({ success: true, message: 'Applied!' });
    } else {
      if (selectedCoupon && selectedCoupon !== appliedCouponFromInput) {
        setAppliedCoupon(null);
        setCouponCode('');
        setApiResponse(null);
      } else if (!selectedCoupon && !appliedCouponFromInput) {
        setAppliedCoupon(null);
        setCouponCode('');
        setApiResponse(null);
      }
    }
  }, [appliedCouponFromInput, selectedCoupon]);

  const handleApply = async () => {
    if (!couponCode.trim() || isApplying) return;

    const trimmedCode = couponCode.trim().toUpperCase();

    const existingCoupon = promoCodeList.find(
      (promo) => promo.code.toUpperCase() === trimmedCode.toUpperCase(),
    );

    if (existingCoupon) {
      if (currentAmount < existingCoupon.minDepositAmount) {
        setApiResponse({
          success: false,
          message: `Min Deposit - ${existingCoupon.minDepositAmount}`,
        });
        return;
      }

      setIsApplying(true);
      try {
        const response = await onApplyCoupon(trimmedCode);
        setApiResponse(response);

        if (response.success) {
          setAppliedCoupon({
            code: trimmedCode,
            message: response.message || 'Applied!',
          });
        }
      } catch (error) {
        setApiResponse({
          success: false,
          message:
            (error instanceof Error && error.message) ||
            'Failed to apply coupon',
        });
      } finally {
        setIsApplying(false);
      }
    } else {
      if (currentAmount < 10) {
        setApiResponse({
          success: false,
          message: 'Min Deposit - 10',
        });
        return;
      }

      setIsApplying(true);
      try {
        const response = await onApplyCoupon(trimmedCode);
        setApiResponse(response);

        if (response.success) {
          setAppliedCoupon({
            code: trimmedCode,
            message: response.message || 'Applied!',
          });
        }
      } catch (error) {
        setApiResponse({
          success: false,
          message:
            (error instanceof Error && error.message) ||
            'Failed to apply coupon',
        });
      } finally {
        setIsApplying(false);
      }
    }
  };

  const handleRemove = () => {
    setAppliedCoupon(null);
    setApiResponse(null);
    setCouponCode('');
    onApplyCoupon(null);
  };

  const getBorderColor = () => {
    if (appliedCoupon) return '#28a745';
    if (apiResponse && !apiResponse.success) return '#dc3545';
    return '#E5E5E5';
  };

  const handleCouponInputChange = (e: {
    target: { value: SetStateAction<string> };
  }) => {
    setCouponCode(e.target.value);
    setApiResponse(null);
  };

  return (
    <div style={{ margin: '0 15px' }}>
      <div style={{ display: 'flex', alignItems: 'stretch', height: '50px' }}>
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            borderTop: `2px solid ${getBorderColor()}`,
            borderBottom: `2px solid ${getBorderColor()}`,
            borderLeft: `2px solid ${getBorderColor()}`,
            borderRight: 'none',
            borderRadius: '8px 0 0 8px',
            padding: '0 12px',
            position: 'relative',
            backgroundColor: '#fff',
          }}
        >
          <input
            type="text"
            placeholder="Enter Coupon Code"
            value={couponCode}
            onChange={handleCouponInputChange}
            disabled={isApplying || !!appliedCoupon}
            maxLength={15}
            style={{
              margin: '0',
              border: 'none',
              outline: 'none',
              padding: '0',
              fontFamily: 'exo2',
              fontSize: '16px',
              fontWeight: '600',
              color: '#000',
              backgroundColor: 'transparent',
              width: '100%',
              textTransform: 'uppercase',
            }}
          />
          {(appliedCoupon || (apiResponse && !apiResponse.success)) && (
            <div
              style={{
                position: 'absolute',
                bottom: '13px',
                right: '10px',
                fontSize: '12px',
                fontFamily: 'Poppins',
                color: appliedCoupon ? '#28a745' : '#dc3545',
                fontWeight: '500',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {appliedCoupon ? appliedCoupon.message : apiResponse?.message}
            </div>
          )}
        </div>

        <button
          onClick={appliedCoupon ? handleRemove : handleApply}
          disabled={isApplying || (!appliedCoupon && !couponCode.trim())}
          style={{
            padding: '0 20px',
            backgroundColor: appliedCoupon ? '#FF0000' : '#FFCA37',
            color: appliedCoupon ? '#FFFFFF' : '#000',
            borderTop: `2px solid ${appliedCoupon ? '#FF0000' : '#FFCA37'}`,
            borderBottom: `2px solid ${appliedCoupon ? '#FF0000' : '#FFCA37'}`,
            borderRight: `2px solid ${appliedCoupon ? '#FF0000' : '#FFCA37'}`,
            borderLeft: 'none',
            borderRadius: '0 8px 8px 0',
            fontWeight: '600',
            fontSize: '14px',
            fontFamily: 'Poppins',
            cursor: isApplying ? 'not-allowed' : 'pointer',
            minWidth: '80px',
            opacity:
              isApplying || (!appliedCoupon && !couponCode.trim()) ? 0.6 : 1,
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {isApplying ? 'WAIT...' : appliedCoupon ? 'REMOVE' : 'APPLY'}
        </button>
      </div>
    </div>
  );
};

export default CouponInput;
