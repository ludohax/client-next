import type { HistoryEntry } from '@/lib/models';
import {
  getDateMonth,
  getHistoryAmountSign,
  getLastEightDigitsFromStr,
  getTime12H,
} from '../../../utils';
import { Eye } from 'react-bootstrap-icons';
const BuyHistoryIcon = '/media/icons/history/wallet.png';
const GiftIcon = '/media/icons/history/gift.png';

const BuyChipsCard = ({
  history,
  showEye = false,
}: {
  history: HistoryEntry;
  showEye?: boolean;
}) => {
  const { naration, closingBalance, createdAt, historyType, amount, utr, _id } =
    history;
  const isCashbackHistory = naration === 'Cashback Reward';
  const isKYCBonus = naration === 'KYC Bonus';

  return (
    <div className="px-1 py-2 border-bottom">
      <div className="d-flex align-items-stretch">
        <div
          className="d-flex flex-column align-items-start justify-content-center border-end "
          style={{ width: '80px' }}
        >
          {isCashbackHistory ? (
            <img src={GiftIcon} alt="Cashback History" width={24} />
          ) : isKYCBonus ? (
            <img src={GiftIcon} alt="KYC Bonus" width={24} />
          ) : (
            <img src={BuyHistoryIcon} alt="buy history" width={24} />
          )}
          <span style={{ fontSize: '0.8rem' }} className="text-start">
            {getDateMonth(createdAt)}
          </span>
          <span style={{ fontSize: '0.8rem' }} className="text-start">
            {getTime12H(createdAt)}
          </span>
        </div>
        <div className="d-flex flex-column align-items-stretch justify-content-center flex-1 w-100 px-2">
          <div className="d-flex align-items-stretch justify-content-between">
            <div className="d-flex flex-column">
              <span
                style={{ fontSize: '0.9rem' }}
                className="fw-semibold text-capitalize text-start"
              >
                {naration}
              </span>
            </div>
            <div className="d-flex flex-row align-items-center gap-1 justify-content-center">
              {showEye ? <Eye color="#FFCA37" size={20} /> : null}
              <span
                className="text-success text-end fw-bold my-1"
                style={{ fontSize: '0.8rem', minWidth: '40px' }}
              >
                {`${getHistoryAmountSign(historyType)} ${amount}`}
              </span>
            </div>
          </div>
          <div className="d-flex align-items-center justify-content-between">
            <span
              style={{ fontSize: '0.7rem' }}
              className="text-start text-capitalize"
            >
              UTR:{' '}
              {utr?.toUpperCase() || getLastEightDigitsFromStr(_id) || 'N/A'}
            </span>
            <span style={{ fontSize: '0.7rem' }} className="text-start">
              Closing Balance: {closingBalance}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BuyChipsCard;
