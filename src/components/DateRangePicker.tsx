import { useState, useEffect } from 'react';

import dayjs from 'dayjs';

import isBetweenPlugin from 'dayjs/plugin/isBetween';
import isSameOrAfterPlugin from 'dayjs/plugin/isSameOrAfter';
import isSameOrBeforePlugin from 'dayjs/plugin/isSameOrBefore';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import { Card } from 'react-bootstrap';
import { ChevronLeft } from 'react-bootstrap-icons';
import { ChevronRight } from 'react-bootstrap-icons';

dayjs.extend(isBetweenPlugin);
dayjs.extend(isSameOrAfterPlugin);
dayjs.extend(isSameOrBeforePlugin);
dayjs.extend(customParseFormat);

const DateRangePicker = ({
  initialRange,
  onUpdate,
  disableFutureDates = true,
  disabled = false,
  // 1 year from today
  maxOldDate = dayjs().subtract(1, 'year').toDate(),
}: {
  initialRange: { startDate: Date; endDate: Date };
  onUpdate: (range: { startDate: Date; endDate: Date }) => void;
  disableFutureDates?: boolean;
  disabled?: boolean;
  maxOldDate?: Date;
}) => {
  const [currCalendar, setCurrCalendar] = useState<(number | null)[]>([]);
  const [currMonth, setCurrMonth] = useState(new Date().getMonth());
  const [currYear, setCurrYear] = useState(new Date().getFullYear());

  const [dateRange, setDateRange] = useState({
    startDate: dayjs(initialRange?.startDate) ?? dayjs(),
    endDate: dayjs(initialRange?.endDate) ?? dayjs().add(20, 'days'),
  });

  const isBetween = (
    date: dayjs.Dayjs,
    from: dayjs.Dayjs,
    to: dayjs.Dayjs,
    inclusivity = '()',
  ) => {
    if (!['()', '[]', '(]', '[)'].includes(inclusivity)) {
      throw new Error('Inclusivity parameter must be one of (), [], (], [)');
    }

    const isBeforeEqual = inclusivity[0] === '[',
      isAfterEqual = inclusivity[1] === ']';

    return (
      (isBeforeEqual
        ? date.isSame(from) || date.isAfter(from)
        : date.isAfter(from)) &&
      (isAfterEqual ? date.isSame(to) || date.isBefore(to) : date.isBefore(to))
    );
  };

  const generateCalendar = ({
    month,
    year,
  }: {
    month: number;
    year: number;
  }) => {
    const startOfMonth = dayjs(new Date(year, month)).startOf('month');
    const endOfMonth = dayjs(new Date(year, month)).endOf('month');
    const startDay = startOfMonth.day();
    const daysInMonth = startOfMonth.daysInMonth();
    const days = [...Array(daysInMonth).keys()].map((v) => v + 1);
    const calendar = [...Array(42).keys()].map((v) => {
      if (v < startDay) {
        return null;
      }
      if (v > daysInMonth + startDay - 1) {
        return null;
      }
      return days[v - startDay];
    });
    return calendar;
  };

  useEffect(() => {
    const _currCalendar = generateCalendar({
      month: dayjs(new Date(currYear, currMonth)).month(),
      year: dayjs(new Date(currYear, currMonth)).year(),
    });
    setCurrCalendar(_currCalendar);
  }, [currMonth, currYear]);

  useEffect(() => {
    if (dateRange.startDate && dateRange.endDate) {
      onUpdate?.({
        startDate: dateRange.startDate.toDate(),
        endDate: dateRange.endDate.toDate(),
      });
    }
  }, [dateRange]);

  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const getBgColor = (year: number, month: number, day: number | undefined) => {
    if (!day) {
      return 'transparent';
    }

    const d = dayjs(new Date(year, month, day));

    if (isBetween(d, dateRange.startDate, dateRange.endDate, '[]')) {
      return '#FFCA37';
    }

    if (d.isSame(dateRange.startDate)) {
      return '#007bff';
    }

    if (d.isSame(dateRange.endDate)) {
      return '#007bff';
    }

    // check for disabled future dates
    if (disableFutureDates && d.isAfter(dayjs())) {
      return '#c9c9c9';
    }

    return 'transparent';
  };

  return (
    <>
      <div className="d-flex">
        <Card style={{ minWidth: '10rem' }} className="d-flex flex-column">
          <div className="d-flex justify-content-between align-items-center p-2">
            <h4 className="align-self-center mb-0 ms-2">
              {dayjs(new Date(currYear, currMonth)).format('MMMM')}{' '}
              {new Date(currYear, currMonth).getFullYear()}
            </h4>
            <div className="d-flex gap-1 align-items-center">
              <button
                type="button"
                className="btn"
                style={{ backgroundColor: '#FFCA37', color: 'black' }}
                onClick={() => {
                  if (disabled) {
                    return;
                  }

                  const d = dayjs(new Date(currYear, currMonth)).subtract(
                    1,
                    'month',
                  );

                  if (d.isBefore(maxOldDate)) {
                    return;
                  }

                  setCurrMonth(d.month());
                  setCurrYear(d.year());
                }}
              >
                <ChevronLeft size={14} />
              </button>
              <button
                type="button"
                className="btn"
                style={{ backgroundColor: '#FFCA37', color: 'black' }}
                onClick={() => {
                  if (disabled) {
                    return;
                  }

                  const d = dayjs(new Date(currYear, currMonth)).add(
                    1,
                    'month',
                  );
                  setCurrMonth(d.month());
                  setCurrYear(d.year());
                }}
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(7, 1fr)',
              padding: '1rem',
              gap: '0.5rem',
            }}
          >
            {days.map((day) => (
              <div key={day} className="text-center" style={{ width: '4ch' }}>
                {day}
              </div>
            ))}
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(7, 1fr)',
              padding: '1rem',
              gap: '0.5rem',
            }}
          >
            {currCalendar.map((day, idx) =>
              day === null ? (
                <div key={idx} />
              ) : (
                <div
                  key={idx}
                  className="text-center rounded"
                  style={{
                    width: '4ch',
                    border: day ? '1px solid #ccc' : '',
                    cursor: day ? 'pointer' : '',
                    backgroundColor: getBgColor(currYear, currMonth, day),
                    color: isBetween(
                      dayjs(new Date(currYear, currMonth, day)),
                      dateRange.startDate,
                      dateRange.endDate,
                      '[]',
                    )
                      ? 'black'
                      : 'inherit',
                  }}
                  onClick={() => {
                    if (disabled) {
                      return;
                    }

                    const d = dayjs(new Date(currYear, currMonth, day));

                    if (disableFutureDates && d.isAfter(dayjs())) {
                      return;
                    }

                    if (d.isBefore(dateRange.startDate)) {
                      setDateRange({
                        startDate: d,
                        endDate: dateRange.endDate,
                      });
                    } else if (d.isAfter(dateRange.endDate)) {
                      setDateRange({
                        startDate: dateRange.startDate,
                        endDate: d,
                      });
                    } else {
                      setDateRange({
                        startDate: d,
                        endDate: d,
                      });
                    }
                  }}
                >
                  {day}
                </div>
              ),
            )}
          </div>
        </Card>
      </div>
    </>
  );
};

export default DateRangePicker;
