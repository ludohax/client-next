import { useState, useEffect } from 'react';
import { Offcanvas, Button, Image, Stack } from 'react-bootstrap';
import AVATARS from '../../assets/avatars';
import { API_URL, assertSession, getHeader } from '../../utils';

const Avatar = ({
  show,
  onClose,
  currentAvatar,
  onUpdate,
  loading,
  setLoading,
}: {
  show: boolean;
  onClose: () => void;
  currentAvatar: string;
  onUpdate: (value: string) => void;
  loading: boolean;
  setLoading: (loading: boolean) => void;
}) => {
  const [selected, setSelected] = useState(currentAvatar || 'avatar-f-1');
  const [showOffcanvas, setShowOffcanvas] = useState(show);

  useEffect(() => {
    setShowOffcanvas(show);
  }, [show]);

  const handleClose = () => {
    if (loading) return;
    setShowOffcanvas(false);

    setTimeout(() => {
      onClose();
    }, 300);
  };

  const handleUpdate = async () => {
    if (selected !== currentAvatar) {
      try {
        handleClose();
        setLoading(true);
        const response = await fetch(`${API_URL}/user/profile`, {
          method: 'PATCH',
          mode: 'cors',
          headers: getHeader(),
          body: JSON.stringify({ avatar: selected }),
        });
        const responseBody = await response.json();
        assertSession(responseBody);
        if (responseBody.err) {
          throw new Error(responseBody.err);
        }
        onUpdate(selected);
      } catch (e) {
        // toast.error(e instanceof Error ? e.message : "Something Went Wrong");
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <Offcanvas
      show={showOffcanvas}
      onHide={handleClose}
      placement="bottom"
      style={{
        borderTopLeftRadius: '20px',
        borderTopRightRadius: '20px',
        height: 'auto',
      }}
    >
      <Offcanvas.Header closeButton>
        <Offcanvas.Title
          className="text-center"
          style={{
            fontFamily: 'exo2',
            fontSize: '20px',
            fontWeight: '600',
          }}
        >
          Choose your Avatar
        </Offcanvas.Title>
      </Offcanvas.Header>

      <Offcanvas.Body
        className="d-flex flex-column"
        style={{ paddingTop: '0' }}
      >
        <div className="row row-cols-4 g-2 mb-3">
          {Object.keys(AVATARS).map((avatar) => (
            <div
              key={avatar}
              className="col avatar-item"
              onClick={() => setSelected(avatar)}
            >
              <Image
                src={AVATARS[avatar]}
                width={60}
                className={
                  selected === avatar
                    ? 'border border-primary border-4'
                    : 'border border-white'
                }
                roundedCircle
              />
            </div>
          ))}
        </div>

        <Stack gap={2} className="mt-auto">
          <Button
            onClick={handleUpdate}
            disabled={loading || selected === currentAvatar}
            style={{
              backgroundColor: '#FFCA37',
              color: 'black',
              border: 'none',
              borderRadius: '10px',
              fontFamily: 'Poppins',
              fontWeight: '600',
            }}
          >
            {loading ? 'Updating...' : 'Update Avatar'}
          </Button>
        </Stack>
      </Offcanvas.Body>
    </Offcanvas>
  );
};

export default Avatar;
