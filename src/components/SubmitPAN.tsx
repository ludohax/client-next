import React, { useState, useContext, useEffect } from 'react';
import { Offcanvas } from 'react-bootstrap';
import Form from 'react-bootstrap/Form';
import { UserContext } from '../hook/User';
import SubmitButton from './auth/SubmitButton';
import { API_URL, getHeader, assertSession } from '../utils';
import InputGroup from 'react-bootstrap/InputGroup';
import HeaderSection from './HeaderSection';
const SubmitPANImage = '/media/referral/submitPAN.svg';
const BlubVector = '/media/referral/blub-vector.svg';
const UserVector = '/media/referral/user-vector.svg';
const PanCard = '/media/referral/pan-card.svg';
const alertIcon = '/media/alert.png';

export default function SubmitPAN() {
  const { userInCtx: user, updateUser } = useContext(UserContext);
  const [showPanDetails, setShowPanDetails] = useState(false);
  const [panDetails, setPanDetails] = useState<Record<string, string>>({});
  const [panNumber, setPanNumber] = useState('');
  const [confirmPanNumber, setConfirmPanNumber] = useState('');
  const [panName, setPanName] = useState(user.fullName || '');
  const [apiError, setApiError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isPanValid, setIsPanValid] = useState(true);
  const [isConfirmPanValid, setIsConfirmPanValid] = useState(true);
  const [doPansMatch, setDoPansMatch] = useState(true);

  useEffect(() => {
    if (panNumber && confirmPanNumber) {
      setDoPansMatch(
        confirmPanNumber.toUpperCase() === panNumber.toUpperCase(),
      );
    } else {
      setDoPansMatch(true);
    }
  }, [panNumber, confirmPanNumber]);

  useEffect(() => {
    if (panNumber.length > 0) {
      const panUpperCase = panNumber.toUpperCase();
      const basicPanRegex = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
      const individualPanRegex = /^[A-Z]{3}P[A-Z][0-9]{4}[A-Z]$/;

      if (panNumber.length === 10) {
        if (!basicPanRegex.test(panUpperCase)) {
          setIsPanValid(false);
        } else if (!individualPanRegex.test(panUpperCase)) {
          setIsPanValid(false);
        } else {
          setIsPanValid(true);
        }
      } else {
        setIsPanValid(panNumber.length === 0);
      }
    } else {
      setIsPanValid(true);
    }
  }, [panNumber]);

  useEffect(() => {
    if (confirmPanNumber.length > 0) {
      const confirmPanUpperCase = confirmPanNumber.toUpperCase();
      const basicPanRegex = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
      const individualPanRegex = /^[A-Z]{3}P[A-Z][0-9]{4}[A-Z]$/;

      if (confirmPanNumber.length === 10) {
        if (!basicPanRegex.test(confirmPanUpperCase)) {
          setIsConfirmPanValid(false);
        } else if (!individualPanRegex.test(confirmPanUpperCase)) {
          setIsConfirmPanValid(false);
        } else {
          setIsConfirmPanValid(true);
        }
      } else {
        setIsConfirmPanValid(confirmPanNumber.length === 0);
      }
    } else {
      setIsConfirmPanValid(true);
    }
  }, [confirmPanNumber]);

  const isFormValid =
    isPanValid &&
    isConfirmPanValid &&
    doPansMatch &&
    panNumber.length === 10 &&
    confirmPanNumber.length === 10 &&
    panName.trim() !== '';

  const closePanDetails = () => {
    setShowPanDetails(false);
    setApiError('');
    setPanNumber('');
    setConfirmPanNumber('');
    setIsPanValid(true);
    setIsConfirmPanValid(true);
    setDoPansMatch(true);
  };

  async function fetchUser() {
    if (!localStorage.getItem('id')) {
      return;
    }
    try {
      const response = await fetch(`${API_URL}/user/me`, {
        mode: 'cors',
        headers: getHeader(),
      });
      const responseBody = await response.json();
      assertSession(responseBody);
      updateUser(responseBody);
      setIsLoading(false);
    } catch (e) {
      if (e instanceof Error) {
        setApiError(e.message);
      } else {
        setApiError('Something Went Wrong');
      }
      setIsLoading(false);
    }
  }

  const handlePanNumberChange = (e: {
    target: { value: React.SetStateAction<string> };
  }) => {
    setPanNumber(e.target.value);
    setApiError('');
  };

  const handleConfirmPanChange = (e: {
    target: { value: React.SetStateAction<string> };
  }) => {
    setConfirmPanNumber(e.target.value);
    setApiError('');
  };

  const getPanErrorMessage = () => {
    if (panNumber.length > 0 && !isPanValid) {
      const panUpperCase = panNumber.toUpperCase();
      const basicPanRegex = /^[A-Z]{5}[0-9]{4}[A-Z]$/;

      if (!basicPanRegex.test(panUpperCase)) {
        return 'Invalid PAN details.';
      } else if (!/^[A-Z]{3}P[A-Z][0-9]{4}[A-Z]$/.test(panUpperCase)) {
        return 'Only Individual PAN is valid.';
      }
    }

    if (panNumber.length > 0 && confirmPanNumber.length > 0 && !doPansMatch) {
      return 'PAN numbers do not match.';
    }

    return 'PAN Name Must match with KYC Name';
  };

  const showErrorIcon =
    (panNumber.length > 0 && !isPanValid) ||
    (confirmPanNumber.length > 0 && !isConfirmPanValid) ||
    (panNumber.length > 0 && confirmPanNumber.length > 0 && !doPansMatch) ||
    apiError;

  const handleLinkPan = async (e: { preventDefault: () => void }) => {
    e.preventDefault();
    setIsLoading(true);

    if (isFormValid) {
      try {
        const response = await fetch(`${API_URL}/user/submit-pan`, {
          method: 'POST',
          headers: getHeader(),
          body: JSON.stringify({ pan: panNumber }),
        });
        const responseBody = await response.json();

        if (!responseBody.success) {
          setApiError(
            responseBody.message || 'Unable to link PAN. Please try again.',
          );
          setIsLoading(false);
          return;
        }

        fetchUser();
        closePanDetails();
      } catch (error) {
        setApiError('Network error. Please try again later.');
        setIsLoading(false);
      }
    } else {
      if (panNumber.length < 10 || !isPanValid) {
        setApiError('Please enter a valid PAN number');
      } else if (!doPansMatch) {
        setApiError('PAN numbers do not match');
      } else {
        setApiError('Please check all fields and try again');
      }
      setIsLoading(false);
    }
  };

  return (
    <>
      <HeaderSection
        title={'TDS'}
        backUrl="/profile"
        showBackButton={true}
        amount={true}
      />

      <div className="pan-content shadow">
        <div style={{ marginTop: '40px', marginBottom: '10px', width: '100%' }}>
          <img src={SubmitPANImage} alt="PAN" className="pan-image" />
          <div className="pan-message">
            Submit Your PAN Card to View TDS Returns
          </div>
          <div style={{ margin: '10px' }}>
            <button
              className="btn d-grid mt-4 py-2 pan-submit-button"
              onClick={(e) => {
                setShowPanDetails(true);
              }}
            >
              Submit PAN
            </button>
          </div>
        </div>
      </div>
      <Offcanvas
        show={showPanDetails}
        onHide={() => {
          closePanDetails();
        }}
        placement="bottom"
        style={{ height: 'auto' }}
        className="custom-offcanvas"
      >
        <Offcanvas.Header closeButton>
          <Offcanvas.Title>
            <b>Link Your PAN</b>
          </Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body>
          <div className="centered-form">
            <Form onSubmit={handleLinkPan}>
              <Form.Group className="mb-3">
                <InputGroup className="custom-input-group">
                  <InputGroup.Text className="custom-input-icon">
                    <img
                      src={UserVector}
                      alt="Name"
                      className="disabled-icon"
                    />
                  </InputGroup.Text>
                  <Form.Control
                    type="text"
                    placeholder="Name"
                    value={panName}
                    disabled
                    onChange={(e) => setPanName(e.target.value)}
                    className="custom-input"
                  />
                </InputGroup>
              </Form.Group>
              <Form.Group className="mb-3">
                <InputGroup
                  className="custom-input-group"
                  style={{
                    border:
                      panNumber.length > 0 && !isPanValid
                        ? '1px solid red'
                        : '1px solid #ced4da',
                  }}
                >
                  <InputGroup.Text className="custom-input-icon">
                    <img src={PanCard} alt="PAN Card" />
                  </InputGroup.Text>
                  <Form.Control
                    type="text"
                    placeholder="Enter PAN Number"
                    value={panNumber}
                    onChange={handlePanNumberChange}
                    className="custom-input"
                    style={{ textTransform: 'uppercase' }}
                    maxLength={10}
                  />
                </InputGroup>
              </Form.Group>
              <Form.Group className="mb-3">
                <InputGroup
                  className="custom-input-group"
                  style={{
                    border:
                      confirmPanNumber.length > 0 &&
                      (!isConfirmPanValid || !doPansMatch)
                        ? '1px solid red'
                        : '1px solid #ced4da',
                  }}
                >
                  <InputGroup.Text className="custom-input-icon">
                    <img src={PanCard} alt="PAN Card" />
                  </InputGroup.Text>
                  <Form.Control
                    type="text"
                    placeholder="Re-Enter PAN"
                    value={confirmPanNumber}
                    onChange={handleConfirmPanChange}
                    className="custom-input"
                    style={{ textTransform: 'uppercase' }}
                    maxLength={10}
                  />
                </InputGroup>
              </Form.Group>
              <div className="text-start mb-2">
                {showErrorIcon ? (
                  <>
                    <img
                      src={alertIcon}
                      alt="alert"
                      style={{ width: '24px', height: '24px' }}
                    />
                    <span
                      className="text-danger"
                      style={{ marginLeft: '5px', fontSize: '14px' }}
                    >
                      {apiError || getPanErrorMessage()}
                    </span>
                  </>
                ) : (
                  <>
                    <img src={BlubVector} alt="Blub" className="blub-image" />
                    <span
                      className="text-start pan-text"
                      style={{ marginLeft: '5px', fontSize: '14px' }}
                    >
                      PAN Name Must match with KYC Name
                    </span>
                  </>
                )}
              </div>
              <div className="d-grid">
                <SubmitButton
                  text="Link PAN"
                  loading={isLoading}
                  disabled={!isFormValid}
                />
              </div>
            </Form>
          </div>
        </Offcanvas.Body>
      </Offcanvas>
    </>
  );
}
