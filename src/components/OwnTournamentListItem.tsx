import type { Tournament } from '@/lib/models';
import { useEffect, useState } from 'react';
import { useNavigate } from '@/lib/navigation';
import { Button } from 'react-bootstrap';
import { API_URL, getHeader } from '../utils';
const iconFirstPrize = '/media/icons/icon-first-prize.png';
const iconPrizePool = '/media/icons/icon-shield-star.png';
const iconWinInstant = '/media/icons/icon-win-instant.png';
const iconMedalColor = '/media/medal.svg';

const OwnTournamentListItem = ({
  tournamentData,
  socket: localScopeSocket,
}: {
  tournamentData: Tournament;
  socket: import('socket.io-client').Socket | null;
}) => {
  const [progressBarWidth, setProgressBarWidth] = useState('0%');
  const [dataTournament, setDataTournament] = useState<Tournament | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Calculate progress bar width
    const width =
      tournamentData?.nEntries && tournamentData?.maxEntries
        ? `${(tournamentData.nEntries / tournamentData.maxEntries) * 100}%`
        : '0%';
    setProgressBarWidth(width);
  }, [tournamentData?.nEntries, tournamentData?.maxEntries]);

  const handleReturnToGame = async () => {
    try {
      const response = await fetch(
        `${API_URL}/user/tournaments/${tournamentData._id}`,
        {
          method: 'GET',
          headers: getHeader(),
        },
      );

      const tournamentData2 = await response.json();

      navigate('/web-ludo', {
        state: {
          gameUrl: tournamentData2?.gameUrl,
          gameMode: 'webludo/tournament-automatch',
        },
      });
    } catch (error) {
      console.log('error : Handle return to Game', error);
    }
  };

  return (
    <div
      className={`tournament-list-item your-tournament-list-item ${
        tournamentData.isDisabled ? `item-disabled` : ''
      }`}
    >
      {tournamentData?.status == 'WON' ? (
        <img
          className="icon-medal"
          src={iconMedalColor}
          alt=""
          style={{ width: '40px', height: '40px' }}
        />
      ) : (
        ''
      )}

      {/* Link to tournament details */}

      {/* <Link
				to={
					!tournamentData?.isDisabled &&
					`/ludo-tournament/${tournamentData?.id}`
				}
				className="tournament-list-item-link"
			/> */}
      <div className="list-ls">
        <ul>
          <li>
            <span className="icon">
              <img src={iconFirstPrize} alt="" />
            </span>
            <div>
              <div className="heading firstprize">First Prize</div>
              <div className="amount firstprize">
                ₹{tournamentData.firstPrize || '0.00'}
              </div>
            </div>
          </li>
          <li>
            <span className="icon">
              <img src={iconPrizePool} alt="" />
            </span>
            <div>
              <div className="heading">Prize Pool</div>
              <div className="amount">
                ₹{tournamentData.prizePool || '0.00'}
              </div>
            </div>
          </li>
          {tournamentData?.hasOwnProperty('winInstant') && (
            <li>
              <span className="icon">
                <img src={iconWinInstant} alt="" />
              </span>
              <div>
                <div className="heading">Win Instant</div>
                <div className="amount">{tournamentData?.winInstant}</div>
              </div>
            </li>
          )}
          {tournamentData?.hasOwnProperty('assuredWinners') && (
            <li>
              <span className="icon">
                <img src={iconWinInstant} alt="" />
              </span>
              <div>
                <div className="heading">Assured Winners</div>
                <div className="amount">{tournamentData?.assuredWinners}</div>
              </div>
            </li>
          )}
        </ul>
      </div>
      <div className="list-rs">
        {/* Tournament Status */}
        <div
          className={`tournament-status ${
            tournamentData?.status == 'RUNNING'
              ? 'green'
              : tournamentData?.status == 'WON'
              ? 'blue'
              : tournamentData?.status === 'LIVE'
              ? 'red'
              : 'black'
          }`}
        >
          <span>Status:</span> {tournamentData?.status}
        </div>
        {/* Tournament entries progress */}
        <div className="tournament-entries">
          <div className="heading">Tournament Entries</div>
          <div className="progress-bar">
            <div
              className="progress-bar-fill"
              style={{ width: progressBarWidth }}
            ></div>
          </div>
          <div className="fill-amount">
            {tournamentData?.nEntries}/{tournamentData?.maxEntries} filled
          </div>
        </div>

        {/* Entry button */}
        <div className={`tournament-entry-button`}>
          {['RUNNING', 'LIVE'].includes(tournamentData?.status) && (
            <>
              {tournamentData?.status === 'RUNNING' && (
                <Button className="return-game" onClick={handleReturnToGame}>
                  Return to game
                </Button>
              )}
              <Button
                className="leader-board"
                onClick={() =>
                  navigate(`/ludo-tournament/${tournamentData?._id}`, {
                    state: { view: 'leaderboard' },
                  })
                }
              >
                View Leaderboard
              </Button>
            </>
          )}
          {(tournamentData?.status == 'WON' ||
            tournamentData?.status == 'ENDED') && (
            <Button
              className="leader-board"
              onClick={() =>
                navigate(`/ludo-tournament/${tournamentData?._id}`, {
                  state: { view: 'leaderboard' },
                })
              }
            >
              View Result
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default OwnTournamentListItem;
