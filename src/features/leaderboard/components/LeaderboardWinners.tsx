import { useState, useEffect, useRef, SetStateAction } from 'react';
import { Offcanvas } from 'react-bootstrap';
import { useNavigate } from '@/lib/navigation';
import AVATARS from '../../../assets/avatars';
import { API_URL, getHeader } from '../../../utils';
import { formatCurrency } from '../utils/formatters';
const firstIcon = '/media/leaderBoard/first.png';
const secondIcon = '/media/leaderBoard/second.png';
const thirdIcon = '/media/leaderBoard/third.png';
const trophyIcon = '/media/leaderBoard/trophy.svg';
const mobileIcon = '/media/leaderBoard/iphone.svg';

import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import isoWeek from 'dayjs/plugin/isoWeek';

const LeaderboardWinners = ({
  show,
  onHide,
  placement = 'top',
}: {
  show: boolean;
  onHide: () => void;
  placement?: 'start' | 'end' | 'top' | 'bottom';
}) => {
  const navigate = useNavigate();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  const [leaderboardData, setLeaderboardData] = useState<WinnersSlide[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [isAnimating, setIsAnimating] = useState(false);
  const [slideDirection, setSlideDirection] = useState('next');
  const swipeThreshold = 150;
  const AUTO_SLIDE_INTERVAL = 3500;

  const slidesContainerRef = useRef<HTMLDivElement>(null);

  const categories = ['Game', 'Referral', 'Tournament'];

  dayjs.extend(utc);
  dayjs.extend(timezone);
  dayjs.extend(isoWeek);

  const IST = 'Asia/Kolkata';

  const getLastWeekInfo = () => {
    const lastWeekIST = dayjs().tz(IST).subtract(1, 'week');

    const week = lastWeekIST.isoWeek();
    const year = lastWeekIST.isoWeekYear();

    return { week, year };
  };

  const fetchLeaderboardData = async () => {
    setLoading(true);
    setErrorMessage('');
    const { week, year } = getLastWeekInfo();

    try {
      const allData = await Promise.all(
        categories.map(async (category) => {
          const url = new URL(`${API_URL}/user/leaderboard/completed`);
          url.searchParams.append('category', category);
          url.searchParams.append('year', String(year));
          url.searchParams.append('week', String(week));
          url.searchParams.append('page', String(1));
          url.searchParams.append('perPage', String(3));

          const response = await fetch(url, {
            method: 'GET',
            headers: getHeader(),
          });

          if (!response.ok) {
            throw new Error(
              `API error for ${category}: ${response.statusText}`,
            );
          }

          const result = await response.json();

          if (!result.success) {
            if (result.code == 'NOT_FOUND') {
              setErrorMessage(
                result.message || "Last week's leaderboard not found",
              );
            }
            throw new Error(result.message || `No data for ${category}`);
          }

          if (!result.data?.winners?.length) {
            throw new Error(`No winners found for ${category}`);
          }

          return {
            title: `${category.toUpperCase()} LEADERBOARD WINNERS`,
            date: result.data.dateRange,
            winners: result.data.winners.slice(0, 3),
          };
        }),
      );

      setLeaderboardData(allData);
    } catch (error) {
      console.error('Error fetching leaderboard data:', error);
      setLeaderboardData([]);
      if (!errorMessage) {
        setErrorMessage('Unable to load leaderboard data');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let slideTimer: string | number | NodeJS.Timeout | undefined;

    if (show && leaderboardData.length > 0 && !isAnimating) {
      slideTimer = setInterval(() => {
        handleNextSlide();
      }, AUTO_SLIDE_INTERVAL);
    }

    return () => {
      if (slideTimer) {
        clearInterval(slideTimer);
      }
    };
  }, [show, leaderboardData, isAnimating, currentSlide]);

  useEffect(() => {
    if (show) {
      fetchLeaderboardData();
    }
  }, [show]);

  useEffect(() => {
    setTouchStart(null);
    setTouchEnd(null);
  }, [show]);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (isAnimating) return;
    setTouchEnd(null);
    setTouchStart(e.touches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (isAnimating) return;
    setTouchEnd(e.touches[0].clientX);

    if (touchStart && slidesContainerRef.current) {
      const diff = e.touches[0].clientX - touchStart;
      const containerWidth = slidesContainerRef.current.offsetWidth;
      const maxMove = containerWidth * 0.25;

      const movement = Math.max(Math.min(diff, maxMove), -maxMove);

      const baseTransform = -currentSlide * 100;
      const percentMovement = (movement / containerWidth) * 100;

      slidesContainerRef.current.style.transform = `translateX(calc(${baseTransform}% + ${percentMovement}%))`;
      slidesContainerRef.current.style.transition = 'none';
    }
  };

  const handleTouchEnd = () => {
    if (isAnimating || !touchStart) {
      return;
    }

    if (slidesContainerRef.current) {
      slidesContainerRef.current.style.transform = `translateX(-${
        currentSlide * 100
      }%)`;
      slidesContainerRef.current.style.transition = 'transform 0.3s ease';
    }

    if (!touchEnd) return;

    const swipeDistance = touchEnd - touchStart;

    if (swipeDistance < -swipeThreshold) {
      handleNextSlide();
    } else if (swipeDistance > swipeThreshold) {
      handlePrevSlide();
    }
  };

  const handleCheckout = () => {
    onHide();
    navigate('/leaderboard');
  };

  const animateSlide = (
    direction: SetStateAction<string>,
    nextSlideIndex: SetStateAction<number>,
  ) => {
    if (isAnimating) return;

    setIsAnimating(true);
    setSlideDirection(direction);
    setCurrentSlide(nextSlideIndex);

    setTimeout(() => {
      setIsAnimating(false);
    }, 300);
  };

  const handleNextSlide = () => {
    if (isAnimating || leaderboardData.length === 0) return;
    const nextSlide = currentSlide === 2 ? 0 : currentSlide + 1;
    animateSlide('next', nextSlide);
  };

  const handlePrevSlide = () => {
    if (isAnimating || leaderboardData.length === 0) return;
    const prevSlide = currentSlide === 0 ? 2 : currentSlide - 1;
    animateSlide('prev', prevSlide);
  };

  const handleDotClick = (index: number) => {
    if (isAnimating || currentSlide === index || leaderboardData.length === 0)
      return;
    const direction = index > currentSlide ? 'next' : 'prev';
    animateSlide(direction, index);
  };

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
    <Offcanvas
      show={show}
      onHide={onHide}
      placement={placement}
      className="p-0 d-flex justify-content-center align-items-center"
      style={{
        height: '100%',
        width: '100%',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        border: 'none',
      }}
    >
      <Offcanvas.Body
        className="p-0 d-flex justify-content-center align-items-center"
        style={{ overflow: 'hidden' }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div className="d-flex flex-column lastWeek-body">
          <div
            className="position-absolute lastWeek-close-btn"
            onClick={onHide}
          >
            <span
              style={{
                color: 'white',
                fontSize: '16px',
                lineHeight: 1,
              }}
            >
              ×
            </span>
          </div>

          <div className="text-center lastWeek-header">
            {loading || leaderboardData.length === 0
              ? 'LEADERBOARD WINNERS'
              : leaderboardData[currentSlide]?.title || 'LEADERBOARD WINNERS'}
          </div>

          <div className="text-center lastWeek-date">
            {loading || leaderboardData.length === 0
              ? ''
              : leaderboardData[currentSlide]?.date || ''}
          </div>

          {loading ? (
            <div className="text-center text-black py-5">
              <div className="spinner-border" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p className="mt-3">Loading leaderboard data...</p>
            </div>
          ) : errorMessage ? (
            <div className="text-center text-black py-5">
              <div className="mb-3">
                <i
                  className="bi bi-exclamation-circle text-warning"
                  style={{ fontSize: '2rem' }}
                ></i>
              </div>
              <p style={{ margin: '5px' }}>{errorMessage}</p>
              <button
                className="btn btn-sm btn-outline-dark mt-3"
                onClick={fetchLeaderboardData}
              >
                Try Again
              </button>
            </div>
          ) : leaderboardData.length === 0 ? (
            <div className="text-center text-black py-5">
              <p style={{ margin: '5px' }}>No leaderboard data available.</p>
              <button
                className="btn btn-sm btn-outline-dark mt-3"
                onClick={fetchLeaderboardData}
              >
                Refresh
              </button>
            </div>
          ) : (
            <>
              <div
                className="slides-container-wrapper"
                style={{ overflow: 'hidden' }}
              >
                <div
                  ref={slidesContainerRef}
                  className={`slides-container ${
                    isAnimating ? `sliding-${slideDirection}` : ''
                  }`}
                  style={{
                    display: 'flex',
                    transition: 'transform 0.3s ease',
                    transform: `translateX(-${currentSlide * 100}%)`, // Position based on current slide
                  }}
                >
                  {leaderboardData.map((data, index) => (
                    <div
                      key={index}
                      className={`slide-item ${
                        currentSlide === index ? 'active' : ''
                      }`}
                      style={{
                        minWidth: '100%',
                        flex: '0 0 100%',
                      }}
                    >
                      <div
                        className="leaderboard-winners"
                        style={{ padding: '0px 0px' }}
                      >
                        {renderWinnersContent(data, getRankIcon)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="d-flex justify-content-between align-items-center px-3 py-2 bg-light">
                <button
                  className="btn btn-sm btn-dark rounded-circle lastWeek-back-next-btn"
                  onClick={handlePrevSlide}
                  disabled={isAnimating}
                >
                  &lt;
                </button>
                <div className="d-flex">
                  {[0, 1, 2].map((index) => (
                    <div
                      key={index}
                      style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        backgroundColor:
                          currentSlide === index ? '#face01' : '#ccc',
                        margin: '0 5px',
                        cursor: 'pointer',
                      }}
                      onClick={() => handleDotClick(index)}
                    />
                  ))}
                </div>
                <button
                  className="btn btn-sm btn-dark rounded-circle lastWeek-back-next-btn"
                  onClick={handleNextSlide}
                  disabled={isAnimating}
                >
                  &gt;
                </button>
              </div>

              <div
                className="d-flex justify-content-center bg-light"
                style={{
                  margin: '10px 40px',
                  borderBottomLeftRadius: '8px',
                  borderBottomRightRadius: '8px',
                }}
              >
                <button
                  className="btn w-100 text-center fw-bold lastWeekCheckout"
                  onClick={handleCheckout}
                >
                  Checkout Now
                </button>
              </div>
            </>
          )}
        </div>
      </Offcanvas.Body>
    </Offcanvas>
  );
};

type WinnersSlide = {
  title: string;
  date: string;
  winners: {
    name: string;
    avatar: string;
    rank: number;
    prize: string | number;
  }[];
};
const renderWinnersContent = (
  currentLeaderboard: WinnersSlide,
  getRankIcon: (rank: number) => string,
) => {
  const winners = [...(currentLeaderboard?.winners || [])];
  while (winners.length < 3) {
    winners.push({
      rank: winners.length + 1,
      name: '',
      avatar: `avatar-${winners.length % 2 === 0 ? 'm' : 'f'}-${
        winners.length + 1
      }`,
      prize: '₹1000',
    });
  }

  const firstPlace = winners[0] || {};
  const secondPlace = winners[1] || {};
  const thirdPlace = winners[2] || {};

  return (
    <>
      <div className="text-center">
        <div className="d-flex justify-content-between align-items-center">
          <div style={{ marginRight: '20px' }}>
            <img
              src={trophyIcon}
              alt="Trophy"
              style={{
                height: '90px',
                width: '90px',
              }}
            />
          </div>

          <div className="winner-avatar position-relative d-inline-block">
            <div className="lastWeek-avatar">
              <img
                src={AVATARS[firstPlace.avatar] || AVATARS['avatar-m-1']}
                alt={firstPlace.name}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  bottom: '-10px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  zIndex: 2,
                }}
              >
                <img
                  src={getRankIcon(firstPlace.rank)}
                  alt={String(firstPlace.rank)}
                  style={{ width: '20', height: '21px' }}
                />
              </div>
            </div>
          </div>

          <div style={{ marginLeft: '20px' }}>
            <img
              src={trophyIcon}
              alt="Trophy"
              style={{
                height: '90px',
                width: '90px',
              }}
            />
          </div>
        </div>

        <div className="lastWeek-1-winner-name">{firstPlace.name}</div>
        <div className="lastWeek-1-winner-prize">
          {formatCurrency(firstPlace.prize)}
        </div>
      </div>

      <div
        className="text-center d-flex justify-content-between align-items-center"
        style={{ margin: '0px 15px' }}
      >
        <div>
          <div className="winner-avatar position-relative d-inline-block">
            <div className="lastWeek-avatar">
              <img
                src={AVATARS[secondPlace.avatar] || AVATARS['avatar-m-2']}
                alt={secondPlace.name}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                }}
              />
              <div className="lastWeek-2and3-place">
                <img
                  src={getRankIcon(secondPlace.rank)}
                  alt={String(secondPlace.rank)}
                  style={{ width: '20', height: '21px' }}
                />
              </div>
            </div>
          </div>
          <div className="lastWeek-winner-name">{secondPlace.name}</div>
          <div className="lastWeek-2and3-winner-prize">
            {formatCurrency(secondPlace.prize)}
          </div>
        </div>
        <div>
          <div className="mb-3">
            <img
              src={mobileIcon}
              alt="iPhone 16"
              style={{
                height: '50px',
                width: '50px',
              }}
            />
          </div>
        </div>
        <div>
          <div className="winner-avatar position-relative d-inline-block mb-2">
            <div className="lastWeek-avatar">
              <img
                src={AVATARS[thirdPlace.avatar] || AVATARS['avatar-m-3']}
                alt={thirdPlace.name}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                }}
              />
              <div className="lastWeek-2and3-place">
                <img
                  src={getRankIcon(thirdPlace.rank)}
                  alt={String(thirdPlace.rank)}
                  style={{ width: '20', height: '21px' }}
                />
              </div>
            </div>
          </div>
          <div className="lastWeek-winner-name">{thirdPlace.name}</div>
          <div className="lastWeek-2and3-winner-prize">
            {formatCurrency(thirdPlace.prize)}
          </div>
        </div>
      </div>
    </>
  );
};

export default LeaderboardWinners;
