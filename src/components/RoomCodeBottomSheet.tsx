import { useState } from 'react';
import { Button, Form, Offcanvas, Spinner } from 'react-bootstrap';

export default function RoomCodeBottomsheet({
  show,
  handleClose,
  handleSubmit,
  loading,
}: {
  show: boolean;
  handleClose: () => void;
  handleSubmit: (code: string) => void;
  loading: boolean;
}) {
  const [roomCode, setRoomCode] = useState('');
  return (
    <Offcanvas
      show={show}
      onHide={handleClose}
      placement={'bottom'}
      style={{
        borderTopLeftRadius: '15px',
        borderTopRightRadius: '15px',
        height: 'auto',
      }}
    >
      <Offcanvas.Header closeButton>
        <Offcanvas.Title className="fw-bold" style={{ fontFamily: 'exo2' }}>
          Submit Room Code
        </Offcanvas.Title>
      </Offcanvas.Header>
      <Offcanvas.Body className="">
        <div className="d-flex flex-column align-items-center gap-4">
          <div className="d-flex flex-column gap-1 align-items-start w-100">
            <Form.Control
              type="tel"
              placeholder="8 Digit Classic Room Code"
              id="roomCode"
              min={10000000}
              max={99999999}
              value={roomCode}
              className=""
              style={{
                width: '100%',
                fontSize: '16px',
                marginLeft: '0px',
                padding: '12px 10px',
                border: 'none',
                boxShadow: 'none',
                backgroundColor: '#F5F5F5',
                borderRadius: '10px',
              }}
              onChange={(e) => {
                if (Number.isNaN(Number(e.target.value))) return;
                setRoomCode(e.target.value);
              }}
            />
          </div>
          <div
            className="text-start mb-0"
            style={{ fontFamily: 'exo2', fontSize: '14px' }}
          >
            <b>Note:</b> Please Enter Room Code Generated from the Ludo King
            App. Only <u>Classic</u> Room Code is Supported for Now.
          </div>
          <Button
            disabled={roomCode.length !== 8}
            className="w-100 p-2 fw-semibold"
            style={{
              backgroundColor: '#FFCA37',
              color: '#000',
              fontFamily: 'Poppins',
              fontSize: '16px',
              boxShadow: 'none',
              outline: 'none',
              border: 'none',
            }}
            onClick={() => {
              if (loading) return;
              handleSubmit(roomCode);
            }}
          >
            {loading ? (
              <Spinner animation="border" size="sm" role="status" />
            ) : (
              'Set Challenge'
            )}
          </Button>
        </div>
      </Offcanvas.Body>
    </Offcanvas>
  );
}
