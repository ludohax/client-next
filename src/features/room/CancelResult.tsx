import { useState } from 'react';
import { Badge, Button, Container, Offcanvas } from 'react-bootstrap';
import { toast } from 'react-toastify';

const cancelReasons = ['Not Joined', 'Not Playing', 'Game Not Start', 'Other'];

const CancelResult = ({
  postResult,
  loading,
}: {
  postResult: (input: { result: string; cancellationReason?: string }) => void;
  loading: boolean;
  code?: string;
}) => {
  const [show, setShow] = useState(false);
  const [reason, setReason] = useState('');

  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);
  return (
    <>
      <button
        className="btn btn-outline-dark btn-lg text-uppercase"
        onClick={handleShow}
      >
        cancel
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
          <h5 className="text-capitalize">we would like to know more</h5>
          <h6 className="text-capitalize">select reason for cancelling</h6>
          <Container className="row row-cols-auto g-2 py-3" fluid>
            {cancelReasons.map((_reason, index) => (
              <div key={index} className="col">
                <Badge
                  pill
                  bg={reason === _reason ? 'warning' : 'secondary'}
                  style={{
                    backgroundColor: reason === _reason ? '#FFCA37' : '#6c757d',
                    color: reason === _reason ? '#000' : '#fff',
                  }}
                  className="py-2 px-3"
                  onClick={() => setReason(_reason)}
                >
                  {_reason}
                </Badge>
              </div>
            ))}
          </Container>
          <div className="d-flex flex-column align-items-stretch pb-3">
            <Button
              // variant="primary"
              style={{
                backgroundColor: '#FFCA37',
                color: '#000',
                border: 'none',
                boxShadow: 'none',
              }}
              size="lg"
              className="text-capitalize"
              disabled={loading || !reason}
              onClick={() => {
                if (!reason) {
                  return toast.error('Please select reason for cancelling');
                }
                postResult({
                  result: 'cancel',
                  cancellationReason: reason,
                });
                handleClose();
              }}
            >
              Confirm
            </Button>
          </div>
        </Offcanvas.Body>
      </Offcanvas>
    </>
  );
};

export default CancelResult;
