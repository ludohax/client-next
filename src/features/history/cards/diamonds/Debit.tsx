import type { HistoryEntry } from '@/lib/models';
import {
  getDateMonth,
  getHistoryAmountSign,
  getTime12H,
  getLastEightDigitsFromStr,
} from '../../../../utils';
const DiamondIcon = '/media/icons/diamond-icon.webp';

const LostCard = ({
  history,
  showWinnerScreenShoot,
}: {
  history: HistoryEntry;
  showWinnerScreenShoot?: (url: string) => void;
}) => {
  const {
    naration,
    diamondsBalance,
    createdAt,
    historyType,
    diamondsDelta,
    gameCode,
  } = history;
  return (
    <div className="px-1 py-2  border-bottom">
      <div className="d-flex align-items-stretch">
        <div
          className="d-flex flex-column align-items-start justify-content-center border-end "
          style={{ width: '80px' }}
        >
          <img src={DiamondIcon} alt="classic game history" width={24} />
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
            <div className="d-flex flex-column align-items-end justify-content-center">
              <span
                className="text-danger text-end fw-bold my-1"
                style={{ fontSize: '0.8rem' }}
              >
                {`${getHistoryAmountSign(historyType)} ${diamondsDelta}`}
              </span>
            </div>
          </div>
          <div className="d-flex align-items-center justify-content-between">
            <span
              style={{ fontSize: '0.7rem' }}
              className="text-start text-capitalize"
            >
              {history.gameTag === 'diamond-purchase'
                ? `order ID: ${getLastEightDigitsFromStr(
                    history.uniqueId.split('-')[0],
                  )?.toUpperCase()}`
                : `
							Room Code: ${gameCode?.toUpperCase() || 'N/A'}
                      `}
            </span>
            <span style={{ fontSize: '0.7rem' }} className="text-start">
              Closing Balance: {diamondsBalance}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LostCard;
