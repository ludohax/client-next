import type { Tournament } from '@/lib/models';
import type { Customer } from '@/lib/models';
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState } from 'react';
import { Button } from 'react-bootstrap';
import OwnTournamentListItem from '../../../components/OwnTournamentListItem';
import TournamentListItem from '../../../components/TournamentListItem';
import { API_URL, getHeader } from '../../../utils';
import { Link } from '@/lib/navigation';
import ErrorPopup from '../../../components/popupScreens/ErrorPopup';
import HeaderSection from '../../../components/HeaderSection';
import LoadingSpinner from '../../../components/LoadingSpinner';
import { Offcanvas } from 'react-bootstrap';
const bannerTournament = '/media/tournament-banner.webp';
const viewList = '/media/icons/icon-view-list.svg';
const megaTournamentBanner = '/media/illustrations/mega-tournament-banner.png';
const doorIcon = '/media/icons/icon-door.png';
const playIcon = '/media/icons/btn_play.png';

const LudoTornament = ({
  socket: localScopeSocket,
  socketInitiated,
  currentUser,
  fetchUser,
  mode,
}: {
  socket: import('socket.io-client').Socket | null;
  socketInitiated: boolean;
  currentUser: Customer;
  fetchUser: () => Promise<void>;
  mode: string;
}) => {
  const [pageState, setPageState] = useState('tournament');
  const [showVideoOffcanvas, setShowVideoOffcanvas] = useState(false);
  const videoUrl = 'https://assets.ludoroom.co/LP-Tournament.mp4';

  useEffect(() => {
    const updateUserData = async () => {
      try {
        await fetchUser();
      } catch (error) {
        console.error('Error updating user data:', error);
      }
    };

    updateUserData();
  }, []);

  return (
    <>
      <HeaderSection
        title="Tournament"
        backUrl="/"
        showBackButton={true}
        amount={true}
      />

      <div className="position-relative">
        <img
          src={bannerTournament}
          alt="banner-tournament"
          style={{
            width: '100%',
            height: '160px',
            objectFit: 'cover',
            marginBottom: '10px',
          }}
        />
        <div
          className="position-absolute align-items-center"
          style={{
            top: '15%',
            padding: '2px 10px',
            backgroundColor: 'white',
            borderTopRightRadius: '20px',
            borderBottomRightRadius: '20px',
            fontFamily: 'Poppins',
            fontSize: '17px',
            fontWeight: '600',
          }}
        >
          LEAGUE
          <img
            src={playIcon}
            onClick={(e) => {
              e.stopPropagation();
              setShowVideoOffcanvas(true);
            }}
            alt="play"
            width="23px"
            height="23px"
            style={{ marginTop: '-2px', marginLeft: '5px' }}
          />
        </div>
      </div>

      <div className="ludo-tournament-game-list">
        {/* Tournament Header */}
        <div
          className={`page-header ${
            pageState === 'tournament'
              ? 'ls'
              : pageState === 'your-tournament'
              ? 'rs'
              : 'ls'
          }`}
          style={{
            maxWidth: window.innerWidth <= 720 ? '720px' : '480px',
          }}
        >
          <div
            onClick={() => setPageState('tournament')}
            className="header-title"
          >
            Tournament
          </div>
          <div
            onClick={() => setPageState('your-tournament')}
            className="header-title"
          >
            Your Tournament
          </div>
          <div className="custom-border"></div>
        </div>

        {/* <div className="tournament-banner">
					<img src={bannerTournament} alt="" />
				</div> */}

        {/* Tournament Match List */}
        {pageState === 'tournament' && (
          <AllTournamentListItem
            socket={localScopeSocket}
            socketInitiated={socketInitiated}
            currentUser={currentUser}
            fetchUser={fetchUser}
            mode={mode}
          />
        )}
        {pageState === 'your-tournament' && (
          <YourTournament
            pageState={pageState}
            setPageState={setPageState}
            socket={localScopeSocket}
            socketInitiated={socketInitiated}
            currentUser={currentUser}
            fetchUser={fetchUser}
            mode={mode}
          />
        )}
      </div>

      <Offcanvas
        show={showVideoOffcanvas}
        onHide={() => setShowVideoOffcanvas(false)}
        placement="start"
        className="bg-black p-0 w-100"
      >
        <Offcanvas.Header
          closeButton
          className="position-absolute top-0 end-0 z-3"
          closeVariant="white"
        >
          <Offcanvas.Title></Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body className="p-0">
          <div className="ratio ratio-16x9 h-100">
            <video
              src={videoUrl}
              controls
              autoPlay
              className="w-100 h-100"
              style={{ objectFit: 'contain' }}
            >
              Your browser does not support the video tag.
            </video>
          </div>
        </Offcanvas.Body>
      </Offcanvas>
    </>
  );
};

