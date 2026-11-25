import React, { useState } from 'react';
import VideoOffcanvas from '../VideoOffcanvas';
const play_icon = '/media/icons/btn_play.png';
const walletIcon = '/media/wallet/wallet.png';

const WithdrawalHeader = () => {
  const [showVideoOffcanvas, setShowVideoOffcanvas] = useState(false);
  const withdrawalVideoUrl = 'https://assets.ludoroom.co/LP-Withdrawal.mp4';

  return (
    <>
      <div className="d-flex justify-content-between align-items-center">
        <div className="title-container">
          Withdrawal
          <div
            onClick={() => setShowVideoOffcanvas(true)}
            style={{ cursor: 'pointer' }}
            className="play-icon"
          >
            <img
              src={play_icon}
              alt="play"
              style={{ width: '26px', height: '26px' }}
            />
          </div>
        </div>
        <div className="add-money-wallet-icon">
          <img
            src={walletIcon}
            alt="wallet"
            style={{ width: '90px', height: '90px' }}
          />
        </div>
      </div>
      <VideoOffcanvas
        show={showVideoOffcanvas}
        onHide={() => setShowVideoOffcanvas(false)}
        videoUrl={withdrawalVideoUrl}
      />
    </>
  );
};

export default React.memo(WithdrawalHeader);
