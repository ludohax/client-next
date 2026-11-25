import { useState } from 'react';
import { useNavigate } from '@/lib/navigation';
const playIcon = '/media/icons/playIcon.svg';
const referralIcon = '/media/icons/referralIcon.svg';
const addMoneyIcon = '/media/icons/addMoneyIcon.svg';
const leaderboardIcon = '/media/icons/leaderBoardIcon.svg';
const profileIcon = '/media/icons/profileIcon.svg';

const BottomBar = ({ activeTab }: { activeTab: string }) => {
  const [active, setActive] = useState(activeTab);
  const navigate = useNavigate();

  const menuItems = [
    { id: 'play', label: 'PLAY', icon: playIcon },
    { id: 'referral', label: 'REFERRAL', icon: referralIcon },
    { id: 'addMoney', label: 'ADD MONEY', icon: addMoneyIcon },
    { id: 'leaderboard', label: 'LEADERBOARD', icon: leaderboardIcon },
    // { id: 'wallet', label: 'WALLET', icon: walletIcon },
    { id: 'profile', label: 'PROFILE', icon: profileIcon },
  ];

  function RedirectTo(item: { id: string }) {
    setActive(item.id);
    if (item.id === 'play') {
      navigate('/');
    } else if (item.id === 'referral') {
      navigate('/refer');
    } else if (item.id === 'addMoney') {
      navigate('/buy');
    } else if (item.id === 'profile') {
      navigate('/profile');
    }
    // else if (item.id === "wallet") {
    // 	navigate('/wallet');
    // }
    else if (item.id === 'leaderboard') {
      navigate('/leaderboard');
    }
  }

  return (
    <div className="bottom-bar">
      {menuItems.map((item) => (
        <div
          key={item.id}
          className={`menu-item ${active === item.id ? 'active' : ''}`}
          onClick={() => RedirectTo(item)}
          style={{
            color: active === item.id ? '#FFBB00' : '',
          }}
        >
          {item.id !== 'addMoney' && (
            <img
              src={item.icon}
              alt={item.label}
              className="floating-icon"
              style={{
                filter:
                  active === item.id
                    ? 'invert(63%) sepia(92%) saturate(500%) hue-rotate(1deg)'
                    : 'invert(0%)',
                transition: 'filter 0.3s ease-in-out',
              }}
            />
          )}
          {/* <span>{item.label}</span> */}

          <span
            style={{
              fontSize: '10px',
              color: active === item.id ? '#FFBB00' : '#999999',
              fontFamily: 'exo2',
              fontWeight: active === item.id ? '700' : '500',
            }}
          >
            {item.label}
          </span>
        </div>
      ))}

      <div
        className="floating-button"
        onClick={() => RedirectTo({ id: 'addMoney' })}
        style={{
          cursor: 'pointer',
          boxShadow: '0 0 25px rgba(0, 0, 0, 0.1)',
        }}
      >
        <img
          src={addMoneyIcon}
          alt="Add Money"
          className="floating-icon"
          style={{
            width: '37px',
            height: '36px',
            filter:
              active === 'addMoney'
                ? 'invert(63%) sepia(92%) saturate(500%) hue-rotate(1deg)'
                : 'invert(0%)',
            transition: 'filter 0.3s ease-in-out',
          }}
        />
      </div>
    </div>
  );
};

export default BottomBar;
