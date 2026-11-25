import type { HistoryEntry } from '@/lib/models';
import { Badge, Button } from 'react-bootstrap';
import { Eye } from 'react-bootstrap-icons';
import {
  getDateMonth,
  getHistoryAmountSign,
  getHistoryBadgeBG,
  getLastEightDigitsFromStr,
  getTime12H,
  getWithdrawalStatus,
} from '../../../utils';
const ReverseImage = '/media/icons/history/reverse.png';
const TDSImage = '/media/icons/history/tds.png';

const WithdrawalCards = ({
  history,
  showWithdrawlInfo,
}: {
  history: HistoryEntry;
  showWithdrawlInfo: (id: string) => void;
}) => {
  const {
    createdAt,
    amount,
    withdrawalStatus,
    naration,
    historyType,
    utr,
    closingBalance,
    uniqueId,
    _id,
    extra,
  } = history;

  const isDepositConvert = naration
    .toLowerCase()
    .includes('Converted To Deposit Chips'.toLowerCase());
  const TDS_HISTORY_NARATIONS = ['TDS Deduction'];
  const isTDSHistory = TDS_HISTORY_NARATIONS.includes(naration);
  const isWithdrawalHistory = !isDepositConvert && !isTDSHistory;

  return (
    <div
      className="px-1 py-2 border-bottom"
      onClick={() =>
        !isDepositConvert && !isTDSHistory && showWithdrawlInfo(history._id)
      }
    >
      <div className="d-flex align-items-stretch">
        <div
          className="d-flex flex-column align-items-start justify-content-center border-end "
          style={{ width: '80px' }}
        >
          {isTDSHistory && (
            <img src={TDSImage} alt="tds deduction" width={24} />
          )}
          {isDepositConvert ? (
            <img src={ReverseImage} alt="reverse history" width={24} />
          ) : (
            <Badge
              className="text-capitalize mb-1"
              style={{ fontSize: '0.7rem', marginLeft: '-4px' }}
              pill
              bg={getHistoryBadgeBG(withdrawalStatus)}
            >
              {getWithdrawalStatus({ withdrawalStatus, extra })}
            </Badge>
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
              <div className="d-flex align-items-center">
                <span
                  style={{ fontSize: '0.9rem' }}
                  className="fw-semibold text-capitalize text-start me-2"
                >
                  {naration}
                </span>
                {isWithdrawalHistory && (
                  <>
                    <Button
                      className="d-flex align-items-center justify-content-center rounded-circle"
                      style={{
                        backgroundColor: '#FFCA37',
                        border: 'none',
                        background: 'transparent',
                        boxShadow: 'none',
                      }}
                      size="sm"
                    ></Button>
                  </>
                )}
              </div>
            </div>
            <div className="d-flex flex-row align-items-center gap-1 justify-content-center">
              {isWithdrawalHistory && (
                <Eye
                  color="#FFCA37"
                  size={20}
                  onClick={(e) => {
                    e.stopPropagation();
                    showWithdrawlInfo(history._id);
                  }}
                />
              )}
              <span
                className="text-danger text-end fw-bold my-1"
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

export default WithdrawalCards;
