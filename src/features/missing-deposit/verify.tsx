import { useContext, useEffect, useRef, useState } from 'react';
import {
  DepositOrder,
  useLocation,
  useNavigate,
  useSearchParams,
} from '@/lib/navigation';
import { Badge, Button, Card, Form, Modal, Spinner } from 'react-bootstrap';
import HeaderSection from '../../components/HeaderSection';
import { UserContext } from '../../hook/User';
import { API_URL, assertSession, getAuthHeaders, getHeader } from '../../utils';

const STATUS_VARIANTS: Record<string, string> = {
  pending: 'warning',
  cancelled: 'secondary',
  failed: 'danger',
  expired: 'secondary',
  resolved: 'success',
};

const STATUS_LABELS: Record<string, string> = {
  pending: 'Pending',
  cancelled: 'Not completed',
  failed: 'Failed',
  expired: 'Expired',
  resolved: 'Resolved',
};

const REQUEST_STATUS_LABELS: Record<string, string> = {
  pending: 'Pending',
  reviewing: 'Reviewing',
  docs_required: 'Docs required',
  docs_uploaded: 'Docs uploaded',
  documents_ready: 'Documents ready',
  documents_sent_to_pg: 'Sent to PG',
  resolved: 'Resolved',
  rejected: 'Rejected',
  user_resolved: 'Resolved',
};

const DOCUMENT_UPLOAD_REQUEST_STATUSES = new Set([
  'docs_required',
  'docs_uploaded',
]);

const MAX_UPLOAD_BYTES = 3 * 1024 * 1024;

const formatDateTime = (value: string | number | Date | undefined) => {
  if (!value) return '-';
  return new Date(value).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
};

const normalizeOrder = (item: DepositOrder | null) => {
  if (!item) return null;
  return {
    ...item,
    orderId: item.orderId || item.order_id || '',
    createdAt: item.createdAt || item.created_at,
    payment_link: item.payment_link || item.paymentLink || '',
    status: String(item.status || '').toLowerCase(),
    missingDepositId:
      item.missingDepositId || item.missing_deposit_id || undefined,
    missingDepositStatus: String(
      item.missingDepositStatus || item.missing_deposit_status || '',
    ).toLowerCase(),
  };
};

