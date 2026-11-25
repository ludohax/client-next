import type { HistoryEntry } from '@/lib/models';
import {
  getDateMonth,
  getHistoryAmountSign,
  getLastEightDigitsFromStr,
  getTime12H,
} from '../../../utils';
const SpinNWinHistoryIcon = '/media/icons/history/spinNwin.png';

const SpiNWinCard = ({ history }: { history: HistoryEntry }) => {
  const { createdAt, _id, naration, historyType, amount, closingBalance } =
    history;
  return (
    <div className="px-1 py-2 border-bottom">
      <div className="d-flex align-items-stretch">
        <div
          className="d-flex flex-column align-items-start justify-content-center border-end "
          style={{ width: '80px' }}
        >
          <img src={SpinNWinHistoryIcon} alt="spin n win" width={24} />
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
                className="text-success text-end fw-bold my-1"
                style={{ fontSize: '0.8rem' }}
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
              Order ID: {getLastEightDigitsFromStr(_id)?.toUpperCase()}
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

export default SpiNWinCard;
