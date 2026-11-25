import type { LeaderboardEntry } from '@/lib/models';
import { Row, Col } from 'react-bootstrap';
import AVATARS from '../../../assets/avatars';
import { formatCurrency } from '../utils/formatters';
const cardBGIcon = '/media/card-bg.webp';
const firstIcon = '/media/leaderBoard/first.png';
const secondIcon = '/media/leaderBoard/second.png';
const thirdIcon = '/media/leaderBoard/third.png';

const TopWinners = ({ winners }: { winners: LeaderboardEntry[] }) => {
  if (winners.length === 0) {
    return (
      <div className="text-center my-3">No winners found for this week</div>
    );
  }

  const firstPlace = winners[0] || {};
  const secondPlace = winners[1] || {};
  const thirdPlace = winners[2] || {};

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return firstIcon;
      case 2:
        return secondIcon;
      case 3:
        return thirdIcon;
      default:
        return firstIcon;
    }
  };

  return (
    <div>
      <hr className="mt-0 mb-0" />
      <div className="leaderboard-winners">
        <div
          className="leaderboard-winners-card my-3"
          style={{ backgroundImage: `url(${cardBGIcon})` }}
        >
          {firstPlace.name && (
            <div className="text-center">
              <div className="winner-avatar position-relative d-inline-block mb-2">
                <div className="leaderboard-avatar-circle">
                  <img
                    src={AVATARS[firstPlace.avatar] || AVATARS['avatar-m-1']}
                    alt={firstPlace.name}
                    className="leaderboard-avatar-img"
                  />
                  <div className="leaderboard-position-badge">
                    <img
                      src={getRankIcon(firstPlace.rank)}
                      alt={String(firstPlace.rank)}
                    />
                  </div>
                </div>
              </div>
              <div className="leaderboard-winner-name">{firstPlace.name}</div>
              <div className="leaderboard-winner-prize">
                {formatCurrency(firstPlace.prize)}
              </div>
            </div>
          )}

          <Row
            className="text-center"
            style={{
              marginTop: secondPlace.name && thirdPlace.name ? '-25px' : '0',
            }}
          >
            <Col xs={5} className="pe-4">
              {secondPlace.name && (
                <>
                  <div className="winner-avatar position-relative d-inline-block mb-2">
                    <div className="leaderboard-avatar-circle">
                      <img
                        src={
                          AVATARS[secondPlace.avatar] || AVATARS['avatar-m-2']
                        }
                        alt={secondPlace.name}
                        className="leaderboard-avatar-img"
                      />
                      <div className="leaderboard-position-badge">
                        <img
                          src={getRankIcon(secondPlace.rank)}
                          alt={String(secondPlace.rank)}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="leaderboard-winner-name">
                    {secondPlace.name}
                  </div>
                  <div className="leaderboard-winner-prize">
                    {formatCurrency(secondPlace.prize)}
                  </div>
                </>
              )}
            </Col>
            <Col xs={5} className="offset-2 ps-4">
              {thirdPlace.name && (
                <>
                  <div className="winner-avatar position-relative d-inline-block mb-2">
                    <div className="leaderboard-avatar-circle">
                      <img
                        src={
                          AVATARS[thirdPlace.avatar] || AVATARS['avatar-m-3']
                        }
                        alt={thirdPlace.name}
                        className="leaderboard-avatar-img"
                      />
                      <div className="leaderboard-position-badge">
                        <img
                          src={getRankIcon(thirdPlace.rank)}
                          alt={String(thirdPlace.rank)}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="leaderboard-winner-name">
                    {thirdPlace.name}
                  </div>
                  <div className="leaderboard-winner-prize">
                    {formatCurrency(thirdPlace.prize)}
                  </div>
                </>
              )}
            </Col>
          </Row>
        </div>
      </div>
    </div>
  );
};

export default TopWinners;
