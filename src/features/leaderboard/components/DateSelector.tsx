import type { Week } from '@/lib/models';
import { useRef } from 'react';
import useLeaderboardTimer from '../hooks/useLeaderboardTimer';

const DateSelector = ({
  weeks,
  selectedWeek,
  onSelectWeek,
}: {
  weeks: Week[];
  selectedWeek: Week | null;
  onSelectWeek: (week: Week) => void;
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const { timeRemaining, isLastDay, timerExpired } =
    useLeaderboardTimer(selectedWeek);

  return (
    <div
      ref={scrollContainerRef}
      className="leaderboard-date-selector d-flex my-2"
    >
      {weeks.map((item) => {
        const isSelected =
          selectedWeek && selectedWeek.dateRange === item.dateRange;
        const isLive = item.status.toLowerCase() === 'live';
        const isCompleted = item.status.toLowerCase() === 'completed';
        const showTimer =
          isSelected && isLive && isLastDay && !timerExpired && timeRemaining;

        return (
          <div
            key={`${item.week}-${item.year}`}
            onClick={() => onSelectWeek(item)}
            className={`leaderboard-date-item position-relative ${
              isSelected ? 'leaderboard-date-item-selected' : ''
            }`}
          >
            {isLive && (
              <span className="leaderboard-date-badge leaderboard-date-badge-live">
                Live
              </span>
            )}
            {isCompleted && (
              <span className="leaderboard-date-badge leaderboard-date-badge-completed">
                Completed
              </span>
            )}
            {showTimer && (
              <span
                className="leaderboard-date-badge leaderboard-date-badge-timer"
                style={{ padding: '2px 16px' }}
              >
                Closing in {timeRemaining}
              </span>
            )}
            <span className="fw-bold">{item.dateRange}</span>
          </div>
        );
      })}
    </div>
  );
};

export default DateSelector;
