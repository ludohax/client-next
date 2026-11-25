import type { MissingRequest } from '@/lib/models';
import type { DepositOrder } from '@/lib/models';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Badge,
  Button,
  Card,
  Form,
  InputGroup,
  Modal,
  Spinner,
} from 'react-bootstrap';
import { useNavigate } from '@/lib/navigation';
import { API_URL, assertSession, getAuthHeaders, getHeader } from '../utils';

const STATUS_VARIANTS: Record<string, string> = {
  pending: 'warning',
  reviewing: 'info',
  docs_required: 'primary',
  docs_uploaded: 'info',
  documents_ready: 'info',
  documents_sent_to_pg: 'secondary',
  resolved: 'success',
  rejected: 'danger',
  user_resolved: 'secondary',
};

const CLOSED_STATUSES = new Set(['rejected', 'resolved', 'user_resolved']);

const MANUAL_STATUS_HINTS: Record<string, string> = {
  need_screenshot:
    'Screenshot needed. Please upload screenshot from the gateway link.',
  screenshot_submitted:
    'Screenshot submitted successfully. Please wait for review.',
  need_pdf_video: 'Additional documents are required for this request.',
  pdf_video_submitted:
    'Documents submitted successfully. Please wait while the team reviews them.',
  duplicate_success:
    'This payment looks like a duplicate success case and is under review.',
  wrong_order:
    'Uploaded proof does not match this order. Please re-check and upload again.',
};
const DEFAULT_DOCS_REQUIRED_NOTE =
  'Upload the statement PDF and a video recorded from a different phone (camera recording of the payment app). / स्टेटमेंट PDF और दूसरे फोन से रिकॉर्ड किया गया वीडियो (पेमेंट ऐप की कैमरा रिकॉर्डिंग) अपलोड करें।';

const MANUAL_STATUS_STYLES: Record<string, React.CSSProperties> = {
  default: {
    backgroundColor: '#EEF2FF',
    border: '1px solid #C7D2FE',
    color: '#312E81',
  },
  screenshot_submitted: {
    backgroundColor: '#ECFDF3',
    border: '1px solid #86EFAC',
    color: '#166534',
  },
  need_pdf_video: {
    backgroundColor: '#FFF7ED',
    border: '1px solid #FDBA74',
    color: '#9A3412',
  },
};

const formatDate = (value: string | number | Date) => {
  if (!value) return '-';
  return new Date(value).toLocaleDateString(undefined, {
    dateStyle: 'medium',
  });
};

