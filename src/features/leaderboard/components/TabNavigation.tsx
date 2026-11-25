import { Row, Col } from 'react-bootstrap';

const TabNavigation = ({
  activeTab,
  onTabChange,
}: {
  activeTab: string;
  onTabChange: (tab: string) => void;
}) => {
  return (
    <Row className="leaderboard-tabs">
      <Col xs={12} className="p-0 leaderboard-tab-container">
        <div className="d-flex justify-content-between">
          {
            <div
              //aria-disabled
              //onClick={() => onTabChange('referral')}
              className={`leaderboard-tab ${
                activeTab === 'referral'
                  ? 'leaderboard-tab-active'
                  : 'leaderboard-tab-inactive'
              }`}
            >
              Referral
            </div>
          }
          <div
            onClick={() => onTabChange('games')}
            className={`leaderboard-tab ${
              activeTab === 'games'
                ? 'leaderboard-tab-active'
                : 'leaderboard-tab-inactive'
            }`}
          >
            Games
          </div>
          <div
            //onClick={() => onTabChange('tournament')}
            className={`leaderboard-tab ${
              activeTab === 'tournament'
                ? 'leaderboard-tab-active'
                : 'leaderboard-tab-inactive'
            }`}
          >
            Tournament
          </div>
        </div>
        <div
          className="main-tab-slider"
          style={{
            left:
              activeTab === 'referral'
                ? '0'
                : activeTab === 'games'
                ? '33.33%'
                : '66.66%',
          }}
        />
      </Col>
    </Row>
  );
};

export default TabNavigation;
