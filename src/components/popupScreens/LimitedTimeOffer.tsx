import { Offcanvas } from 'react-bootstrap';
import { useNavigate } from '@/lib/navigation';
const bonusBg = '/media/bonus_bg.webp';

const LimitedTimeOffer = ({
  show,
  onHide,
  placement = 'bottom',
}: {
  show: boolean;
  onHide: () => void;
  placement?: 'bottom' | 'top' | 'start' | 'end';
}) => {
  const navigate = useNavigate();

  const handleClaimReward = () => {
    onHide();
    navigate('/buy');
  };

  return (
    <Offcanvas
      show={show}
      onHide={onHide}
      placement={placement}
      className="p-0 d-flex justify-content-center align-items-center"
      style={{
        height: '100%',
        width: '100%',
        backgroundColor: 'transparent',
        border: 'none',
      }}
    >
      <Offcanvas.Body
        className="p-0 d-flex justify-content-center align-items-center"
        style={{
          overflow: 'hidden',
        }}
      >
        <div
          className="d-flex flex-column"
          style={{
            borderRadius: '8px',
            width: '100%',
            minWidth: '390px',
            margin: '10px',
            position: 'relative',
          }}
        >
          <div
            className="position-absolute lastWeek-close-btn"
            onClick={onHide}
          >
            <span
              style={{
                color: 'white',
                fontSize: '16px',
                lineHeight: 1,
              }}
            >
              ×
            </span>
          </div>

          <div
            className="text-center py-2"
            style={{
              backgroundColor: '#FACE01',
              borderTopLeftRadius: '8px',
              borderTopRightRadius: '8px',
              fontFamily: 'exo2',
              fontSize: '23px',
              fontWeight: '800',
              color: '#000',
            }}
          >
            LIMITED TIME OFFER
          </div>

          <div
            className="text-center px-4 position-relative overflow-hidden"
            style={{
              paddingTop: '10px',
              paddingBottom: '20px',
              borderBottomLeftRadius: '8px',
              borderBottomRightRadius: '8px',
              color: 'white',
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundImage: `url(${bonusBg})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                filter: 'brightness(1.5)',
                zIndex: 0,
              }}
            />
            <div
              className="mb-3"
              style={{
                position: 'relative',
                zIndex: 1,
                fontFamily: 'exo2',
                fontSize: '28px',
                fontWeight: '800',
              }}
            >
              Deposit and Get 50% <br />
              Extra Cash Upto ₹100
            </div>

            <div
              className="mb-3 px-2"
              style={{
                position: 'relative',
                zIndex: 1,
                background: 'linear-gradient(to bottom, #DE1C01, #780C00)',
                borderRadius: '8px',
                border: '2px solid #FACE01',
              }}
            >
              <div className="m-2">
                <span
                  style={{
                    fontFamily: 'exo2',
                    fontSize: '20px',
                    fontWeight: '800',
                    color: '#FFDB34',
                  }}
                >
                  COUPON CODE
                </span>
              </div>
              <div className="mb-4">
                <span
                  style={{
                    borderRadius: '8px',
                    padding: '5px 70px',
                    border: '2px solid #FACE01',
                    color: '#FFDB34',
                    fontFamily: 'exo2',
                    fontSize: '28px',
                    fontWeight: '800',
                    textTransform: 'uppercase',
                    background: 'linear-gradient(to right, #C61D00, #880C00)',
                  }}
                >
                  NEW50
                </span>
              </div>
            </div>
            <div
              className="mb-1"
              style={{
                position: 'relative',
                zIndex: 1,
                fontFamily: 'exo2',
                fontSize: '14px',
                fontWeight: '600',
                color: 'white',
              }}
            >
              <span>Promo Cash is 100% Usable. No Limits!</span>
            </div>

            <button
              className="w-100"
              style={{
                position: 'relative',
                zIndex: 1,
                height: '37px',
                backgroundColor: '#FACE01',
                border: 'none',
                borderRadius: '8px',
                fontFamily: 'Poppins',
                fontWeight: '700',
                color: '#000',
                fontSize: '18px',
                cursor: 'pointer',
              }}
              onClick={handleClaimReward}
            >
              Deposit & Claim Reward
            </button>
          </div>
        </div>
      </Offcanvas.Body>
    </Offcanvas>
  );
};

export default LimitedTimeOffer;
