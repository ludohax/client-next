import type { HistoryEntry } from '@/lib/models';
import {
  getDateMonth,
  getHistoryAmountSign,
  getLastEightDigitsFromStr,
  getTime12H,
} from '../../../utils';
import { getGameAvatar } from './util/game';
import { Eye } from 'react-bootstrap-icons';

const WonCard = ({
  history,
  showEye,
}: {
  history: HistoryEntry;
  showEye?: boolean;
}) => {
  const { naration, createdAt, historyType, amount, gameCode, closingBalance } =
    history;
  return (
    <div className="px-1 py-2 border-bottom">
      <div className="d-flex align-items-stretch">
        <div
          className="d-flex flex-column align-items-start justify-content-center border-end "
          style={{ width: '80px' }}
        >
          <img
            src={getGameAvatar(history.gameTag)}
            alt="classic game"
            width={24}
          />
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
              <div className="d-flex align-items-center">
                <span
                  style={{ fontSize: '0.9rem', width: '220px' }}
                  className="fw-semibold text-capitalize text-start me-2 text-truncate"
                >
                  {naration?.split('|%|')[0].trim()}
                </span>
              </div>
              {naration?.split('|%|').length >= 2 && (
                <div
                  className="d-flex align-items-center"
                  style={{
                    fontSize: '0.8rem',
                    color: 'red',
                  }}
                >
                  {naration.split('|%|')[1].trim()}
                </div>
              )}
            </div>
            <div className="d-flex flex-row align-items-center gap-1 justify-content-center">
              {showEye && <Eye color="#FFCA37" size={20} />}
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
              {history.gameTag === 'tournament' ||
              history.gameCode === 'orderID' ? (
                <>
                  Order ID:{' '}
                  {getLastEightDigitsFromStr(history._id)?.toUpperCase()}
                </>
              ) : (
                <>Room Code: {gameCode?.toUpperCase() || 'N/A'}</>
              )}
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

export default WonCard;
