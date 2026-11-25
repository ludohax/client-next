import { useState } from 'react';
import { Button, Offcanvas, Stack } from 'react-bootstrap';
import { Link } from '@/lib/navigation';
const logoutIcon = '/media/icons/power.png';

function Logout() {
  const [show, setShow] = useState(false);

  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);
  return (
    <div className="d-grid py-2">
      <div onClick={handleShow}>
        <img
          src={logoutIcon}
          alt="logout"
          style={{ width: '25px', height: '25px', cursor: 'pointer' }}
        />
      </div>

      <Offcanvas
        show={show}
        onHide={handleClose}
        placement="bottom"
        style={{
          borderTopLeftRadius: '10px',
          borderTopRightRadius: '10px',
          height: 'auto',
        }}
      >
        <Offcanvas.Header closeButton>
          <Offcanvas.Title
            className={'text-center'}
            style={{
              fontFamily: 'exo2',
              fontSize: '20px',
              fontWeight: '600',
            }}
          >
            Logout
          </Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body
          className="d-flex flex-column align-items-stretch"
          style={{ marginTop: '-10px' }}
        >
          <p
            className="text-start"
            style={{
              fontFamily: 'exo2',
              fontSize: '15px',
              opacity: '0.5',
            }}
          >
            Are you sure you want to logout?
          </p>
          <div className="d-flex flex-column align-items-stretch">
            <Stack gap={3}>
              <Button
                // variant="outline-primary"
                size={'lg'}
                onClick={handleClose}
                style={{
                  color: '#000',
                  backgroundColor: '#FFCA37',
                  border: 'none',
                  fontFamily: 'Poppins',
                  fontSize: '16px',
                  fontWeight: '600',
                }}
              >
                No
              </Button>
              <Link
                className="btn btn-lg"
                to="/logout"
                onClick={() => sessionStorage.removeItem('kycPopupShown')}
                style={{
                  color: '#FFF',
                  backgroundColor: '#999999',
                  fontFamily: 'Poppins',
                  fontSize: '16px',
                  fontWeight: '600',
                }}
              >
                Yes
              </Link>
            </Stack>
          </div>
        </Offcanvas.Body>
      </Offcanvas>
    </div>
  );
}

export default Logout;