function AllTournamentListItem({
  socket: localScopeSocket,
  socketInitiated,
  currentUser,
  fetchUser,
  mode,
}: {
  socket: import('socket.io-client').Socket | null;
  socketInitiated: boolean;
  currentUser: Customer;
  fetchUser: () => Promise<void>;
  mode: string;
}) {
  const [pageLoading, setPageLoading] = useState(true);
  const [dataTournament, setDataTournament] = useState<{
    megaTournament?: Tournament;
    tournaments: Tournament[];
  }>({ tournaments: [] });
  const [timeString, setTimeString] = useState('');
  const [isFull, setIsFull] = useState(false);
  const [progressBarWidth, setProgressBarWidth] = useState('0%');
  const [errorPopupMessage, setErrorPopupMessage] = useState('');
  const [showErrorPopup, setShowErrorPopup] = useState(false);

  useEffect(() => {
    const fetchTournaments = async () => {
      try {
        const response = await fetch(`${API_URL}/user/tournaments`, {
          method: 'GET',
          headers: getHeader(),
        });
        const data = await response.json();
        if (data.err) {
          // toast.error(data.err);
          setErrorPopupMessage(data.err);
          setShowErrorPopup(true);
          return;
        }
        setPageLoading(false);
        setDataTournament(data);
      } catch (error) {
        console.error('Error fetching tournaments:', error);
      }
    };

    fetchTournaments();
  }, []);

  // Ensure dataTournament?.tournaments is defined and has elements
  const megatournamnet = dataTournament?.megaTournament;

  useEffect(() => {
    if (megatournamnet) {
      const width =
        megatournamnet.nEntries && megatournamnet.maxEntries
          ? (megatournamnet.nEntries / megatournamnet.maxEntries) * 100
          : 0;

      if (width > 80) setTimeString('Closing Soon');
      setProgressBarWidth(`${width}%`);
      setIsFull(megatournamnet.nEntries >= megatournamnet.maxEntries);
    }
  }, [megatournamnet?.nEntries, megatournamnet?.maxEntries]);

  return (
    <>
      {pageLoading ? (
        <LoadingSpinner />
      ) : (
        <>
          {dataTournament?.megaTournament && (
            <div className="mega-tournament-sec">
              <img
                className="mega-tournament-banner"
                src={megaTournamentBanner}
                alt="mega-tournament-banner"
              />
              <div className="mega-tournament-details">
                <div className="mega-tournament-entries">
                  <img src={doorIcon} alt="door-icon" />
                  <span>Tournament Entries</span>
                </div>
                <div className="progress-bar">
                  <div
                    className="progress-bar-fill"
                    style={{ width: progressBarWidth }}
                  ></div>
                </div>
                <div className="fill-amount">
                  {dataTournament?.megaTournament?.nEntries}/
                  {dataTournament?.megaTournament?.maxEntries} filled
                </div>
                <div className={`tournament-entry-button`}>
                  <span className="tournament-list-item-link">
                    Enter For {'₹' + dataTournament?.megaTournament?.entryFee}
                  </span>
                  <Link
                    className="mega-tournamnet-link"
                    to={`/ludo-tournament/${dataTournament?.megaTournament?._id}`}
                  ></Link>
                </div>
              </div>
            </div>
          )}
          <div className="tournament-list">
            {dataTournament?.tournaments
              ?.sort(
                (a: { entryFee: number }, b: { entryFee: number }) =>
                  a?.entryFee - b?.entryFee,
              )
              ?.map((item, index: React.Key | null | undefined) => (
                <TournamentListItem
                  key={index}
                  tournamentData={item}
                  socket={localScopeSocket}
                />
              ))}
          </div>
        </>
      )}
      <ErrorPopup
        errorMessage={errorPopupMessage}
        show={showErrorPopup}
        onClose={() => setShowErrorPopup(false)}
      />
    </>
  );
}

function YourTournament({
  socket: localScopeSocket,
  socketInitiated,
  currentUser,
  fetchUser,
  mode,
  pageState,
  setPageState,
}: {
  socket: import('socket.io-client').Socket | null;
  socketInitiated: boolean;
  currentUser: Customer;
  fetchUser: () => Promise<void>;
  mode: string;
  pageState: string;
  setPageState: React.Dispatch<React.SetStateAction<string>>;
}) {
  const [yourTournamentData, setYourTournamentData] = useState<{
    tournaments: Tournament[];
  }>({ tournaments: [] });
  const [pageLoading, setPageLoading] = useState(true);

  useEffect(() => {
    const fetchYourTournaments = async () => {
      try {
        const response = await fetch(`${API_URL}/user/your-tournaments`, {
          method: 'GET',
          headers: getHeader(),
        });
        const data = await response.json();
        setPageLoading(false);
        setYourTournamentData(data);
      } catch (error) {
        console.error('Error fetching your tournaments:', error);
      }
    };

    fetchYourTournaments();
  }, []);

  return (
    <>
      {pageLoading ? (
        // <div
        // 	className="page-loading"
        // 	style={{
        // 		maxWidth: window.innerWidth <= 720 ? '720px' : '480px',
        // 	}}
        // >
        // 	<Spinner></Spinner>
        // </div>
        <LoadingSpinner />
      ) : (
        <div className="tournament-list">
          {yourTournamentData?.tournaments?.length > 0 ? (
            yourTournamentData?.tournaments?.map(
              (item, index: React.Key | null | undefined) => (
                <OwnTournamentListItem
                  key={index}
                  tournamentData={item}
                  socket={localScopeSocket}
                />
              ),
            )
          ) : (
            <div className="no-data-found-content">
              <div className="no-data-found">
                <div className="icon">
                  <img src={viewList} alt="" style={{ marginBottom: '10px' }} />
                </div>
                <div className="text" style={{ fontFamily: 'Poppins' }}>
                  You have Not Joined any Tournament Yet
                </div>
                <div className="button">
                  <Button
                    style={{
                      backgroundColor: '#FFCA37',
                      border: 'none',
                      color: 'black',
                      fontFamily: 'Poppins',
                    }}
                    onClick={() => setPageState('tournament')}
                  >
                    Explore Live Tournaments
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}

export default LudoTornament;
