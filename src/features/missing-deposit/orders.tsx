import type { DepositOrder } from '@/lib/models';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from '@/lib/navigation';
import { Badge, Button, Card, Spinner } from 'react-bootstrap';
import HeaderSection from '../../components/HeaderSection';
import { API_URL, assertSession, getHeader } from '../../utils';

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
  resolved: 'Resolved (credited)',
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

const STATUS_TOOLTIPS: Record<string, string> = {
  cancelled:
    'This payment was not completed, but you can still submit proof if money was deducted.',
  expired:
    'This payment was not completed, but you can still submit proof if money was deducted.',
  failed:
    'This payment was not completed, but you can still submit proof if money was deducted.',
};

const WINDOW_MINUTES = 20;
const END_BUFFER_MINUTES = 1;
const TIME_ADJUSTMENTS = [-10, -5, 5, 10];

const formatDateTime = (value: string | number | Date | undefined) => {
  if (!value) return '-';
  return new Date(value).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
};

const normalizeOrder = (item: DepositOrder) => ({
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
});

export default function MissingDepositOrdersPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const amountParam = searchParams.get('amount');
  const paidAtParam = searchParams.get('paid_at');
  const amountFromState = location.state?.amount;
  const paidAtFromState = location.state?.paidAt;

  const amountRaw = amountParam || amountFromState || '';
  const numericAmount = Number(amountRaw);
  const hasAmount = Number.isFinite(numericAmount) && numericAmount > 0;

  const paidAtRaw = paidAtParam || paidAtFromState || '';
  const paidAtInitial = paidAtRaw ? new Date(paidAtRaw) : null;
  const hasPaidAt = !!paidAtInitial && !Number.isNaN(paidAtInitial.valueOf());

  const [paidAt, setPaidAt] = useState(hasPaidAt ? paidAtInitial : null);
  const [orders, setOrders] = useState<DepositOrder[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (!paidAtParam) return;
    const next = new Date(paidAtParam);
    if (!Number.isNaN(next.valueOf())) {
      setPaidAt(next);
    }
  }, [paidAtParam]);

  const paidAtLabel = useMemo(() => {
    if (!paidAt) return '-';
    return formatDateTime(paidAt);
  }, [paidAt]);
  const startTimeLabel = useMemo(() => {
    if (!paidAt) return '-';
    const startTime = new Date(paidAt.getTime() - WINDOW_MINUTES * 60 * 1000);
    return formatDateTime(startTime);
  }, [paidAt]);
  const endTimeLabel = useMemo(() => {
    if (!paidAt) return '-';
    const endTime = new Date(paidAt.getTime() + END_BUFFER_MINUTES * 60 * 1000);
    return formatDateTime(endTime);
  }, [paidAt]);

  const fetchOrders = useCallback(async () => {
    if (!hasAmount || !paidAt) return;
    try {
      setLoadingOrders(true);
      setErrorMessage('');
      const params = new URLSearchParams();
      params.set('amount', String(numericAmount));
      params.set('paid_at', paidAt.toISOString());
      params.set('window_minutes', String(WINDOW_MINUTES));
      params.set('end_buffer_minutes', String(END_BUFFER_MINUTES));
      const response = await fetch(
        `${API_URL}/user/deposits/search-by-paid-time?${params.toString()}`,
        {
          mode: 'cors',
          headers: getHeader(),
        },
      );
      const body = await response.json();
      assertSession(body);
      if (!body.success) {
        throw new Error(body.err || 'Unable to load deposits.');
      }
      const results = Array.isArray(body.results) ? body.results : [];
      const normalized = results
        .map(normalizeOrder)
        .filter((item: DepositOrder) => item.orderId);
      setOrders(normalized);
    } catch (err) {
      console.error(err);
      setOrders([]);
      setErrorMessage(
        (err instanceof Error && err.message) || 'Unable to load deposits.',
      );
    } finally {
      setLoadingOrders(false);
    }
  }, [hasAmount, numericAmount, paidAt]);

  useEffect(() => {
    if (!hasAmount || !paidAt) {
      setLoadingOrders(false);
      return;
    }
    fetchOrders();
  }, [fetchOrders, hasAmount, paidAt]);

  const handleSelectOrder = (order: DepositOrder) => {
    if (!order || order.status === 'resolved') return;
    if (order.missingDepositId) {
      setErrorMessage(
        'A missing deposit request already exists for this order.',
      );
      return;
    }
    navigate(`/missing-deposit/verify?order_id=${order.orderId}`, {
      state: { order, amount: numericAmount },
    });
  };

  // proof upload on the gateway's own page exists only for gateways that
  // support it (inboxo_pay / niripay) — the API flags it per order
  const gatewaySupportsUpload = (order: DepositOrder) =>
    Boolean(order?.supports_gateway_upload) && Boolean(order?.payment_link);

  // payremixlabs has no upload page, but the payment page itself takes the
  // payer's UTR — keep the link reachable for that
  const gatewayTakesUtr = (order: DepositOrder) =>
    Boolean(order?.takes_utr_on_gateway) && Boolean(order?.payment_link);

  const handleExistingRequestAction = (order: DepositOrder) => {
    if (!order?.missingDepositId) return;
    const canManageDocumentsOnGateway =
      ['docs_required', 'docs_uploaded'].includes(
        order.missingDepositStatus ?? '',
      ) && gatewaySupportsUpload(order);
    if (canManageDocumentsOnGateway) {
      if (order.payment_link) handleManageDocuments(order.payment_link);
      return;
    }
    const canOpenDocuments = DOCUMENT_UPLOAD_REQUEST_STATUSES.has(
      order.missingDepositStatus ?? '',
    );
    if (canOpenDocuments) {
      navigate(`/missing-deposit/documents/${order.missingDepositId}`);
      return;
    }
    navigate('/missing-deposit');
  };

  const handleUploadScreenshot = (paymentLink: string) => {
    if (!paymentLink) return;
    const url = paymentLink.endsWith('/')
      ? `${paymentLink}upload`
      : `${paymentLink}/upload`;
    window.location.assign(url);
  };

  const handleSubmitUtrOnGateway = (paymentLink: string | URL) => {
    if (!paymentLink) return;
    window.location.assign(paymentLink);
  };

  const handleManageDocuments = (paymentLink: string) => {
    if (!paymentLink) return;
    const url = paymentLink.endsWith('/')
      ? `${paymentLink}upload-documents`
      : `${paymentLink}/upload-documents`;
    window.location.assign(url);
  };

  const handleAdjustTime = (minutes: number) => {
    if (!paidAt || !hasAmount) return;
    const next = new Date(paidAt.getTime() + minutes * 60 * 1000);
    setPaidAt(next);
    const params = new URLSearchParams();
    params.set('amount', String(numericAmount));
    params.set('paid_at', next.toISOString());
    navigate(`/missing-deposit/select?${params.toString()}`, {
      replace: true,
      state: { amount: numericAmount, paidAt: next.toISOString() },
    });
  };

  const canSearch = hasAmount && paidAt;

  return (
    <>
      <HeaderSection
        title="Select Deposit"
        amount={false}
        showBackButton={true}
        backUrl="/missing-deposit"
        showLogo={false}
        showPlayIcon={false}
        showSupportIcon={true}
        onBackButtonClick={() => navigate('/missing-deposit')}
      />
      <div className="flex-grow-1 d-flex flex-column justify-content-start">
        <div className="px-3">
          <Card className="mt-3" style={{ border: '1px solid #ededed' }}>
            <Card.Body>
              <div className="text-start">
                <div
                  className="fw-semibold"
                  style={{ fontSize: '16px', fontFamily: 'Poppins' }}
                >
                  Select a deposit order
                </div>
                <div className="text-muted" style={{ fontSize: '13px' }}>
                  We found deposit attempts near your payment time (including
                  cancelled ones). If you already paid, upload proof for the
                  correct order.
                </div>
              </div>

              {!canSearch ? (
                <div className="text-muted mt-3" style={{ fontSize: '13px' }}>
                  Missing amount or payment time. Please go back and search for
                  your deposit.
                </div>
              ) : (
                <>
                  <div
                    className="mt-3 p-3 rounded-3"
                    style={{
                      backgroundColor: '#F9FAFB',
                      border: '1px solid #E5E7EB',
                    }}
                  >
                    <div
                      className="fw-semibold"
                      style={{ fontSize: '14px', color: '#111827' }}
                    >
                      Amount: ₹{numericAmount}
                    </div>
                    <div className="text-muted" style={{ fontSize: '12px' }}>
                      From: {startTimeLabel}
                    </div>
                    <div className="text-muted" style={{ fontSize: '12px' }}>
                      To: {endTimeLabel}
                    </div>
                  </div>

                  <div className="mt-3 d-flex gap-2 flex-wrap">
                    {TIME_ADJUSTMENTS.map((minutes) => (
                      <Button
                        key={minutes}
                        size="sm"
                        variant="outline-secondary"
                        onClick={() => handleAdjustTime(minutes)}
                      >
                        {minutes > 0 ? `+${minutes} min` : `${minutes} min`}
                      </Button>
                    ))}
                  </div>
                </>
              )}

              {canSearch && (
                <div className="mt-3">
                  {loadingOrders ? (
                    <Spinner size="sm" animation="border" />
                  ) : errorMessage ? (
                    <div className="text-danger" style={{ fontSize: '13px' }}>
                      {errorMessage}
                    </div>
                  ) : !orders.length ? (
                    <div className="text-muted" style={{ fontSize: '13px' }}>
                      No matching deposits found near this time. Try adjusting
                      the time by a few minutes.
                    </div>
                  ) : (
                    orders.map((order) => {
                      const label =
                        STATUS_LABELS[order.status ?? ''] ||
                        order.status ||
                        'Pending';
                      const tooltip = STATUS_TOOLTIPS[order.status ?? ''];
                      const hasExistingRequest = Boolean(
                        order.missingDepositId,
                      );
                      const canOpenDocuments =
                        DOCUMENT_UPLOAD_REQUEST_STATUSES.has(
                          order.missingDepositStatus ?? '',
                        );
                      const canManageDocumentsOnGateway =
                        ['docs_required', 'docs_uploaded'].includes(
                          order.missingDepositStatus ?? '',
                        ) && gatewaySupportsUpload(order);
                      const requestStatusLabel =
                        REQUEST_STATUS_LABELS[
                          order.missingDepositStatus ?? ''
                        ] ||
                        order.missingDepositStatus ||
                        'created';
                      return (
                        <div
                          key={order.orderId}
                          className="mb-3"
                          style={{
                            backgroundColor: '#F0F7FF',
                            border: '1px solid #E5E7EB',
                            borderLeft: '4px solid #93C5FD',
                            borderRadius: '10px',
                            padding: '12px',
                          }}
                        >
                          <div
                            className="text-muted d-flex align-items-center"
                            style={{ fontSize: '12px', marginBottom: '6px' }}
                          >
                            <svg
                              aria-hidden="true"
                              viewBox="0 0 24 24"
                              width="14"
                              height="14"
                              fill="none"
                              stroke="#64748B"
                              strokeWidth="1.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              style={{ marginRight: '6px' }}
                            >
                              <path d="M7 2h10l4 4v16H7Z" />
                              <path d="M17 2v6h6" />
                              <path d="M9 10h6" />
                              <path d="M9 14h6" />
                            </svg>
                            Deposit order
                          </div>
                          <div className="d-flex justify-content-between align-items-start">
                            <div
                              className="fw-semibold"
                              style={{ fontSize: '18px', color: '#111827' }}
                            >
                              ₹{order.amount}
                            </div>
                            <Badge
                              bg={
                                STATUS_VARIANTS[order.status ?? ''] ||
                                'secondary'
                              }
                              style={{ fontSize: '11px', padding: '6px 10px' }}
                              title={tooltip}
                            >
                              {label}
                            </Badge>
                          </div>
                          <div
                            className="d-flex align-items-center"
                            style={{
                              fontSize: '12px',
                              color: '#374151',
                              fontWeight: 500,
                            }}
                          >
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
                              style={{ marginRight: '6px' }}
                            >
                              <circle cx="12" cy="12" r="9" />
                              <path d="M12 7v5l3 3" />
                            </svg>
                            Created {formatDateTime(order.createdAt)}
                          </div>
                          <div
                            className="text-muted"
                            style={{
                              fontSize: '12px',
                              wordBreak: 'break-all',
                              color: '#9CA3AF',
                            }}
                          >
                            Order ID: {order.orderId}
                          </div>
                          {hasExistingRequest ? (
                            <div
                              className="mt-1 text-danger"
                              style={{ fontSize: '12px' }}
                            >
                              Request already created ({requestStatusLabel}).
                            </div>
                          ) : null}
                          <div className="mt-2">
                            <div className="d-flex flex-wrap gap-2">
                              {gatewaySupportsUpload(order) &&
                              !canManageDocumentsOnGateway ? (
                                <Button
                                  variant="warning"
                                  size="sm"
                                  onClick={() =>
                                    order.payment_link &&
                                    handleUploadScreenshot(order.payment_link)
                                  }
                                >
                                  Upload screenshot
                                </Button>
                              ) : null}
                              {gatewayTakesUtr(order) ? (
                                <Button
                                  variant="warning"
                                  size="sm"
                                  onClick={() =>
                                    order.payment_link &&
                                    handleSubmitUtrOnGateway(order.payment_link)
                                  }
                                >
                                  Submit UTR
                                </Button>
                              ) : null}
                              {order.status !== 'resolved' ? (
                                hasExistingRequest ? (
                                  <Button
                                    variant="outline-secondary"
                                    size="sm"
                                    onClick={() =>
                                      handleExistingRequestAction(order)
                                    }
                                  >
                                    {canManageDocumentsOnGateway
                                      ? 'Manage/Upload Documents'
                                      : canOpenDocuments
                                      ? 'Continue request'
                                      : 'Go to requests'}
                                  </Button>
                                ) : (
                                  <Button
                                    variant="outline-secondary"
                                    size="sm"
                                    onClick={() => handleSelectOrder(order)}
                                  >
                                    Select this order
                                  </Button>
                                )
                              ) : (
                                <div
                                  className="text-muted d-flex align-items-center"
                                  style={{ fontSize: '12px' }}
                                >
                                  Resolved (credited)
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </Card.Body>
          </Card>
        </div>
      </div>
    </>
  );
}
