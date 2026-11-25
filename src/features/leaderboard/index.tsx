import type { Week } from '@/lib/models';
import React, { useState, useEffect } from 'react';
import { Container } from 'react-bootstrap';
import HeaderSection from '../../components/HeaderSection';
import BottomBar from '../../components/bottomBar';
import PointsInfoPopup from '../../components/popupScreens/PointsInfoPopup';
import PrizeDistributionPopup from '../../components/popupScreens/PrizeDistributionPopup';
import ErrorPopup from '../../components/popupScreens/ErrorPopup';
import LoadingSpinner from '../../components/LoadingSpinner';
import VideoOffcanvas from '../../components/VideoOffcanvas';
const playButtonIcon = '/media/icons/btn_play.png';

import TabNavigation from './components/TabNavigation';
import DateSelector from './components/DateSelector';
import SubTabNavigation from './components/SubTabNavigation';
import TopWinners from './components/TopWinners';
import StandardLeaderboard from './components/StandardLeaderboard';
import DetailedLeaderboard from './components/DetailedLeaderboard';
import PrizePool from './components/PrizePool';

import useLeaderboardData from './hooks/useLeaderboardData';
import usePrizePoolData from './hooks/usePrizePoolData';

const Leaderboard = () => {
  const [activeTab, setActiveTab] = useState('games');
  const [activeSubTab, setActiveSubTab] = useState('leaderboard');
  const [showPointsInfo, setShowPointsInfo] = useState(false);
  const [showPrizePopup, setShowPrizePopup] = useState(false);
  const [showErrorPopup, setShowErrorPopup] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const [selectedDateRange, setSelectedDateRange] = useState('');

  const [tabsSelectedWeek, setTabsSelectedWeek] = useState<
    Record<string, Week | null>
  >({
    referral: null,
    games: null,
    tournament: null,
  });

  const [showVideoOffcanvas, setShowVideoOffcanvas] = useState(false);
  const leaderboardVideoUrl = 'https://assets.ludoroom.co/LP-Leaderboard1.mp4';

  const {
    loading,
    weeks,
    selectedWeek,
    setSelectedWeek,
    leaderboardData,
    yourRank,
    topWinners,
    pagination,
  } = useLeaderboardData(activeTab, setErrorMessage, setShowErrorPopup);

  const { poolPrizes, totalPrizePool, prizePoolLoading } = usePrizePoolData(
    activeTab,
    activeSubTab,
  );

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [activeTab, activeSubTab, selectedWeek]);

  useEffect(() => {
    if (selectedWeek) {
      setTabsSelectedWeek((prevSelected) => ({
        ...prevSelected,
        [activeTab]: selectedWeek,
      }));

      setSelectedDateRange(selectedWeek.dateRange);
    }
  }, [selectedWeek, activeTab]);

  useEffect(() => {
    if (!weeks || weeks.length === 0) return;

    const currentTabWeeks = weeks;

    if (selectedDateRange) {
      const weekWithSameDateRange = currentTabWeeks.find(
        (week) => week.dateRange === selectedDateRange,
      );

      if (weekWithSameDateRange) {
        setSelectedWeek(weekWithSameDateRange);
        return;
      }
    }

    const previouslySelectedWeek = tabsSelectedWeek[activeTab];
    if (previouslySelectedWeek) {
      const weekStillExists = currentTabWeeks.find(
        (week) => week.dateRange === previouslySelectedWeek.dateRange,
      );

      if (weekStillExists) {
        setSelectedWeek(weekStillExists);
        return;
      }
    }

    const liveWeek = currentTabWeeks.find(
      (week) => week.status.toLowerCase() === 'live',
    );
    if (liveWeek) {
      setSelectedWeek(liveWeek);
    } else if (currentTabWeeks.length > 0) {
      setSelectedWeek(currentTabWeeks[0]);
    }
  }, [activeTab, weeks]);

  const handleTabChange = (tab: React.SetStateAction<string>) => {
    setActiveTab(tab);
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  const handleSubTabChange = (tab: React.SetStateAction<string>) => {
    setActiveSubTab(tab);
  };

  const handleSelectWeek = (week: Week) => {
    setSelectedWeek(week);
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div
          style={{ height: '50vh' }}
          className="d-flex justify-content-center align-items-center"
        >
          <LoadingSpinner />
        </div>
      );
    }

    if (!selectedWeek) {
      return <div className="text-center py-4">No data available</div>;
    }

    const currentStatus = selectedWeek.status.toLowerCase();

    if (currentStatus === 'completed') {
      return (
        <>
          <TopWinners winners={topWinners} />
          <DetailedLeaderboard data={leaderboardData} yourRank={yourRank} />
        </>
      );
    } else {
      return (
        <>
          <SubTabNavigation
            activeSubTab={activeSubTab}
            onTabChange={handleSubTabChange}
          />
          {activeSubTab === 'leaderboard' ? (
            <StandardLeaderboard
              data={leaderboardData}
              yourRank={yourRank}
              onInfoClick={() => setShowPointsInfo(true)}
            />
          ) : (
            <PrizePool
              prizes={poolPrizes}
              totalPrize={totalPrizePool}
              loading={prizePoolLoading}
              onInfoClick={() => setShowPrizePopup(true)}
            />
          )}
        </>
      );
    }
  };

  return (
    <>
      <HeaderSection showLogo={true} showPlayIcon={true} amount={true} />

      <Container fluid className="p-0 leaderboard-container">
        <TabNavigation activeTab={activeTab} onTabChange={handleTabChange} />

        <DateSelector
          weeks={weeks}
          selectedWeek={selectedWeek}
          onSelectWeek={handleSelectWeek}
        />

        {renderContent()}
      </Container>

      <div className="floating-play-button">
        <div
          className="play-button-content"
          onClick={() => setShowVideoOffcanvas(true)}
        >
          <img src={playButtonIcon} alt="Play" />
          <p className="watch-text">watch</p>
        </div>
      </div>

      <BottomBar activeTab="leaderboard" />

      <PointsInfoPopup
        activeTab={activeTab}
        show={showPointsInfo}
        onHide={() => setShowPointsInfo(false)}
      />

      <PrizeDistributionPopup
        show={showPrizePopup}
        onHide={() => setShowPrizePopup(false)}
      />

      <ErrorPopup
        show={showErrorPopup}
        onClose={() => setShowErrorPopup(false)}
        errorMessage={errorMessage}
      />

      <VideoOffcanvas
        show={showVideoOffcanvas}
        onHide={() => setShowVideoOffcanvas(false)}
        videoUrl={leaderboardVideoUrl}
      />
    </>
  );
};

export default Leaderboard;
