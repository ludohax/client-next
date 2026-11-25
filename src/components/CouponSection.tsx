import type { Coupon } from '@/lib/models';
import { useState, useEffect, SetStateAction } from 'react';

const CouponSection = ({
  promoCodeList = [],
  selectedCoupon = null,
  onSelectCoupon,
  currentAmount = 0,
}: {
  promoCodeList?: Coupon[];
  selectedCoupon?: Coupon | null;
  onSelectCoupon: (coupon: Coupon) => void;
  currentAmount?: number;
}) => {
  const [eligibleCoupons, setEligibleCoupons] = useState<Coupon[]>([]);
  const [ineligibleCoupons, setIneligibleCoupons] = useState<Coupon[]>([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  useEffect(() => {
    if (!promoCodeList || promoCodeList.length === 0) return;

    const eligible: Coupon[] = [];
    const ineligible: Coupon[] = [];

    promoCodeList.forEach((promo) => {
      if (currentAmount >= (promo.minDepositAmount || 0)) {
        eligible.push(promo);
      } else {
        ineligible.push(promo);
      }
    });

    eligible.sort((a, b) => b.discountPercent - a.discountPercent);
    ineligible.sort((a, b) => a.minDepositAmount - b.minDepositAmount);

    setEligibleCoupons(eligible);
    setIneligibleCoupons(ineligible);
  }, [promoCodeList, currentAmount]);

  const allCoupons = [...eligibleCoupons, ...ineligibleCoupons];
  const totalSlides = allCoupons.length;

  const goToSlide = (index: SetStateAction<number>) => {
    setCurrentSlide(index);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    setTouchStart(touch.clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!touchStart) return;
    const touch = e.touches[0];
    setTouchEnd(touch.clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;

    if (isLeftSwipe) {
      setCurrentSlide((prev) => (prev + 1) % totalSlides);
    }
    if (isRightSwipe) {
      setCurrentSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
    }

    setTouchStart(null);
    setTouchEnd(null);
  };

  if (!promoCodeList || promoCodeList.length === 0) {
    return null;
  }

  return (
    <div className="mt-3" style={{ margin: '15px' }}>
      <div
        style={{
          position: 'relative',
          touchAction: 'pan-x',
          overflow: 'hidden',
          width: '100%',
          padding: '10px 0',
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div
          style={{
            display: 'flex',
            transform: `translateX(-${currentSlide * 100}%)`,
            transition: 'transform 0.3s ease-in-out',
          }}
        >
          {allCoupons.map((promo) => {
            const isEligible = currentAmount >= (promo.minDepositAmount || 0);
            const isSelected = selectedCoupon?.code === promo.code;

            return (
              <div
                key={promo.code}
                style={{
                  minWidth: '100%',
                  flexShrink: 0,
                  boxSizing: 'border-box',
                }}
              >
                <div
                  style={{
                    backgroundColor: 'white',
                    position: 'relative',
                    borderRadius: '12px',
                    overflow: 'hidden',
                    boxShadow: '0 2px 2.5px rgba(0,0,0,0.1)',
                  }}
                >
                  {/* Curved notches */}
                  <div
                    style={{
                      position: 'absolute',
                      left: '-8px',
                      top: '58%',
                      transform: 'translateY(-50%)',
                      width: '20px',
                      height: '20px',
                      backgroundColor: '#f5f5f5',
                      borderRadius: '50%',
                      zIndex: 1,
                    }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      right: '-8px',
                      top: '58%',
                      transform: 'translateY(-50%)',
                      width: '20px',
                      height: '20px',
                      backgroundColor: '#f5f5f5',
                      borderRadius: '50%',
                      zIndex: 1,
                    }}
                  />

                  {/* Top section */}
                  <div
                    style={{
                      padding: '16px 20px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      position: 'relative',
                    }}
                  >
                    <div>
                      <div
                        style={{
                          fontFamily: 'exo2',
                          fontSize: '14px',
                          fontWeight: '600',
                          marginBottom: '4px',
                          textAlign: 'start',
                        }}
                      >
                        {promo.code}
                      </div>
                      <div
                        style={{
                          fontFamily: 'Poppins',
                          fontSize: '10px',
                          fontWeight: '400',
                          color: '#000',
                        }}
                      >
                        {promo.minDepositAmount
                          ? `Deposit Min. ${promo.minDepositAmount}`
                          : '-'}
                      </div>
                    </div>
                    <div
                      style={{
                        fontFamily: 'exo2',
                        fontSize: '14px',
                        fontWeight: '600',
                      }}
                    >
                      {`Upto ${promo.discountPercent}% Bonus`}
                    </div>
                  </div>

                  {/* Dotted line */}
                  <div
                    style={{
                      height: '2px',
                      margin: '0 13px',
                      background:
                        'linear-gradient(to right, #ccc 50%, transparent 50%)',
                      backgroundSize: '8px 1px',
                      backgroundRepeat: 'repeat-x',
                    }}
                  />

                  {/* Bottom section */}
                  <div
                    style={{
                      padding: '10px 20px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <div
                      style={{
                        fontFamily: 'Poppins',
                        fontSize: '10px',
                        fontWeight: '400',
                        color: '#000',
                      }}
                    >
                      {promo.conditionText ||
                        (promo.isOneTimeUse
                          ? 'Applicable Once in 24 Hour(s)'
                          : 'Applicable Once in 24 Hour(s)')}
                    </div>

                    <button
                      onClick={() => onSelectCoupon(promo)}
                      disabled={!isEligible}
                      style={{
                        backgroundColor: isSelected ? '#ffffff' : '#ffca37',
                        color: isSelected ? '#FFBB00' : '#000',
                        padding: '6px 20px',
                        borderRadius: '20px',
                        border: isSelected ? '1px solid #FFBB00' : 'none',
                        fontWeight: 'bold',
                        cursor: isEligible ? 'pointer' : 'not-allowed',
                        fontSize: '12px',
                        opacity: isEligible ? '1' : '0.5',
                      }}
                    >
                      {isSelected ? 'APPLIED' : 'APPLY'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Slide Dots */}
      {totalSlides > 1 && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            marginTop: '15px',
            gap: '12px',
          }}
        >
          {allCoupons.map((_, index) => (
            <div
              key={`dot-${index}`}
              onClick={() => goToSlide(index)}
              style={{
                width: currentSlide === index ? '20px' : '8px',
                height: currentSlide === index ? '7px' : '8px',
                borderRadius: '20px',
                backgroundColor: currentSlide === index ? '#FFCA37' : '#d1d5db',
                cursor: 'pointer',
                transition: 'all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                transform: currentSlide === index ? 'scale(1.3)' : 'scale(1)',
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default CouponSection;