export default function MissingDepositVerifyPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('order_id');
  const initialOrder = location.state?.order || null;

  const [order, setOrder] = useState(() => normalizeOrder(initialOrder));
  const [loadingOrder, setLoadingOrder] = useState(!initialOrder);
  const [utr, setUtr] = useState('');
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);
  const [screenshotName, setScreenshotName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [emailInput, setEmailInput] = useState('');
  const [emailError, setEmailError] = useState('');
  const [savingEmail, setSavingEmail] = useState(false);
  const [pendingSubmit, setPendingSubmit] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { userInCtx, updateEmail } = useContext(UserContext);
  const canOpenDocumentsPage = DOCUMENT_UPLOAD_REQUEST_STATUSES.has(
    order?.missingDepositStatus ?? '',
  );

  const handleUploadScreenshot = () => {
    if (!order?.payment_link) return;
    const url = order.payment_link.endsWith('/')
      ? `${order.payment_link}upload`
      : `${order.payment_link}/upload`;
    window.location.assign(url);
  };

  const handleManageDocuments = () => {
    if (!order?.payment_link) return;
    const url = order.payment_link.endsWith('/')
      ? `${order.payment_link}upload-documents`
      : `${order.payment_link}/upload-documents`;
    window.location.assign(url);
  };

  const handleSubmitUtrOnGateway = () => {
    if (!order?.payment_link) return;
    window.location.assign(order.payment_link);
  };

  // proof upload on the gateway page only for gateways that support it
  const gatewaySupportsUpload =
    Boolean(order?.supports_gateway_upload) && Boolean(order?.payment_link);
  // payremixlabs has no upload page, but the payment page takes the UTR
  const gatewayTakesUtr =
    Boolean(order?.takes_utr_on_gateway) && Boolean(order?.payment_link);
  const canManageDocumentsOnGateway =
    ['docs_required', 'docs_uploaded'].includes(
      order?.missingDepositStatus ?? '',
    ) && gatewaySupportsUpload;

  const handleExistingRequestNavigation = () => {
    if (canManageDocumentsOnGateway) {
      handleManageDocuments();
      return;
    }
    if (order?.missingDepositId && canOpenDocumentsPage) {
      navigate(`/missing-deposit/documents/${order.missingDepositId}`);
      return;
    }
    navigate('/missing-deposit');
  };

  useEffect(() => {
    const fetchOrder = async () => {
      if (!orderId || initialOrder) return;
      try {
        setLoadingOrder(true);
        const params = new URLSearchParams();
        params.set('order_id', orderId);
        params.set('page', '1');
        params.set('page_size', '1');
        const response = await fetch(`${API_URL}/user/deposits?${params}`, {
          mode: 'cors',
          headers: getHeader(),
        });
        const body = await response.json();
        assertSession(body);
        if (!body.success) {
          throw new Error(body.err || 'Unable to load deposit.');
        }
        setOrder(normalizeOrder(body.data?.[0] || null));
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingOrder(false);
      }
    };
    fetchOrder();
  }, [orderId, initialOrder]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      if (file.size > MAX_UPLOAD_BYTES) {
        setErrorMessage('Image is too large. Please use a smaller screenshot.');
        return;
      }
      setScreenshotFile(file);
      setScreenshotName(file.name);
      setErrorMessage('');
    } catch (err) {
      setErrorMessage('Unable to read screenshot.');
    }
  };

  const submitRequest = async () => {
    if (submitting) return;
    if (!order?.orderId) return;
    if (order?.missingDepositId) {
      const statusLabel =
        REQUEST_STATUS_LABELS[order.missingDepositStatus ?? ''] ||
        order.missingDepositStatus ||
        'created';
      setErrorMessage(
        `A missing deposit request already exists for this order (${statusLabel}).`,
      );
      return;
    }
    if (!utr || !screenshotFile) {
      setErrorMessage('Please add UTR and screenshot.');
      return;
    }

    try {
      setSubmitting(true);
      setSuccessMessage('');
      setErrorMessage('');
      const formData = new FormData();
      formData.append('utr', utr);
      formData.append('orderId', order.orderId);
      formData.append('screenshot', screenshotFile);

      const response = await fetch(`${API_URL}/user/missing-deposit`, {
        method: 'POST',
        mode: 'cors',
        headers: getAuthHeaders(),
        body: formData,
      });
      const body = await response.json();
      assertSession(body);
      if (!body.success) {
        if (body.code === 'EMAIL_REQUIRED') {
          setShowEmailModal(true);
          setPendingSubmit(true);
          return;
        }
        throw new Error(body.err || 'Could not submit request.');
      }

      setSuccessMessage(
        body.message ||
          'Request submitted. We will review and update you shortly.',
      );
      setUtr('');
      setScreenshotFile(null);
      setScreenshotName('');
      navigate('/missing-deposit', { replace: true });
    } catch (err) {
      setErrorMessage(
        (err instanceof Error && err.message) || 'Unable to submit request.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (e: { preventDefault: () => void }) => {
    e.preventDefault();
    if (!userInCtx?.email) {
      setShowEmailModal(true);
      setPendingSubmit(true);
      return;
    }
    submitRequest();
  };

  const handleSaveEmail = async () => {
    if (savingEmail) return;
    const trimmedEmail = emailInput.trim().toLowerCase();
    const emailRegex =
      // eslint-disable-next-line no-useless-escape
      /(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))/;
    if (!trimmedEmail || !emailRegex.test(trimmedEmail)) {
      setEmailError('Enter a valid email address.');
      return;
    }
    try {
      setSavingEmail(true);
      setEmailError('');
      const response = await fetch(`${API_URL}/user/profile`, {
        method: 'PATCH',
        mode: 'cors',
        headers: getHeader(),
        body: JSON.stringify({ email: trimmedEmail }),
      });
      const body = await response.json();
      assertSession(body);
      if (!body.success) {
        throw new Error(body.err || 'Unable to update email.');
      }
      updateEmail(trimmedEmail);
      setShowEmailModal(false);
      setEmailInput('');
      if (pendingSubmit) {
        setPendingSubmit(false);
        submitRequest();
      }
    } catch (err) {
      setEmailError(
        (err instanceof Error && err.message) || 'Unable to update email.',
      );
    } finally {
      setSavingEmail(false);
    }
  };

  return (
    <>
      <HeaderSection
        title="Verify Payment"
        amount={false}
        showBackButton={true}
        backUrl="/missing-deposit/select"
        showLogo={false}
        showPlayIcon={false}
        showSupportIcon={true}
        onBackButtonClick={() => navigate(-1)}
      />
      <div className="flex-grow-1 d-flex flex-column justify-content-start">
        <div className="px-3">
          <Card className="mt-3" style={{ border: '1px solid #ededed' }}>
            <Card.Body>
              <div className="text-start">
                <div className="fw-semibold" style={{ fontSize: '16px' }}>
                  Verify your payment
                </div>
                <div className="text-muted" style={{ fontSize: '13px' }}>
                  Upload your payment proof and UTR for the selected deposit.
                  Our team will verify and credit it if eligible.
                </div>
              </div>

              {loadingOrder ? (
                <div className="mt-3">
                  <Spinner size="sm" animation="border" />
                </div>
              ) : !order ? (
                <div className="text-muted mt-3" style={{ fontSize: '13px' }}>
                  We couldn&apos;t find that deposit. Please go back and select
                  the order again.
                </div>
              ) : (
                <>
                  <div
                    className="text-start p-3 rounded-3 mt-3"
                    style={{
                      backgroundColor: '#F9FAFB',
                      border: '1px solid #E5E7EB',
                    }}
                  >
                    <div className="d-flex justify-content-between align-items-center">
                      <div className="fw-semibold" style={{ fontSize: '15px' }}>
                        Selected deposit
                      </div>
                      <Badge
                        bg={STATUS_VARIANTS[order.status ?? ''] || 'secondary'}
                      >
                        {STATUS_LABELS[order.status ?? ''] || 'Pending'}
                      </Badge>
                    </div>
                    <div style={{ fontSize: '13px', color: '#111827' }}>
                      Amount: ₹{order.amount}
                    </div>
                    <div
                      style={{
                        fontSize: '13px',
                        color: '#6B7280',
                        wordBreak: 'break-all',
                      }}
                    >
                      Order ID: {order.orderId}
                    </div>
                    <div style={{ fontSize: '13px', color: '#6B7280' }}>
                      Created: {formatDateTime(order.createdAt)}
                    </div>
                  </div>

                  {order.status === 'resolved' ? (
                    <div className="mt-3">
                      <div className="text-muted" style={{ fontSize: '13px' }}>
                        This deposit is already resolved.
                      </div>
                      {gatewaySupportsUpload ? (
                        <div className="mt-2">
                          <Button
                            variant="warning"
                            size="sm"
                            onClick={handleUploadScreenshot}
                          >
                            Upload screenshot
                          </Button>
                        </div>
                      ) : gatewayTakesUtr ? (
                        <div className="mt-2">
                          <Button
                            variant="warning"
                            size="sm"
                            onClick={handleSubmitUtrOnGateway}
                          >
                            Submit UTR
                          </Button>
                        </div>
                      ) : null}
                    </div>
                  ) : order.missingDepositId ? (
                    <div className="mt-3">
                      <div className="text-danger" style={{ fontSize: '13px' }}>
                        A missing deposit request already exists for this order
                        (
                        {REQUEST_STATUS_LABELS[
                          order.missingDepositStatus ?? ''
                        ] ||
                          order.missingDepositStatus ||
                          'created'}
                        ).
                      </div>
                      <div className="mt-2">
                        <div className="d-flex flex-wrap gap-2">
                          {gatewaySupportsUpload &&
                          !canManageDocumentsOnGateway ? (
                            <Button
                              variant="warning"
                              size="sm"
                              onClick={handleUploadScreenshot}
                            >
                              Upload screenshot
                            </Button>
                          ) : null}
                          {gatewayTakesUtr ? (
                            <Button
                              variant="warning"
                              size="sm"
                              onClick={handleSubmitUtrOnGateway}
                            >
                              Submit UTR
                            </Button>
                          ) : null}
                          <Button
                            variant="outline-secondary"
                            size="sm"
                            onClick={handleExistingRequestNavigation}
                          >
                            {canManageDocumentsOnGateway
                              ? 'Manage/Upload Documents'
                              : canOpenDocumentsPage
                              ? 'Continue request'
                              : 'Go to requests'}
                          </Button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <Form onSubmit={handleSubmit} className="mt-3">
                      <div className="d-flex flex-column gap-3">
                        <Form.Group controlId="missingDepositUTR">
                          <Form.Label className="text-start">UTR</Form.Label>
                          <Form.Control
                            type="text"
                            placeholder="Enter UTR from your bank SMS"
                            value={utr}
                            onChange={(e) => setUtr(e.target.value.trim())}
                            disabled={submitting}
                            style={{ fontFamily: 'Poppins' }}
                          />
                          <Form.Text muted>
                            12-digit reference from your bank app/SMS.
                          </Form.Text>
                        </Form.Group>

                        <Form.Group controlId="missingDepositScreenshot">
                          <Form.Label className="text-start">
                            Payment Screenshot
                          </Form.Label>
                          <div className="d-grid gap-2">
                            <Button
                              type="button"
                              variant="warning"
                              className="fw-bold"
                              onClick={() => fileInputRef.current?.click()}
                              disabled={submitting}
                              style={{ color: '#111827' }}
                            >
                              {screenshotName
                                ? 'Replace screenshot'
                                : 'Upload screenshot'}
                            </Button>
                            <Form.Control
                              ref={fileInputRef}
                              type="file"
                              accept="image/*"
                              onChange={handleFileChange}
                              disabled={submitting}
                              className="visually-hidden"
                              aria-hidden="true"
                              tabIndex={-1}
                            />
                          </div>
                          <Form.Text muted>JPG or PNG, max 3 MB.</Form.Text>
                          {screenshotName ? (
                            <div
                              className="text-success mt-1"
                              style={{ fontSize: '12px' }}
                            >
                              {screenshotName} added
                            </div>
                          ) : null}
                        </Form.Group>

                        <div className="d-grid">
                          <Button
                            variant="warning"
                            type="submit"
                            disabled={submitting}
                            className="fw-bold"
                            style={{ color: '#111827' }}
                          >
                            {submitting ? (
                              <>
                                <Spinner
                                  size="sm"
                                  animation="border"
                                  className="me-2"
                                />
                                Submitting...
                              </>
                            ) : (
                              'Submit for verification'
                            )}
                          </Button>
                        </div>

                        {errorMessage && (
                          <div
                            className="text-danger text-start"
                            style={{ fontSize: '13px' }}
                          >
                            {errorMessage}
                          </div>
                        )}
                        {successMessage && (
                          <div
                            className="text-success text-start"
                            style={{ fontSize: '13px' }}
                          >
                            {successMessage}
                          </div>
                        )}
                      </div>
                    </Form>
                  )}
                </>
              )}
            </Card.Body>
          </Card>
        </div>
      </div>

      <Modal
        show={showEmailModal}
        onHide={() => {
          setShowEmailModal(false);
          setPendingSubmit(false);
        }}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title style={{ fontFamily: 'Poppins', fontSize: '16px' }}>
            Add your email
          </Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ fontFamily: 'Poppins', fontSize: '13px' }}>
          <Form.Group controlId="missingDepositEmail">
            <Form.Label>Email address</Form.Label>
            <Form.Control
              type="email"
              placeholder="you@example.com"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              disabled={savingEmail}
            />
            <Form.Text muted>
              We&apos;ll link this to your profile for updates.
            </Form.Text>
          </Form.Group>
          {emailError && (
            <div className="text-danger mt-2" style={{ fontSize: '12px' }}>
              {emailError}
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="outline-secondary"
            size="sm"
            onClick={() => {
              setShowEmailModal(false);
              setPendingSubmit(false);
            }}
            disabled={savingEmail}
          >
            Cancel
          </Button>
          <Button
            variant="warning"
            size="sm"
            onClick={handleSaveEmail}
            disabled={savingEmail}
          >
            {savingEmail ? (
              <>
                <Spinner size="sm" animation="border" className="me-2" />
                Saving...
              </>
            ) : (
              'Save email'
            )}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}
