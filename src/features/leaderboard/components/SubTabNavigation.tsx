const SubTabNavigation = ({
  activeSubTab,
  onTabChange,
}: {
  activeSubTab: string;
  onTabChange: (tab: string) => void;
}) => {
  return (
    <>
      <hr className="mt-0 mb-0" />
      <div className="leaderboard-subtab-container">
        <div
          onClick={() => onTabChange('leaderboard')}
          className={`leaderboard-subtab ${
            activeSubTab === 'leaderboard'
              ? 'leaderboard-subtab-active'
              : 'leaderboard-subtab-inactive'
          }`}
        >
          Leaderboard
        </div>
        <div
          onClick={() => onTabChange('prizePool')}
          className={`leaderboard-subtab ${
            activeSubTab === 'prizePool'
              ? 'leaderboard-subtab-active'
              : 'leaderboard-subtab-inactive'
          }`}
        >
          Prize Pool
        </div>
        <div
          className="subtab-slider"
          style={{
            left: activeSubTab === 'leaderboard' ? '0' : '50%',
          }}
        />
      </div>
    </>
  );
};

export default SubTabNavigation;
