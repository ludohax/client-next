import type { DepositOrder } from '@/lib/models';
import React, { useEffect, useMemo, useState } from 'react';
import { Offcanvas, Button } from 'react-bootstrap';

const PendingDepositPopup = ({
  show,
  pendingDeposit,
  onClose,
  onConfirmCancel,
  onReportMissingDeposit,
  isCancelling,
}: {
  show: boolean;
  pendingDeposit: DepositOrder | null;
  onClose: () => void;
  onConfirmCancel: (orderId: string) => void;
  onReportMissingDeposit: (order: DepositOrder) => void;
  isCancelling: boolean;
}) => {
  const [localShow, setLocalShow] = useState(show);
  const [confirmingCancel, setConfirmingCancel] = useState(false);
  const [orderIdCopied, setOrderIdCopied] = useState(false);

  useEffect(() => {
    setLocalShow(show);
    if (!show) {
      setConfirmingCancel(false);
      setOrderIdCopied(false);
    }
  }, [show]);

  useEffect(() => {
    if (!orderIdCopied) return;
    const timer = setTimeout(() => setOrderIdCopied(false), 1500);
    return () => clearTimeout(timer);
  }, [orderIdCopied]);

  const formattedCreatedAt = useMemo(() => {
    if (!pendingDeposit?.createdAt) return '';
    try {
      return new Date(pendingDeposit.createdAt).toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      });
    } catch (error) {
      return '';
    }
  }, [pendingDeposit?.createdAt]);
  // what the payer can do on the gateway's own page, per gatewayFeatures:
  // inboxo_pay / niripay have a proof-upload page; payremixlabs has no
  // upload but takes the UTR on the payment page itself
  const gatewayAction = useMemo(() => {
    const baseUrl = pendingDeposit?.payment_url;
    if (!baseUrl) return null;
    if (pendingDeposit?.gatewayFeatures?.uploadOnGateway) {
      return {
        url: baseUrl.endsWith('/') ? `${baseUrl}upload` : `${baseUrl}/upload`,
        label: 'Upload Screenshot',
      };
    }
    if (pendingDeposit?.gatewayFeatures?.utrOnGateway) {
      return { url: baseUrl, label: 'Submit UTR' };
    }
    return null;
  }, [pendingDeposit?.payment_url, pendingDeposit?.gatewayFeatures]);

  const handleClose = () => {
    setLocalShow(false);
    setTimeout(() => {
      setConfirmingCancel(false);
      onClose();
    }, 300);
  };

  const handleConfirmCancel = () => {
    if (!pendingDeposit?.orderId || isCancelling) return;
    if (pendingDeposit) onConfirmCancel(pendingDeposit.orderId);
  };

  const handleReportMissingDeposit = () => {
    if (!pendingDeposit?.orderId) return;
    if (pendingDeposit) onReportMissingDeposit?.(pendingDeposit);
  };
  const handleGatewayAction = () => {
    if (!gatewayAction?.url) return;
    window.open(gatewayAction.url, '_blank', 'noopener,noreferrer');
  };
  const handleCopyOrderId = async () => {
    if (!pendingDeposit?.orderId) return;
    try {
      if (pendingDeposit)
        await navigator.clipboard.writeText(pendingDeposit.orderId);
      setOrderIdCopied(true);
    } catch (err) {
      console.error('Unable to copy Order ID', err);
    }
  };
  const amountText = pendingDeposit?.amount
    ? `₹${pendingDeposit.amount}`
    : 'this amount';

  return (
    <Offcanvas
      show={localShow}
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
          className="w-100 text-start"
          style={{
            fontFamily: 'exo2',
            fontSize: '20px',
            fontWeight: '600',
            color: '#000',
          }}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="#D97706"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ marginRight: '8px' }}
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 8v5" />
            <path d="M12 16h.01" />
          </svg>
          {confirmingCancel
            ? 'Cancel Pending Deposit?'
            : 'Pending Deposit Found'}
        </Offcanvas.Title>
      </Offcanvas.Header>
      <Offcanvas.Body className="d-flex flex-column">
        <div className="text-start mb-3">
          <div
            style={{
              fontFamily: 'Poppins',
              fontSize: '14px',
              color: '#333',
            }}
          >
            {confirmingCancel
              ? 'Cancelling will mark this deposit as failed and disable the payment link. If you already paid, do not cancel.'
              : `You already have a pending deposit for ${amountText}.`}
          </div>
          {!confirmingCancel && (
            <div
              style={{
                fontFamily: 'Poppins',
                fontSize: '13px',
                color: '#6B7280',
                marginTop: '6px',
              }}
            >
              What would you like to do?
            </div>
          )}
        </div>
        {!confirmingCancel && (
          <div
            className="text-start"
            style={{
              fontFamily: 'Poppins',
              fontSize: '12px',
              color: '#6B7280',
              marginBottom: '10px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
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
            >
              <rect x="4" y="11" width="16" height="9" rx="2" />
              <path d="M8 11V8a4 4 0 0 1 8 0v3" />
            </svg>
            Your payment data is secure.
          </div>
        )}

        <div
          style={{
            border: '1px solid #E5E7EB',
            borderRadius: '12px',
            padding: '12px',
            marginBottom: '18px',
            backgroundColor: '#F9FAFB',
            boxShadow: '0 6px 16px rgba(17, 24, 39, 0.08)',
          }}
        >
          <div
            style={{
              fontFamily: 'Poppins',
              fontSize: '20px',
              color: '#111827',
              marginBottom: '6px',
              fontWeight: '700',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              width="16"
              height="16"
              fill="none"
              stroke="#6B7280"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 1v22" />
              <path d="M17 5H9.5a3.5 3.5 0 1 0 0 7H14a3.5 3.5 0 1 1 0 7H6" />
            </svg>
            ₹{pendingDeposit?.amount ?? '--'}
          </div>
          <div
            style={{
              fontFamily: 'Poppins',
              fontSize: '12px',
              color: '#9CA3AF',
              wordBreak: 'break-all',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              width="16"
              height="16"
              fill="none"
              stroke="#6B7280"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M6 2h9l5 5v15a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z" />
              <path d="M14 2v6h6" />
            </svg>
            Order ID: {pendingDeposit?.orderId ?? '--'}
            <button
              type="button"
              onClick={handleCopyOrderId}
              style={{
                border: 'none',
                background: 'transparent',
                padding: 0,
                marginLeft: '6px',
                display: 'inline-flex',
                alignItems: 'center',
                color: '#9CA3AF',
                cursor: pendingDeposit?.orderId ? 'pointer' : 'default',
              }}
              aria-label="Copy Order ID"
              disabled={!pendingDeposit?.orderId}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                width="14"
                height="14"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="9" y="9" width="13" height="13" rx="2" />
                <path d="M5 15V5a2 2 0 0 1 2-2h10" />
              </svg>
            </button>
            {orderIdCopied && (
              <span
                style={{
                  fontSize: '11px',
                  color: '#10B981',
                  marginLeft: '4px',
                }}
              >
                Copied!
              </span>
            )}
          </div>
          {formattedCreatedAt && (
            <div
              style={{
                fontFamily: 'Poppins',
                fontSize: '12px',
                color: '#9CA3AF',
                marginTop: '4px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                width="16"
                height="16"
                fill="none"
                stroke="#6B7280"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 3" />
              </svg>
              {formattedCreatedAt.replace(', ', ' · ')}
            </div>
          )}
        </div>

        {confirmingCancel ? (
          <>
            <Button
              variant="secondary"
              onClick={() => setConfirmingCancel(false)}
              style={{
                backgroundColor: '#F3F4F6',
                color: '#111827',
                border: 'none',
                borderRadius: '10px',
                fontFamily: 'Poppins',
                fontWeight: '600',
                marginBottom: '12px',
                padding: '10px 14px',
              }}
              disabled={isCancelling}
            >
              Go Back
            </Button>
            <Button
              onClick={handleConfirmCancel}
              style={{
                backgroundColor: '#DC2626',
                color: 'white',
                border: 'none',
                borderRadius: '10px',
                fontFamily: 'Poppins',
                fontWeight: '600',
                padding: '10px 14px',
              }}
              disabled={!pendingDeposit?.orderId || isCancelling}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                width="16"
                height="16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ marginRight: '8px' }}
              >
                <path d="M18 6 6 18" />
                <path d="M6 6 18 18" />
              </svg>
              {isCancelling ? 'Cancelling...' : 'Yes, Cancel Deposit'}
            </Button>
          </>
        ) : (
          <>
            <div className="d-grid gap-2 mb-2">
              {gatewayAction && (
                <div>
                  <Button
                    variant="secondary"
                    onClick={handleGatewayAction}
                    style={{
                      backgroundColor: '#FFCA37',
                      color: '#111827',
                      border: 'none',
                      borderRadius: '10px',
                      fontFamily: 'Poppins',
                      fontWeight: '700',
                      padding: '10px 14px',
                    }}
                    disabled={!pendingDeposit?.orderId}
                  >
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      width="16"
                      height="16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{ marginRight: '8px' }}
                    >
                      <path d="M12 16V4" />
                      <path d="m16 8-4-4-4 4" />
                      <path d="M4 20h16" />
                    </svg>
                    {gatewayAction.label}
                  </Button>
                  <div
                    className="text-start"
                    style={{
                      fontSize: '12px',
                      color: '#6B7280',
                      marginTop: '6px',
                    }}
                  >
                    If you already paid using this order.
                  </div>
                </div>
              )}
              <div>
                <Button
                  variant="outline-dark"
                  onClick={handleClose}
                  style={{
                    borderRadius: '10px',
                    fontFamily: 'Poppins',
                    fontWeight: '600',
                    padding: '10px 14px',
                  }}
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    width="16"
                    height="16"
                    fill="none"
                    stroke="#6B7280"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{ marginRight: '8px' }}
                  >
                    <path d="M12 5v14" />
                    <path d="M5 12h14" />
                  </svg>
                  Use Different Amount
                </Button>
                <div
                  className="text-start"
                  style={{
                    fontSize: '12px',
                    color: '#6B7280',
                    marginTop: '6px',
                  }}
                >
                  Create a new deposit request.
                </div>
              </div>
              <div>
                <Button
                  variant="outline-warning"
                  onClick={handleReportMissingDeposit}
                  style={{
                    borderRadius: '10px',
                    fontFamily: 'Poppins',
                    fontWeight: '600',
                    padding: '10px 14px',
                  }}
                  disabled={!pendingDeposit?.orderId}
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    width="16"
                    height="16"
                    fill="none"
                    stroke="#6B7280"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{ marginRight: '8px' }}
                  >
                    <path d="M12 9v4" />
                    <path d="M12 17h.01" />
                    <path d="M10.3 3h3.4L21 20H3Z" />
                  </svg>
                  Report Missing
                </Button>
                <div
                  className="text-start"
                  style={{
                    fontSize: '12px',
                    color: '#6B7280',
                    marginTop: '6px',
                  }}
                >
                  If money was deducted but not credited.
                </div>
              </div>
            </div>
            <div style={{ marginTop: '8px' }}>
              <Button
                variant="secondary"
                onClick={() => setConfirmingCancel(true)}
                style={{
                  backgroundColor: '#DC2626',
                  color: 'white',
                  border: 'none',
                  borderRadius: '10px',
                  fontFamily: 'Poppins',
                  fontWeight: '600',
                  padding: '10px 14px',
                }}
                disabled={!pendingDeposit?.orderId}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  width="16"
                  height="16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ marginRight: '8px' }}
                >
                  <path d="M18 6 6 18" />
                  <path d="M6 6 18 18" />
                </svg>
                Cancel Pending Deposit
              </Button>
              <div
                className="text-start"
                style={{
                  fontSize: '12px',
                  color: '#6B7280',
                  marginTop: '6px',
                }}
              >
                This cannot be undone.
              </div>
            </div>
          </>
        )}
      </Offcanvas.Body>
    </Offcanvas>
  );
};

export default React.memo(PendingDepositPopup);
