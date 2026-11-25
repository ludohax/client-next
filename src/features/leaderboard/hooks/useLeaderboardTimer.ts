import type { Week } from '@/lib/models';
import { useState, useEffect } from 'react';
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import duration from 'dayjs/plugin/duration';

dayjs.extend(customParseFormat);
dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(duration);

const ZONE = 'Asia/Kolkata';

const useLeaderboardTimer = (selectedWeek: Week | null) => {
  const [timeRemaining, setTimeRemaining] = useState<string | null>(null);
  const [isLastDay, setIsLastDay] = useState(false);
  const [timerExpired, setTimerExpired] = useState(false);

  useEffect(() => {
    if (!selectedWeek || selectedWeek.status?.toLowerCase() !== 'live') {
      setTimeRemaining(null);
      setIsLastDay(false);
      setTimerExpired(false);
      return;
    }

    const [, rawEnd] = selectedWeek.dateRange.split(' TO ');
    if (!rawEnd) return;
    const fixedEnd = rawEnd
      .trim()
      .toLowerCase()
      .replace(/\b\w/g, (c: string) => c.toUpperCase());
    const endOfTargetDay = dayjs
      .tz(fixedEnd, 'DD-MMMM-YYYY', ZONE)
      .endOf('day');

    const tick = () => {
      const now = dayjs().tz(ZONE);

      const lastDay = now.isSame(endOfTargetDay, 'day');
      setIsLastDay(lastDay);

      if (!lastDay) {
        setTimeRemaining(null);
        setTimerExpired(false);
        return;
      }

      const msLeft = endOfTargetDay.diff(now);

      if (msLeft <= 0) {
        setTimeRemaining(null);
        setTimerExpired(true);
        return;
      }

      const d = dayjs.duration(msLeft);
      const hh = String(d.hours()).padStart(2, '0');
      const mm = String(d.minutes()).padStart(2, '0');
      const ss = String(d.seconds()).padStart(2, '0');
      setTimeRemaining(`${hh}:${mm}:${ss}`);
      setTimerExpired(false);
    };

    tick();
    const id = setInterval(tick, 1000);

    return () => clearInterval(id);
  }, [selectedWeek]);

  return { timeRemaining, isLastDay, timerExpired };
};

export default useLeaderboardTimer;
