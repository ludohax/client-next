import type { Tournament } from '@/lib/models';
import { useEffect, useState } from 'react';
import { Link } from '@/lib/navigation';
import { Button } from 'react-bootstrap';
const iconFirstPrize = '/media/icons/icon-first-prize.png';
const iconPrizePool = '/media/icons/icon-shield-star.png';
const iconWinInstant = '/media/icons/icon-win-instant.png';

const TournamentListItem = ({
  tournamentData,
  socket,
}: {
  tournamentData: Tournament;
  socket: import('socket.io-client').Socket | null;
}) => {
  const [timeString, setTimeString] = useState('');
  const [isFull, setIsFull] = useState(false);
  const [progressBarWidth, setProgressBarWidth] = useState('0%');

  //  * Tournament Closing Time Timer
  // useEffect(() => {
  //     const closingTime = tournamentData?.closingTime;

  //     if (closingTime) {
  //         const updateTime = () => {
  //             try {
  //                 const remainingTime = checkRemainingTime(closingTime);
  //                 const newTimeString = secondsToTimeString(remainingTime);
  //                 setTimeString(newTimeString);
  //             } catch (error) {
  //                 console.error('Error updating time:', error);
  //             }
  //         };

  //         updateTime();
  //         const timer = setInterval(updateTime, 1000);

  //         return () => clearInterval(timer);
  //     }
  // }, [tournamentData]);

  //  * Check if Tournament is Full or Disabled
  // useEffect(() => {
  //     const currentTime = new Date();
  //     const tournamentStartTime = new Date(tournamentData.startTime);

  //     // Convert tournament start time to IST
  //     const istOffset = 5.5 * 60 * 1000; // IST is UTC+5:30
  //     const tournamentStartTimeIST = new Date(tournamentStartTime.getTime() + istOffset);

  //     const isTournamentStarted = currentTime >= tournamentStartTimeIST;

  // }, [tournamentData, isFull]);

  useEffect(() => {
    const width =
      tournamentData?.nEntries && tournamentData?.maxEntries
        ? (tournamentData.nEntries / tournamentData.maxEntries) * 100
        : 0;

    if (width > 80) setTimeString('Closing Soon');
    setProgressBarWidth(`${width}%`);
    setIsFull(tournamentData.nEntries >= tournamentData.maxEntries);
  }, [tournamentData?.nEntries, tournamentData?.maxEntries]);

  return (
    <>
      <div className={`tournament-list-item`}>
        {/* Link to tournament details */}
        <Link
          to={`/ludo-tournament/${tournamentData?._id}`}
          className="tournament-list-item-link"
        />

        <div className="list-ls">
          <ul>
            <li>
              <span className="icon">
                <img src={iconFirstPrize} alt="" />
              </span>
              <div>
                <div className="heading firstprize">First Prize</div>
                <div className="amount firstprize">
                  ₹{tournamentData?.firstPrize || '0.00'}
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
                  ₹{tournamentData?.prizePool || '0.00'}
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
                  <div className="amount">
                    ₹{tournamentData?.winInstant || '0.00'}
                  </div>
                </div>
              </li>
            )}
            <li>
              <span className="icon">
                <img src={iconWinInstant} alt="" />
              </span>
              <div>
                <div className="heading">Assured Winners</div>
                <div className="amount">
                  {tournamentData?.assuredWinners || '0.00'}
                </div>
              </div>
            </li>
          </ul>
        </div>
        <div className="list-rs">
          {/* Timer display */}
          <div className="timer">{timeString || ''}</div>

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
            <Button>
              Enter For{' '}
              {tournamentData?.isFree ? 'Free' : '₹' + tournamentData?.entryFee}
            </Button>
          </div>

          {tournamentData?.entryFeeMultiplier && (
            <div className="tournament-entry-multiplier">
              <span>{tournamentData?.entryFeeMultiplier}</span>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default TournamentListItem;
