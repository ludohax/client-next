import { useState, useEffect } from 'react';
import { useNavigate } from '@/lib/navigation';
import { Offcanvas } from 'react-bootstrap';

const VideoOffcanvas = ({
  show,
  onHide,
  videoUrl,
  placement = 'start',
  autoPlay = true,
  swipeThreshold = 120,
  smallRatio = false,
}: {
  show: boolean;
  onHide: () => void;
  videoUrl: string;
  placement?: 'start' | 'end' | 'top' | 'bottom';
  autoPlay?: boolean;
  swipeThreshold?: number;
  smallRatio?: boolean;
}) => {
  const navigate = useNavigate();

  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  useEffect(() => {
    setTouchStart(null);
    setTouchEnd(null);
  }, [show]);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.touches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.touches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;

    const swipeDistance = touchEnd - touchStart;

    if (swipeDistance < 0 && Math.abs(swipeDistance) > swipeThreshold) {
      onHide();
    }
  };

  const handleViewLeaderboard = () => {
    onHide();
    navigate('/leaderboard');
  };

  if (!smallRatio) {
    return (
      <Offcanvas
        show={show}
        onHide={onHide}
        placement={placement}
        className="bg-black p-0 w-100"
      >
        <Offcanvas.Header
          closeButton
          className="position-absolute top-0 end-0 z-3"
          closeVariant="white"
        >
          <Offcanvas.Title></Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body
          className="p-0"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <div className="ratio ratio-16x9 h-100">
            <video
              src={videoUrl}
              controls
              autoPlay={autoPlay}
              className="w-100 h-100"
              style={{ objectFit: 'contain' }}
            >
              Your browser does not support the video tag.
            </video>
          </div>
        </Offcanvas.Body>
      </Offcanvas>
    );
  }

  return (
    <Offcanvas
      show={show}
      onHide={onHide}
      placement="top"
      className="p-0 d-flex justify-content-center align-items-center"
      style={{
        height: '100%',
        width: '100%',
        backgroundColor: 'rgba(0, 0, 0, 0.75)',
        border: 'none',
      }}
      backdropClassName="d-none"
    >
      <Offcanvas.Body
        className="p-0 d-flex justify-content-center align-items-center"
        style={{ overflow: 'auto' }}
      >
        <div
          className="d-flex flex-column"
          style={{
            backgroundColor: 'black',
            borderRadius: '8px',
            overflow: 'visible',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            width: '100%',
            maxWidth: '360px',
            margin: '10px',
            position: 'relative',
          }}
        >
          <div
            className="position-absolute"
            style={{
              top: '-10px',
              right: '-10px',
              width: '30px',
              height: '30px',
              backgroundColor: 'black',
              border: '3px solid white',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              padding: 0,
              zIndex: 9999,
            }}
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

          <div
            className="p-3 text-center fw-bold"
            style={{
              backgroundColor: '#face01',
              color: 'black',
              fontFamily: 'exo2',
              fontSize: '16px',
              borderTopLeftRadius: '8px',
              borderTopRightRadius: '8px',
            }}
          >
            INTRODUCING WEEKLY LEADERBOARDS
          </div>

          <div
            style={{
              backgroundColor: '#face01',
              position: 'relative',
              paddingTop: '160%',
            }}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            <video
              src={videoUrl}
              controls
              autoPlay={autoPlay}
              className="w-100 h-100"
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                objectFit: 'contain',
              }}
            >
              Your browser does not support the video tag.
            </video>
          </div>

          <div className="p-3 d-flex justify-content-center">
            <button
              className="btn w-100 text-center fw-bold"
              style={{
                fontFamily: 'Poppins',
                backgroundColor: '#face01',
                color: 'black',
                borderRadius: '10px',
              }}
              onClick={handleViewLeaderboard}
            >
              View Leaderboard
            </button>
          </div>
        </div>
      </Offcanvas.Body>
    </Offcanvas>
  );
};

export default VideoOffcanvas;
