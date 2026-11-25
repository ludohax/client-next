import { useState } from 'react';
import { Button, Offcanvas, Stack } from 'react-bootstrap';

const LoosingResult = ({
  postResult,
  loading,
  code,
}: {
  postResult: (input: { result: string; cancellationReason?: string }) => void;
  loading: boolean;
  code?: string;
}) => {
  const [show, setShow] = useState(false);
  const [hasConfirmed, setHasConfirmed] = useState(false);
  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);
  return (
    <>
      <button
        className="btn btn-danger btn-lg text-uppercase mb-3"
        onClick={handleShow}
        disabled={!code}
      >
        i lost
      </button>
      <Offcanvas
        show={show}
        onHide={handleClose}
        placement="bottom"
        className="h-auto"
      >
        <Offcanvas.Header closeButton>
          <Offcanvas.Title></Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body>
          <h3 className="text-capitalize">are you sure you lost this game?</h3>
          <h3 className="text-capitalize">क्या आप यह गेम हार गये है ?</h3>
          <br />
          <h3>
            <input
              type="checkbox"
              onChange={() => setHasConfirmed(!hasConfirmed)}
            />
            &nbsp; Yes, I confirm
          </h3>
          <div className="py-4">
            <Stack gap={3}>
              <Button
                variant="danger"
                size="lg"
                className="text-capitalize"
                disabled={loading || !hasConfirmed}
                onClick={() => {
                  postResult({
                    result: 'lost',
                  });
                  handleClose();
                }}
              >
                Yes, i lost
              </Button>
              <Button size="lg" variant="outline-danger" onClick={handleClose}>
                No
              </Button>
            </Stack>
          </div>
        </Offcanvas.Body>
      </Offcanvas>
    </>
  );
};

export default LoosingResult;
