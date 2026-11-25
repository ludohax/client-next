import { useRef, useState } from 'react';
import { Button, Image, Offcanvas, Spinner, Stack } from 'react-bootstrap';
import { API_URL, getHeader, resizeImgFile } from '../../utils';
import ErrorPopup from '../../components/popupScreens/ErrorPopup';

const WinningResult = ({
  loading,
  setLoading,
  postResult,
  match,
  code,
}: {
  postResult: (input: { result: string; cancellationReason?: string }) => void;
  loading: boolean;
  code?: string;
  setLoading: (value: boolean) => void;
  match: { params: Record<string, string> };
}) => {
  const [show, setShow] = useState(false);
  const [errorPopupMessage, setErrorPopupMessage] = useState('');
  const [showErrorPopup, setShowErrorPopup] = useState(false);

  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);
  const resultUploadRef = useRef<HTMLInputElement>(null);
  const [imageURL, setImageURL] = useState<string | null>(null);

  const handleUploadClick = (e: React.MouseEvent) => {
    resultUploadRef.current?.click();
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file) {
      // toast.error('No file selected');
      setErrorPopupMessage('No file selected');
      setShowErrorPopup(true);
      return;
    }
    setLoading(true);
    try {
      const imgURI = await resizeImgFile(file);
      setImageURL(imgURI);
    } catch (e) {
      if (e instanceof Error) {
        // toast.error(e.message);
        setErrorPopupMessage(e.message);
        setShowErrorPopup(true);
      } else {
        // toast.error('Something went wrong!!');
        setErrorPopupMessage('Something went wrong!!');
        setShowErrorPopup(true);
      }
    } finally {
      setLoading(false);
    }
  };

  const updateResult = async (e: { preventDefault: () => void }) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (!imageURL) {
        throw new Error('Please Upload Your Winning Screenshot First!');
      }
      const response = await fetch(
        `${API_URL}/user/challenge/${match.params.id}`,
        {
          method: 'PATCH',
          mode: 'cors',
          headers: getHeader(),
          body: JSON.stringify({
            screenshoot: imageURL,
          }),
        },
      );
      await response.json();
      postResult({
        result: 'won',
      });
      handleClose();
    } catch (e) {
      if (e instanceof Error) {
        // toast.error(e.message);
        setErrorPopupMessage(e.message);
        setShowErrorPopup(true);
      } else {
        // toast.error('Something Went Wrong');
        setErrorPopupMessage('Something Went Wrong');
        setShowErrorPopup(true);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        className="btn btn-success btn-lg text-uppercase mb-3"
        onClick={handleShow}
        disabled={!code}
      >
        i won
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
          <div className="pb-3 d-flex flex-column align-items-stretch">
            <Stack gap={3}>
              <h1 className="text-capitalize">upload result</h1>
              {imageURL && (
                <Image
                  src={imageURL}
                  width={100}
                  className="mx-auto rounded-3 border border-dark"
                />
              )}
              <input
                type="file"
                ref={resultUploadRef}
                onChange={handleUpload}
                hidden
              />
              <Button size="lg" onClick={handleUploadClick}>
                {'Upload Image'}
              </Button>
              <Button
                variant="success"
                size="lg"
                disabled={!imageURL || loading}
                onClick={updateResult}
              >
                {loading ? (
                  <Spinner animation="border" variant="light" />
                ) : (
                  'Post Result'
                )}
              </Button>
            </Stack>
          </div>
        </Offcanvas.Body>
      </Offcanvas>
      <ErrorPopup
        errorMessage={errorPopupMessage}
        show={showErrorPopup}
        onClose={() => setShowErrorPopup(false)}
      />
    </>
  );
};

export default WinningResult;