function MissingDepositRequest({
  onError,
  initialPendingDeposit,
}: {
  onError: (message: string) => void;
  initialPendingDeposit: DepositOrder | null;
}) {
  const navigate = useNavigate();
  const [checkAmount, setCheckAmount] = useState(
    initialPendingDeposit?.amount ? String(initialPendingDeposit.amount) : '',
  );
  const [paidAt, setPaidAt] = useState('');
  const [requests, setRequests] = useState<MissingRequest[]>([]);
  const [loadingRequests, setLoadingRequests] = useState(true);
  const [resolvingId, setResolvingId] = useState<string | null>(null);
  const [confirmResolveId, setConfirmResolveId] = useState<string | null>(null);
  const [expandedDetails, setExpandedDetails] = useState(() => new Set());

  const selectedResolveRequest = useMemo(
    () =>
      confirmResolveId
        ? requests.find((item) => item.id === confirmResolveId)
        : null,
    [confirmResolveId, requests],
  );

  const fetchRequests = useCallback(async () => {
    try {
      setLoadingRequests(true);
      const response = await fetch(`${API_URL}/user/missing-deposit`, {
        mode: 'cors',
        headers: getHeader(),
      });
      const body = await response.json();
      assertSession(body);
      if (body.success) {
        setRequests(body.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingRequests(false);
    }
  }, []);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  useEffect(() => {
    if (initialPendingDeposit?.amount) {
      setCheckAmount(String(initialPendingDeposit.amount));
    }
  }, [initialPendingDeposit]);

  const handleFindDeposit = (e: { preventDefault: () => void }) => {
    e.preventDefault();
    const numericAmount = Number(checkAmount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      onError?.('Enter a valid amount to search.');
      return;
    }
    if (!paidAt) {
      onError?.('Select the time you made the payment.');
      return;
    }
    const paidAtDate = new Date(paidAt);
    if (Number.isNaN(paidAtDate.valueOf())) {
      onError?.('Enter a valid payment time.');
      return;
    }
    const paidAtIso = paidAtDate.toISOString();
    const params = new URLSearchParams();
    params.set('amount', String(numericAmount));
    params.set('paid_at', paidAtIso);
    navigate(`/missing-deposit/select?${params.toString()}`, {
      state: { amount: numericAmount, paidAt: paidAtIso },
    });
  };

  const handleResolve = async (id: string) => {
    if (resolvingId) return;
    setConfirmResolveId(null);
    try {
      setResolvingId(id);
      const response = await fetch(
        `${API_URL}/user/missing-deposit/${id}/resolve`,
        {
          method: 'PATCH',
          mode: 'cors',
          headers: getAuthHeaders(),
        },
      );
      const body = await response.json();
      assertSession(body);
      if (!body.success) {
        throw new Error(body.err || 'Unable to mark as resolved.');
      }
      setRequests((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, status: 'user_resolved' } : item,
        ),
      );
    } catch (err) {
      onError?.(
        (err instanceof Error && err.message) || 'Unable to mark as resolved.',
      );
    } finally {
      setResolvingId(null);
    }
  };

  const toggleDetails = (id: string) => {
    if (!id) return;
    setExpandedDetails((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const openGatewayUpload = (request: MissingRequest) => {
    const uploadUrl = String(request?.paymentUploadUrl || '').trim();
    if (!uploadUrl) return;
    window.location.assign(uploadUrl);
  };

  const getGatewayDocumentsUploadUrl = (request: MissingRequest) => {
    // only gateways with proof upload on their payment page (inboxo_pay /
    // niripay); others always use our in-app documents page
    if (!request?.supportsGatewayUpload) return '';
    const paymentUrl = String(request?.paymentUrl || '').trim();
    if (paymentUrl) {
      return paymentUrl.endsWith('/')
        ? `${paymentUrl}upload-documents`
        : `${paymentUrl}/upload-documents`;
    }

    const screenshotUploadUrl = String(request?.paymentUploadUrl || '').trim();
    if (!screenshotUploadUrl) return '';
    return screenshotUploadUrl.replace(/\/upload\/?$/i, '/upload-documents');
  };

  const openGatewayDocumentsUpload = (request: MissingRequest) => {
    const uploadUrl = getGatewayDocumentsUploadUrl(request);
    if (!uploadUrl) return;
    window.location.assign(uploadUrl);
  };

  return (
    <>
      <Card className="mt-3" style={{ border: '1px solid #ededed' }}>
        <Card.Body>
          <div className="text-start">
            <h2
              style={{
                fontSize: '18px',
                fontFamily: 'Poppins',
                marginBottom: '4px',
              }}
            >
              Find your deposit
            </h2>
            <div
              className="text-muted"
              style={{ fontSize: '13px', lineHeight: 1.4 }}
            >
              Enter amount and payment time. We&apos;ll show matching deposit
              attempts.
            </div>
          </div>

          <Form onSubmit={handleFindDeposit} className="mt-3">
            <Form.Group controlId="missingDepositCheckAmount">
              <Form.Label className="text-start">Amount</Form.Label>
              <InputGroup>
                <InputGroup.Text>₹</InputGroup.Text>
                <Form.Control
                  type="number"
                  min="0"
                  placeholder="Enter amount"
                  value={checkAmount}
                  onChange={(e) => setCheckAmount(e.target.value)}
                  disabled={loadingRequests}
                  style={{ fontFamily: 'Poppins', textAlign: 'left' }}
                />
              </InputGroup>
            </Form.Group>
            <Form.Group controlId="missingDepositPaidAt" className="mt-2">
              <Form.Label className="text-start">Paid at</Form.Label>
              <InputGroup>
                <InputGroup.Text>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    width="14"
                    height="14"
                    fill="none"
                    stroke="#6B7280"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 7v5l3 3" />
                  </svg>
                </InputGroup.Text>
                <Form.Control
                  type="datetime-local"
                  value={paidAt}
                  onChange={(e) => setPaidAt(e.target.value)}
                  disabled={loadingRequests}
                  style={{ fontFamily: 'Poppins' }}
                />
              </InputGroup>
              <Form.Text muted>
                Enter the approximate time you made the payment.
              </Form.Text>
            </Form.Group>
            <div className="d-grid mt-3">
              <Button
                variant="warning"
                type="submit"
                disabled={loadingRequests}
                className="fw-bold"
              >
                Find My Deposit
              </Button>
            </div>
            <div
              className="text-start text-muted mt-2"
              style={{ fontSize: '11px' }}
            >
              Most missing deposits are resolved within 10–30 minutes.
            </div>
          </Form>
        </Card.Body>
      </Card>

      <div className="mt-4 text-start">
        <div className="d-flex justify-content-between align-items-center mb-2">
          <div className="fw-semibold" style={{ fontSize: '14px' }}>
            Recent requests
          </div>
          {loadingRequests && <Spinner size="sm" animation="border" />}
        </div>
        {!requests?.length ? (
          <div className="text-muted" style={{ fontSize: '13px' }}>
            You don&apos;t have any requests yet. Enter your deposit amount
            above to get started.
          </div>
        ) : (
          requests.map((item) => {
            const statusLabel =
              item.status === 'user_resolved'
                ? 'Resolved'
                : item.status === 'pending'
                ? 'Pending'
                : item.status === 'reviewing'
                ? 'Reviewing'
                : item.status === 'docs_required'
                ? 'Documents required'
                : item.status === 'docs_uploaded'
                ? 'Docs uploaded'
                : item.status === 'documents_ready'
                ? 'Documents ready'
                : item.status === 'documents_sent_to_pg'
                ? 'Sent to PG'
                : item.status === 'resolved'
                ? 'Resolved'
                : item.status === 'rejected'
                ? 'Rejected'
                : item.status?.replace('_', ' ') || 'Pending';
            const isDetailsExpanded = expandedDetails.has(item.id);
            const showActions = !['resolved', 'user_resolved'].includes(
              item.status,
            );
            const canUploadScreenshotToGateway =
              !['resolved', 'user_resolved', 'rejected'].includes(
                item.status,
              ) &&
              !['docs_required', 'docs_uploaded'].includes(item.status) &&
              Boolean(item.supportsGatewayUpload ?? item.isInboxoPay) &&
              Boolean(item.paymentUploadUrl);
            const docsManageUploadUrl = [
              'docs_required',
              'docs_uploaded',
            ].includes(item.status)
              ? getGatewayDocumentsUploadUrl(item)
              : '';
            const manualVerificationStatus = String(
              item.inboxoPayManualVerificationStatus || '',
            )
              .trim()
              .toLowerCase();
            const manualStatusHint =
              MANUAL_STATUS_HINTS[manualVerificationStatus] || '';
            const manualStatusStyle =
              MANUAL_STATUS_STYLES[manualVerificationStatus] ||
              MANUAL_STATUS_STYLES.default;
            const requiredLabels = Array.isArray(item.docsRequiredItems)
              ? item.docsRequiredItems
                  .map((doc) => doc?.label)
                  .filter(Boolean)
                  .join(', ')
              : '';
            return (
              <div
                key={item.id}
                className="mb-3"
                style={{
                  border: '1px solid #f1f1f1',
                  borderRadius: '12px',
                  padding: '12px',
                  backgroundColor: '#fff',
                }}
              >
                <div className="d-flex justify-content-between align-items-center">
                  <div className="fw-semibold" style={{ fontSize: '13px' }}>
                    UTR: {item.utr}
                  </div>
                  <Badge
                    bg={STATUS_VARIANTS[item.status] || 'secondary'}
                    style={{ fontSize: '11px', padding: '6px 10px' }}
                  >
                    {statusLabel}
                  </Badge>
                </div>
                {Number.isFinite(item.amount) && (
                  <div
                    className="fw-semibold"
                    style={{ fontSize: '18px', color: '#111827' }}
                  >
                    ₹{item.amount}
                  </div>
                )}
                <div className="text-muted" style={{ fontSize: '12px' }}>
                  Created {formatDate(item.paymentTime)} · Updated{' '}
                  {formatDate(item.updatedAt)}
                </div>
                {manualStatusHint && !CLOSED_STATUSES.has(item.status) && (
                  <div
                    className="mt-2 p-2"
                    style={{
                      borderRadius: '8px',
                      fontSize: '12px',
                      lineHeight: 1.45,
                      ...manualStatusStyle,
                    }}
                  >
                    <div className="fw-semibold" style={{ fontSize: '12px' }}>
                      Payment Update
                    </div>
                    <div>{manualStatusHint}</div>
                  </div>
                )}
                {item.inboxoPayRemarks && !CLOSED_STATUSES.has(item.status) && (
                  <div
                    className="mt-2 p-2"
                    style={{
                      borderRadius: '8px',
                      fontSize: '12px',
                      lineHeight: 1.45,
                      backgroundColor: '#F0F9FF',
                      border: '1px solid #BAE6FD',
                      color: '#0C4A6E',
                    }}
                  >
                    <div className="fw-semibold" style={{ fontSize: '12px' }}>
                      Remarks
                    </div>
                    <div>{item.inboxoPayRemarks}</div>
                  </div>
                )}
                {showActions && (
                  <div className="d-flex justify-content-between align-items-center mt-2">
                    <Button
                      size="sm"
                      variant="link"
                      className="p-0"
                      onClick={() => toggleDetails(item.id)}
                      style={{ fontSize: '11px', color: '#9CA3AF' }}
                    >
                      {isDetailsExpanded
                        ? '▾ Technical details'
                        : '▸ Technical details'}
                    </Button>
                    <div className="d-flex align-items-center gap-2">
                      {canUploadScreenshotToGateway && (
                        <Button
                          size="sm"
                          variant="warning"
                          onClick={() => openGatewayUpload(item)}
                          style={{ fontSize: '12px' }}
                        >
                          Upload screenshot
                        </Button>
                      )}
                      {['pending', 'reviewing'].includes(item.status) && (
                        <Button
                          size="sm"
                          variant="outline-success"
                          disabled={!!resolvingId}
                          onClick={() => setConfirmResolveId(item.id)}
                          style={{ fontSize: '12px' }}
                        >
                          {resolvingId === item.id ? (
                            <>
                              <Spinner
                                size="sm"
                                animation="border"
                                className="me-2"
                              />
                              Closing...
                            </>
                          ) : (
                            <>
                              <span className="me-1">✓</span>
                              {Number.isFinite(item.amount)
                                ? `I’ve received ₹${item.amount}`
                                : 'I’ve received the money'}
                            </>
                          )}
                        </Button>
                      )}
                    </div>
                  </div>
                )}
                {isDetailsExpanded && item.orderId && (
                  <div className="text-muted" style={{ fontSize: '12px' }}>
                    Order ID: {item.orderId}
                  </div>
                )}
                {['docs_required', 'docs_uploaded'].includes(item.status) && (
                  <div className="mt-2 text-start">
                    {(item.docsRequiredNote || DEFAULT_DOCS_REQUIRED_NOTE) && (
                      <div className="text-muted" style={{ fontSize: '12px' }}>
                        {item.docsRequiredNote || DEFAULT_DOCS_REQUIRED_NOTE}
                      </div>
                    )}
                    {requiredLabels && (
                      <div className="text-muted" style={{ fontSize: '12px' }}>
                        Requested: {requiredLabels}
                      </div>
                    )}
                    <div className="d-flex flex-wrap gap-2 mt-2">
                      {docsManageUploadUrl ? (
                        <>
                          <Button
                            size="sm"
                            variant="warning"
                            onClick={() => openGatewayDocumentsUpload(item)}
                            style={{ fontSize: '12px' }}
                          >
                            Manage/Upload Documents
                          </Button>
                        </>
                      ) : (
                        <Button
                          size="sm"
                          variant="warning"
                          onClick={() =>
                            navigate(`/missing-deposit/documents/${item.id}`, {
                              state: { request: item },
                            })
                          }
                          style={{ fontSize: '12px' }}
                        >
                          Manage documents
                        </Button>
                      )}
                    </div>
                    {Array.isArray(item.additionalUploads) &&
                    item.additionalUploads.length ? (
                      <div
                        className="text-muted mt-2"
                        style={{ fontSize: '12px' }}
                      >
                        Uploaded:{' '}
                        {item.additionalUploads
                          .map((file) => file.fileName || 'file')
                          .join(', ')}
                      </div>
                    ) : null}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      <Modal
        show={!!confirmResolveId}
        onHide={() => setConfirmResolveId(null)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title style={{ fontFamily: 'Poppins', fontSize: '16px' }}>
            <span className="me-2" aria-hidden="true">
              ✓
            </span>
            Confirm closure
          </Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ fontFamily: 'Poppins', fontSize: '13px' }}>
          Have you received{' '}
          {Number.isFinite(selectedResolveRequest?.amount)
            ? `₹${selectedResolveRequest?.amount}`
            : 'the amount'}{' '}
          in your wallet? This will close the request and can&apos;t be undone.
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="outline-secondary"
            size="sm"
            onClick={() => setConfirmResolveId(null)}
          >
            Cancel
          </Button>
          <Button
            variant="warning"
            size="sm"
            disabled={!!resolvingId}
            onClick={() => confirmResolveId && handleResolve(confirmResolveId)}
          >
            {resolvingId ? (
              <>
                <Spinner size="sm" animation="border" className="me-2" />
                Marking...
              </>
            ) : (
              'Yes, close this request'
            )}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}

export default MissingDepositRequest;
