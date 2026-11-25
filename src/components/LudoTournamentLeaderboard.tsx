import type { TournamentEntry, TournamentRanking } from '@/lib/models';
import type { Tournament } from '@/lib/models';
import React, { useState } from 'react';
import { Button, Table } from 'react-bootstrap';
import AVATARS from '../assets/avatars';
const iconMedalColor = '/media/icons/icon-medal-color.png';
const iconChevronDown = '/media/icons/icon-chevron-up.png';
const viewList = '/media/icons/icon-view-list.svg';
const sprinklesImg = '/media/sprinkles.png';
const sheildStar = '/media/icons/icon-shield-star.png';
const iconTotalPrizeWon = '/media/icons/icon-total-prize-won.png';

const LudoTournamentLeaderboard = ({
  leaderboardData,
  dataTournament,
  pageState,
  setPageState,
}: {
  leaderboardData: TournamentRanking;
  dataTournament: Tournament | null;
  pageState: string;
  setPageState: (page: string) => void;
}) => {
  const [visibleItems, setVisibleItems] = useState(10);

  const loadMore = () => {
    setVisibleItems((prevItems) =>
      Math.min(prevItems + 3, leaderboardData?.leaderboard?.length),
    );
  };

  const showMoreAvailable = visibleItems < leaderboardData?.leaderboard?.length;

  const calculateTotalPrizeWon = (yourEntries: TournamentEntry[]) => {
    let hasIphone16 = false;
    let totalAmount = 0;

    yourEntries?.forEach((entry) => {
      if (entry.won && entry.prizeReceived) {
        const prize = entry.prizeReceived;

        if (prize.toLowerCase().includes('iphone 16')) {
          hasIphone16 = true;
        } else {
          const numberMatch = prize.match(/^\d+$/);
          if (numberMatch) {
            totalAmount += Number(numberMatch[0]);
          }
        }
      }
    });

    if (hasIphone16 && totalAmount > 0) {
      return `iPhone 16 + ₹${totalAmount}`;
    } else if (totalAmount > 0) {
      return `₹${totalAmount}`;
    } else if (hasIphone16) {
      return 'iPhone 16';
    } else {
      return '₹0';
    }
  };

  return (
    <>
      {leaderboardData?.leaderboard?.length === 0 &&
      leaderboardData?.yourEntries?.length === 0 ? (
        <div className="no-data-found-content">
          <div className="no-data-found">
            <div className="icon">
              <img src={viewList} alt="" />
            </div>
            <div className="text">No Data Available</div>
            <div className="button">
              <Button
                className="gray-button"
                onClick={() => setPageState('details')}
              >
                Go Back
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <>
          {dataTournament?.status &&
            dataTournament?.status === 'ENDED' &&
            leaderboardData?.leaderboard?.length >= 3 &&
            leaderboardData?.leaderboard?.filter((item) => item.won).length >=
              3 && (
              <div className="tournament-top-three-winners">
                <div className="sprinkles">
                  <img src={sprinklesImg} alt="" />
                </div>
                <h1>
                  <span>
                    <img src={sheildStar} alt="" />
                  </span>{' '}
                  Top Winners!{' '}
                  <span>
                    <img src={sheildStar} alt="" />
                  </span>
                </h1>
                <div className="inner-content">
                  {leaderboardData?.leaderboard
                    ?.slice(0, 3)
                    ?.map((winner, index) => {
                      return (
                        <tr key={winner?._id} className="winner-card">
                          <td>{winner?.rank}</td>
                          <td>
                            {' '}
                            <img
                              src={AVATARS[winner.sImage || 'avatar-m-1']}
                              alt=""
                            />{' '}
                          </td>
                          <td className="username">
                            {winner.username
                              ? winner.username.length > 12
                                ? winner.username.slice(0, 12) + '...'
                                : winner.username
                              : '-'}
                          </td>
                          <td className="prize">
                            {winner?.prizeReceived
                              ? Number.isNaN(Number(winner?.prizeReceived))
                                ? winner?.prizeReceived
                                : '₹' +
                                  Number((+winner.prizeReceived)?.toFixed(2))
                              : '-'}
                          </td>
                        </tr>
                      );
                    })}
                </div>
              </div>
            )}
          <div
            className="tournament-leaderboard"
            style={{
              maxHeight:
                dataTournament?.status === 'ENDED' &&
                leaderboardData?.leaderboard?.length >= 3 &&
                leaderboardData?.leaderboard?.filter((item) => item.won)
                  .length >= 3
                  ? 'calc(100dvh - 516px)'
                  : 'calc(100dvh - 307px)',
              overflow: 'auto',
            }}
          >
            {leaderboardData?.yourEntries?.length > 1 &&
              dataTournament?.status === 'ENDED' &&
              leaderboardData?.yourEntries?.filter((item) => item.won).length >
                1 && (
                <div className="total-prize-won">
                  <img src={iconTotalPrizeWon} alt="" />
                  <div>
                    Total Prize Won:{' '}
                    <span>
                      {calculateTotalPrizeWon(leaderboardData?.yourEntries)}
                    </span>
                  </div>
                </div>
              )}
            <Table>
              <thead
                style={{ background: 'linear-gradient(90deg, #fb0, #fffbf1)' }}
              >
                <tr
                  className=""
                  style={{
                    background: 'linear-gradient(90deg, #fb0, #fffbf1)',
                  }}
                >
                  <th className="leaderboard-item-image bg-transparent">#</th>
                  <th className="leaderboard-item-id bg-transparent">Rank</th>
                  <th className="leaderboard-item-name bg-transparent">Name</th>
                  <th className="leaderboard-item-score bg-transparent">
                    Score
                  </th>
                  {dataTournament?.status &&
                    dataTournament?.status === 'ENDED' && (
                      <th className="leaderboard-item-prize bg-transparent">
                        Prize
                      </th>
                    )}
                </tr>
              </thead>
              <tbody>
                {leaderboardData?.yourEntries?.map(
                  (item, index: React.Key | null | undefined) => {
                    return (
                      <tr
                        key={index}
                        className="leaderboard-item hightlight-color"
                      >
                        <td className="leaderboard-item-image">
                          <img
                            src={AVATARS[item.sImage || 'avatar-m-1']}
                            alt=""
                          />
                        </td>
                        <td className="leaderboard-item-id">
                          {item.rank ?? '-'}
                          {item.won ? (
                            <img
                              src={iconMedalColor}
                              className="won-medal"
                              alt="icon-medal-color"
                            />
                          ) : (
                            ''
                          )}
                        </td>
                        <td className="leaderboard-item-name name-you">
                          You {''}
                          {item.entryNumber > 1 ? (
                            <span
                              style={{
                                color: 'red',
                                fontWeight: 400,
                                fontSize: '14px',
                              }}
                            >
                              (E{item.entryNumber})
                            </span>
                          ) : (
                            ''
                          )}
                        </td>
                        <td className="leaderboard-item-score">
                          {item.score ?? '-'}
                        </td>
                        {dataTournament?.status &&
                          dataTournament?.status === 'ENDED' && (
                            <td className="leaderboard-item-prize">
                              {item?.prizeReceived
                                ? Number.isNaN(Number(item?.prizeReceived))
                                  ? item?.prizeReceived
                                  : '₹' +
                                    Number((+item.prizeReceived)?.toFixed(2))
                                : '-'}
                            </td>
                          )}
                      </tr>
                    );
                  },
                )}
                {leaderboardData?.leaderboard
                  ?.slice(0, visibleItems)
                  .map((item, index: React.Key | null | undefined) => {
                    return (
                      <tr key={index} className="leaderboard-item">
                        <td className="leaderboard-item-image">
                          <img
                            src={AVATARS[item.sImage || 'avatar-m-1']}
                            alt=""
                          />
                        </td>
                        <td className="leaderboard-item-id">
                          {item.rank ?? '-'}
                          {item.won ? (
                            <img
                              src={iconMedalColor}
                              className="won-medal"
                              alt="icon-medal-color"
                            />
                          ) : (
                            ''
                          )}
                        </td>
                        <td className="leaderboard-item-name">
                          {item.username
                            ? item.username.length > 10
                              ? item.username.slice(0, 10) + '...'
                              : item.username
                            : '-'}{' '}
                          {item.entryNumber > 1 ? (
                            <span
                              style={{
                                color: 'red',
                                fontWeight: 400,
                                fontSize: '14px',
                              }}
                            >
                              (E{item.entryNumber})
                            </span>
                          ) : (
                            ''
                          )}
                        </td>
                        <td className="leaderboard-item-score">
                          {item.score ?? '-'}
                        </td>
                        {dataTournament?.status &&
                          dataTournament?.status === 'ENDED' && (
                            <td className="leaderboard-item-prize">
                              {item?.prizeReceived
                                ? Number.isNaN(Number(item?.prizeReceived))
                                  ? item?.prizeReceived
                                  : '₹' +
                                    Number((+item.prizeReceived)?.toFixed(2))
                                : '-'}
                            </td>
                          )}
                      </tr>
                    );
                  })}
              </tbody>
            </Table>
            {showMoreAvailable && (
              <div className="down-arrow" onClick={loadMore}>
                <img src={iconChevronDown} alt="icon-chevron-down" />
              </div>
            )}
          </div>
        </>
      )}
    </>
  );
};

export default LudoTournamentLeaderboard;
