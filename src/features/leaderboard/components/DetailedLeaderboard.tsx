import type { LeaderboardEntry } from '@/lib/models';
import RankBadge from './RankBadge';
import { formatPoints, formatCurrency } from '../utils/formatters';

const DetailedLeaderboard = ({
  data,
  yourRank,
}: {
  data: LeaderboardEntry[];
  yourRank: LeaderboardEntry | null;
}) => {
  return (
    <div className="leaderboard-referral-table shadow">
      <div className="completed-leaderboard-table-header">
        <div className="completed-header-row">
          <div className="header-row">
            <div className="header-cell">#</div>
            <div className="header-cell">Name</div>
            <div className="header-cell">Points</div>
            <div className="header-cell">WON</div>
          </div>
        </div>
      </div>

      <div className="leaderboard-table-content">
        {yourRank && (
          <div className="table-row your-rank">
            <div className="table-cell">
              <RankBadge rank={yourRank.rank} />
            </div>
            <div className="table-cell">You</div>
            <div className="table-cell">{formatPoints(yourRank.points)}</div>
            <div className="table-cell">{formatCurrency(yourRank.prize)}</div>
          </div>
        )}

        {data.length > 0 ? (
          data.map((player) => (
            <div key={`${player.rank}-${player.name}`} className="table-row">
              <div className="table-cell">
                <RankBadge rank={player.rank} />
              </div>
              <div className="table-cell">{player.name}</div>
              <div className="table-cell">{formatPoints(player.points)}</div>
              <div className="table-cell">{formatCurrency(player.prize)}</div>
            </div>
          ))
        ) : (
          <div className="text-center py-3">No leaderboard data available</div>
        )}
      </div>
    </div>
  );
};

export default DetailedLeaderboard;
