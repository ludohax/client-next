import type { LeaderboardEntry } from '@/lib/models';
import RankBadge from './RankBadge';
import { formatPoints } from '../utils/formatters';

const StandardLeaderboard = ({
  data,
  yourRank,
  onInfoClick,
}: {
  data: LeaderboardEntry[];
  yourRank: LeaderboardEntry | null;
  onInfoClick: () => void;
}) => {
  return (
    <div className="leaderboard-tournament-table">
      <div className="live-leaderboard-table-header">
        <div className="live-header-row">
          <div className="live-header-cell">RANK</div>
          <div className="live-header-cell">NAME</div>
          <div className="live-header-cell">
            <div className="live-header-cell d-flex align-items-center justify-content-center">
              Points
              <span className="i-btn" onClick={onInfoClick}>
                <p>i</p>
              </span>
            </div>
          </div>
        </div>
      </div>
      <div className="leaderboard-table-content">
        {yourRank && (
          <div className="table-row your-rank">
            <div className="live-table-cell">
              <div className="center-flex">
                <RankBadge rank={yourRank.rank} />
              </div>
            </div>
            <div className="live-table-cell">You</div>
            <div className="live-table-cell">
              {formatPoints(yourRank.points)}
            </div>
          </div>
        )}

        {data.length > 0 ? (
          data.map((player) => (
            <div key={player.name} className="table-row">
              <div className="live-table-cell">
                <div className="center-flex">
                  <RankBadge rank={player.rank} />
                </div>
              </div>
              <div className="live-table-cell">{player.name}</div>
              <div className="live-table-cell">
                {formatPoints(player.points)}
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-3">No leaderboard data available</div>
        )}
      </div>
    </div>
  );
};

export default StandardLeaderboard;
