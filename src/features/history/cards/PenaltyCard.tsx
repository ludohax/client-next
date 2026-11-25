import type { HistoryEntry } from '@/lib/models';
import {
  getDateMonth,
  getHistoryAmountSign,
  getTime12H,
  getLastEightDigitsFromStr,
} from '../../../utils';
const PenaltyHistoryIcon = '/media/icons/history/penalty.png';

const PenaltyCard = ({ history }: { history: HistoryEntry }) => {
  const { createdAt, naration, historyType, amount, gameCode, closingBalance } =
    history;
  return (
    <div className="px-1 py-2 border-bottom">
      <div className="d-flex align-items-stretch">
        <div
          className="d-flex flex-column align-items-start justify-content-center border-end "
          style={{ width: '80px' }}
        >
          <img src={PenaltyHistoryIcon} alt="penalty history" width={24} />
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
            <div className="d-flex flex-column align-items-end justify-content-center">
              <span
                className="text-danger text-end fw-bold my-1"
                style={{ fontSize: '0.8rem' }}
              >
                {`${getHistoryAmountSign(historyType)} ${amount}`}
              </span>
            </div>
          </div>
          <div className="d-flex align-items-center justify-content-between">
            {gameCode !== '-' ? (
              <span
                style={{ fontSize: '0.7rem' }}
                className="text-start text-capitalize"
              >
                Room Code: {gameCode?.toUpperCase()}
              </span>
            ) : (
              <span
                style={{ fontSize: '0.7rem' }}
                className="text-start text-capitalize"
              >
                order ID:{' '}
                {getLastEightDigitsFromStr(history._id)?.toUpperCase()}
              </span>
            )}
            <span style={{ fontSize: '0.7rem' }} className="text-start">
              Closing Balance: {closingBalance}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PenaltyCard;
