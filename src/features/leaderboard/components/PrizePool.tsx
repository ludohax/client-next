import React from 'react';
import LoadingSpinner from '../../../components/LoadingSpinner';
import RankBadge from './RankBadge';
import { formatCurrency } from '../utils/formatters';
const iPhoneImg = '/media/leaderBoard/iphone.svg';
const AirPodsImg = '/media/leaderBoard/airpods.svg';

const PRIZE_ICONS: Record<string, string> = {
  'iPhone 16': iPhoneImg,
  'AirPods 4': AirPodsImg,
};

const PrizePool = ({
  prizes,
  totalPrize,
  loading,
  onInfoClick,
}: {
  prizes: { rank: string | number; prize: string | number }[];
  totalPrize: number;
  loading: boolean;
  onInfoClick: () => void;
}) => {
  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center py-4">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="leaderboard-prize-pool">
      <div className="prize-pool-header-row">
        <div className="prize-pool-rank">RANK</div>
        <div className="prize-pool-prize d-flex align-items-center justify-content-center">
          PRIZE
          <span className="i-btn" onClick={onInfoClick}>
            <p>i</p>
          </span>
        </div>
      </div>

      <div className="leaderboard-prize-header">
        <div>Total Prize Pool</div>
        <div className="leaderboard-prize-total">
          {formatCurrency(totalPrize)}
        </div>
      </div>

      <div className="prize-pool-content">
        {prizes.length > 0 ? (
          prizes.map((prize, index: React.Key | null | undefined) => {
            const prizeImage = PRIZE_ICONS[prize.prize];
            return (
              <div key={index} className="prize-pool-row">
                <div className="prize-pool-cell text-start">
                  {typeof prize.rank === 'number' ||
                  (!prize.rank.includes('-') && !isNaN(Number(prize.rank))) ? (
                    <RankBadge rank={Number(prize.rank)} />
                  ) : (
                    <span className="rank-text">{prize.rank}</span>
                  )}
                </div>

                <div className="prize-pool-cell text-center d-flex align-items-center gap-1">
                  {prizeImage ? (
                    <>
                      <img
                        src={prizeImage}
                        alt={String(prize.prize)}
                        style={{ width: 25, height: 'auto' }}
                      />
                      <span>{prize.prize}</span>
                    </>
                  ) : (
                    formatCurrency(prize.prize)
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-center py-3">No prize pool data available</div>
        )}
      </div>
    </div>
  );
};

export default PrizePool;
