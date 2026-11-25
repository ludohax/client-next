import type { HistoryEntry } from '@/lib/models';
import { getDateMonth, getTime12H } from '../../../utils';
import { getGameAvatar } from './util/game';

const LostCard = ({ history }: { history: HistoryEntry }) => {
  const { naration, closingBalance, createdAt, historyType, amount, gameCode } =
    history;
  return (
    <div className="px-1 py-2  border-bottom">
      <div className="d-flex align-items-stretch">
        <div
          className="d-flex flex-column align-items-start justify-content-center border-end "
          style={{ width: '80px' }}
        >
          <img
            src={getGameAvatar(history.gameTag)}
            alt="cancel history"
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
                  style={{ fontSize: '0.9rem' }}
                  className="fw-semibold text-capitalize text-start me-2"
                >
                  {naration}
                </span>
              </div>
            </div>
            {/* <div className="d-flex flex-column align-items-end justify-content-center">
							<span
								className="text-danger text-end fw-bold my-1"
								style={{ fontSize: '0.8rem' }}
							>
								{`${getHistoryAmountSign(historyType)}${amount}`}
							</span>
						</div> */}
          </div>
          <div className="d-flex align-items-center justify-content-between">
            <span style={{ fontSize: '0.7rem' }} className="text-start">
              Room Code: {gameCode || 'NA'}
            </span>
            {/* <span style={{ fontSize: '0.7rem' }} className="text-start">
							Closing Balance: {closingBalance}
						</span> */}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LostCard;
