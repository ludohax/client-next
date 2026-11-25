import { Stack } from 'react-bootstrap';
import { Headset } from 'react-bootstrap-icons';
import { Link } from '@/lib/navigation';
import { landingIllustration } from '../assets';

export default function LandingPage() {
  return (
    <div>
      <div>
        <img src={landingIllustration} alt="dice" className="w-100" />
      </div>

      <div className="text-center" style={{ padding: '16px 20px' }}>
        <h1
          className="fw-bold"
          style={{
            fontFamily: 'exo2',
            fontSize: '26px',
            margin: '0 0 4px',
          }}
        >
          Ludo Room
        </h1>
        <p
          className="text-muted"
          style={{ fontSize: '14px', margin: '0 0 12px' }}
        >
          Play Ludo Online & Win Real Cash
        </p>
        <p
          className="text-muted"
          style={{
            fontSize: '12px',
            fontStyle: 'italic',
            margin: 0,
          }}
        >
          This Game involves an element of financial risk and may be addictive.
          Please Play responsibly and at your own risk.
        </p>
      </div>
      <nav className="public-links" aria-label="Account and policies">
        <Link to="/register">Register</Link>
        <Link to="/terms">Legal policies</Link>
        <Link to="/responsible-gaming">Responsible gaming</Link>
      </nav>
      <Stack
        direction="horizontal"
        gap={2}
        className="position-fixed d-flex align-items-center justify-content-center"
        style={{
          zIndex: 10,
          bottom: '30px',
          left: '20px',
          right: '20px',
          maxWidth: 440,
        }}
      >
        <div className="d-grid flex-grow-1">
          <Link
            to={'/login'}
            className={'btn btn-dark btn-lg fw-semibold py-3'}
          >
            Play Now
          </Link>
        </div>
        <Link
          to={'/support'}
          aria-label="Customer support"
          className="bg-primary shadow-lg rounded-circle d-flex align-items-center justify-content-center text-white"
          style={{
            height: '60px',
            width: '60px',
          }}
        >
          <Headset size={30} />
        </Link>
      </Stack>
    </div>
  );
}
