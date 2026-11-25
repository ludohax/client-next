import type { Challenge } from '@/lib/models';
import { Card, Offcanvas } from 'react-bootstrap';
import { Link } from '@/lib/navigation';
import avatars from '../assets/avatars';
const vsIcon = '/media/icons/vs.webp';

const ViewResult = ({
  viewInfo,
  show,
  handleClose,
}: {
  viewInfo: Partial<Challenge>;
  show: boolean;
  handleClose: () => void;
}) => {
  return (
    <Offcanvas
      show={show}
      onHide={handleClose}
      placement="bottom"
      // className={viewInfo?.result === 'won' ? 'h-75' : 'h-50'}
      style={{ height: 'auto' }}
    >
      <Offcanvas.Header closeButton>
        <Offcanvas.Title
          className="text-capitalize d-flex flex-column align-items-start justify-content-start"
          style={{
            fontSize: '1.3rem',
          }}
        >
          <div>
            <span
              style={{
                fontWeight: 'bold',
              }}
            >
              room code:&nbsp;
            </span>
            <span>{viewInfo?.code || 'loading...'}</span>
          </div>
          <div>
            <span
              style={{
                fontWeight: 'bold',
              }}
            >
              Your Result:&nbsp;
            </span>
            <span>
              {viewInfo?.result === 'cancel'
                ? 'Cancel'
                : viewInfo?.result === 'won'
                ? 'I Won'
                : viewInfo?.result === 'lost'
                ? 'I Lost'
                : viewInfo?.result}
            </span>
          </div>
        </Offcanvas.Title>
      </Offcanvas.Header>
      <Offcanvas.Body>
        <Card>
          <Card.Body className="text-start">
            <div className="d-flex align-items-center justify-content-between">
              <div className="d-flex align-items-center">
                <div
                  className="rounded-circle me-2"
                  style={{ height: '24px', width: '24px' }}
                >
                  <img
                    src={avatars[viewInfo?.creatorAvatar ?? 'avatar-m-1']}
                    alt="avatar"
                    style={{ height: '24px', width: '24px' }}
                  />
                </div>
                <span
                  className="fw-semibold text-truncate"
                  style={{ width: '80px' }}
                >
                  {viewInfo.creatorUsername}
                </span>
              </div>
              <div>
                <img src={vsIcon} height={'40'} alt="vs" />
              </div>
              <div className="d-flex flex-row-reverse align-items-center">
                <div
                  className="rounded-circle ms-2"
                  style={{ height: '24px', width: '24px' }}
                >
                  <img
                    src={avatars[viewInfo?.playerAvatar ?? 'avatar-m-3']}
                    alt="avatar"
                    style={{ height: '24px', width: '24px' }}
                  />
                </div>
                <span
                  className=" fw-semibold text-truncate"
                  style={{ width: '80px' }}
                >
                  {viewInfo.playerUsername}
                </span>
              </div>
            </div>
            <div className="d-flex align-items-center justify-content-center pt-3">
              <span className="text-success fw-bold">
                &#8377;{viewInfo.amount}
              </span>
            </div>
          </Card.Body>
        </Card>
        {viewInfo?.resultScreenshoot && (
          <Card className="mt-3">
            <Card.Body className="text-start">
              <div className="d-flex justify-content-center align-items-center">
                <img
                  src={viewInfo?.resultScreenshoot}
                  alt="result-screenshoot"
                  className="img-fluid"
                  id="screenshoot-image"
                />
              </div>
            </Card.Body>
          </Card>
        )}
        <>
          <hr />
          <p style={{ fontSize: '0.8rem' }}>
            Your Game Result is Successfully Posted. Please allow us 2-5 minutes
            to review & update your game. If you have Posted Wrong Result or
            Screenshot, kindly&nbsp;<Link to={'/support'}>Contact Support</Link>
          </p>
        </>
      </Offcanvas.Body>
    </Offcanvas>
  );
};

export default ViewResult;
