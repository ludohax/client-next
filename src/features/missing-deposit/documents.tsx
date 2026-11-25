import type { RequiredDocument, UploadedDocument } from '@/lib/models';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from '@/lib/navigation';
import { Badge, Button, Card, Form, Spinner } from 'react-bootstrap';
import HeaderSection from '../../components/HeaderSection';
import { API_URL, assertSession, getAuthHeaders, getHeader } from '../../utils';

const STATUS_VARIANTS: Record<string, string> = {
  pending: 'warning',
  reviewing: 'info',
  docs_required: 'primary',
  docs_uploaded: 'warning',
  documents_ready: 'info',
  documents_sent_to_pg: 'secondary',
  resolved: 'success',
  rejected: 'danger',
  user_resolved: 'secondary',
};

const STATUS_LABELS: Record<string, string> = {
  pending: 'Pending',
  reviewing: 'In review',
  docs_required: 'Action needed',
  docs_uploaded: 'Awaiting review',
  documents_ready: 'Documents ready',
  documents_sent_to_pg: 'Sent to PG',
  resolved: 'Resolved',
  rejected: 'Rejected',
  user_resolved: 'Closed',
};

const DOC_STATUS_LABELS: Record<string, string> = {
  pending: 'Required',
  uploaded: 'Awaiting review',
  rejected: 'Rejected',
  approved: 'Approved',
};

const DOC_STATUS_VARIANTS: Record<string, string> = {
  pending: 'secondary',
  uploaded: 'warning',
  rejected: 'danger',
  approved: 'success',
};

const DOC_ACCEPT_MAP: Record<string, string> = {
  image: 'image/*',
  pdf: 'application/pdf',
  video: 'video/*',
  any: 'image/*,application/pdf,video/*',
};

const formatDateTime = (value: string | undefined) => {
  if (!value) return '-';
  return new Date(value).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
};

const buildUploadBaseUrl = () => {
  const trimmed = API_URL.replace(/\/$/, '');
  return trimmed.endsWith('/api') ? trimmed.slice(0, -4) : trimmed;
};

const buildUploadUrl = (upload: UploadedDocument) => {
  if (upload?.key) {
    const baseUrl = buildUploadBaseUrl();
    return `${baseUrl}/r2-uploads/${upload.key}`;
  }
  if (upload?.url) return upload.url;
  return '';
};

export default function MissingDepositDocumentsPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();
  const initialRequest = location.state?.request || null;

  const [request, setRequest] = useState(initialRequest);
  const [loading, setLoading] = useState(!initialRequest);
  const [errorMessage, setErrorMessage] = useState('');
  const [uploadingKey, setUploadingKey] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [uploadPasswordEdits, setUploadPasswordEdits] = useState<
    Record<string, string>
  >({});
  const [passwordStatusByUpload, setPasswordStatusByUpload] = useState<
    Record<string, { type: string; message: string }>
  >({});
  const [updatingPasswordKey, setUpdatingPasswordKey] = useState('');
  const [draggingDocKey, setDraggingDocKey] = useState('');
  const [showPreviousUploadsByDoc, setShowPreviousUploadsByDoc] = useState<
    Record<string, boolean>
  >({});
  const fileInputsRef = useRef<Record<string, HTMLInputElement | null>>({});

  useEffect(() => {
    if (!id || request?.id === id) return;
    const fetchRequest = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${API_URL}/user/missing-deposit/${id}`, {
          mode: 'cors',
          headers: getHeader(),
        });
        const body = await response.json();
        assertSession(body);
        if (!body.success) {
          throw new Error(body.err || 'Unable to load request.');
        }
        setRequest(body.data || null);
      } catch (err) {
        setErrorMessage(
          (err instanceof Error && err.message) || 'Unable to load request.',
        );
      } finally {
        setLoading(false);
      }
    };
    fetchRequest();
  }, [id, request?.id]);

  const uploadsByDoc = useMemo(() => {
    const map = new Map<string, UploadedDocument[]>();
    const uploads = Array.isArray(request?.additionalUploads)
      ? request.additionalUploads
      : [];
    uploads.forEach((upload) => {
      const key = upload.docKey || upload.label || 'other';
      const list = map.get(key) || [];
      list.push(upload);
      map.set(key, list);
    });
    return map;
  }, [request]);

  const docs = useMemo(() => {
    if (!request) return [];
    const required = Array.isArray(request.docsRequiredItems)
      ? request.docsRequiredItems
      : [];
    if (required.length) return required;
    const fallback: RequiredDocument[] = [];
    uploadsByDoc.forEach((uploads, key) => {
      const first = uploads[0];
      fallback.push({
        key,
        label: first?.label || 'Document',
        status: 'uploaded',
      });
    });
    return fallback;
  }, [request, uploadsByDoc]);

  const handleUpload = async (
    doc: RequiredDocument,
    file: File | undefined,
  ) => {
    if (!doc || !file || !request?.id) return;
    try {
      setUploadingKey(doc.key);
      setUploadError('');
      const formData = new FormData();
      formData.append('documents', file);
      formData.append('docKey', doc.key);
      formData.append('docLabel', doc.label || '');
      const response = await fetch(
        `${API_URL}/user/missing-deposit/${request.id}/attachments`,
        {
          method: 'POST',
          mode: 'cors',
          headers: getAuthHeaders(),
          body: formData,
        },
      );
      const body = await response.json();
      assertSession(body);
      if (!body.success) {
        throw new Error(body.err || 'Unable to upload document.');
      }
      setRequest(body.data || request);
    } catch (err) {
      setUploadError(
        (err instanceof Error && err.message) || 'Unable to upload document.',
      );
    } finally {
      setUploadingKey('');
      const input = fileInputsRef.current[doc.key];
      if (input) {
        input.value = '';
      }
    }
  };

  const handleSaveUploadPassword = async (
    upload: UploadedDocument,
    nextPassword?: string,
  ) => {
    if (!upload?.key || !request?.id) return;
    try {
      setUpdatingPasswordKey(upload.key);
      setPasswordStatusByUpload((prev) => ({
        ...prev,
        [upload.key]: { type: 'loading', message: 'Verifying password…' },
      }));
      const rawValue =
        typeof nextPassword === 'string'
          ? nextPassword
          : uploadPasswordEdits[upload.key] || '';
      const response = await fetch(
        `${API_URL}/user/documents/verify-password`,
        {
          method: 'POST',
          mode: 'cors',
          headers: getHeader(),
          body: JSON.stringify({ uploadKey: upload.key, password: rawValue }),
        },
      );
      const body = await response.json();
      assertSession(body);
      if (!response.ok) {
        if (body.status === 'invalid_password') {
          throw new Error('Incorrect password. Please try again.');
        }
        throw new Error(body.err || 'We could not verify the file right now.');
      }
      if (body.status !== 'verified') {
        throw new Error('We could not verify the file right now.');
      }
      setRequest((prev) => {
        if (!prev) return prev;
        const updatedUploads = (prev.additionalUploads || []).map((item) =>
          item.key === upload.key
            ? {
                ...item,
                pdfPasswordRequired: item.pdfPasswordRequired,
                pdfPasswordVerified: true,
              }
            : item,
        );
        return { ...prev, additionalUploads: updatedUploads };
      });
      setUploadPasswordEdits((prev) => {
        const next = { ...prev };
        delete next[upload.key];
        return next;
      });
      setPasswordStatusByUpload((prev) => ({
        ...prev,
        [upload.key]: {
          type: 'success',
          message: 'Password verified. File is ready for review.',
        },
      }));
      try {
        const refreshed = await fetch(
          `${API_URL}/user/missing-deposit/${request.id}`,
          {
            mode: 'cors',
            headers: getHeader(),
          },
        );
        const refreshedBody = await refreshed.json();
        assertSession(refreshedBody);
        if (refreshedBody.success) {
          setRequest(refreshedBody.data || null);
        }
      } catch (err) {
        // If the refresh fails, keep the local optimistic update.
      }
    } catch (err) {
      setPasswordStatusByUpload((prev) => ({
        ...prev,
        [upload.key]: {
          type: 'error',
          message:
            (err instanceof Error && err.message) ||
            'Incorrect password. Please try again.',
        },
      }));
    } finally {
      setUpdatingPasswordKey('');
    }
  };

  const canUploadDocs = ['docs_required', 'docs_uploaded'].includes(
    request?.status ?? '',
  );

  useEffect(() => {
    if (loading || !request) return;
    if (canUploadDocs) return;
    navigate('/missing-deposit', { replace: true });
  }, [loading, request, canUploadDocs, navigate]);

  return (
    <>
      <HeaderSection
        title="Upload Documents"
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
                <div className="fw-semibold" style={{ fontSize: '16px' }}>
                  {docs.length === 1
                    ? `${docs[0].label || 'Upload Document'} (Step 2 of 3)`
                    : 'Upload Documents (Step 2 of 3)'}
                </div>
                <div className="text-muted" style={{ fontSize: '13px' }}>
                  {request?.docsRequiredNote
                    ? request.docsRequiredNote
                    : 'Upload a PDF showing the debit transaction.'}
                </div>
              </div>

              {loading ? (
                <div className="mt-3">
                  <Spinner size="sm" animation="border" />
                </div>
              ) : !request ? (
                <div className="text-muted mt-3" style={{ fontSize: '13px' }}>
                  Request not found. Please go back to missing deposits.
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
                      <div className="fw-semibold" style={{ fontSize: '14px' }}>
                        UTR: {request.utr}
                      </div>
                      <Badge
                        bg={STATUS_VARIANTS[request.status] || 'secondary'}
                        style={{ fontSize: '11px' }}
                      >
                        {STATUS_LABELS[request.status] ||
                          request.status?.replace('_', ' ') ||
                          'pending'}
                      </Badge>
                    </div>
                    <div className="text-muted" style={{ fontSize: '12px' }}>
                      Created {formatDateTime(request.paymentTime)}
                    </div>
                  </div>

                  {!docs.length ? (
                    <div
                      className="text-muted mt-3"
                      style={{ fontSize: '13px' }}
                    >
                      No documents are required right now.
                    </div>
                  ) : (
                    <div className="mt-3 d-flex flex-column gap-3">
                      {docs.map((doc) => {
                        const uploads =
                          uploadsByDoc.get(doc.key) ||
                          uploadsByDoc.get(doc.label) ||
                          [];
                        const sortedUploads = [...uploads].sort((a, b) => {
                          const aTime = a?.uploadedAt
                            ? new Date(a.uploadedAt).getTime()
                            : 0;
                          const bTime = b?.uploadedAt
                            ? new Date(b.uploadedAt).getTime()
                            : 0;
                          return bTime - aTime;
                        });
                        const derivedStatus =
                          doc.status ||
                          (uploads.length ? 'uploaded' : 'pending');
                        const latestUpload = sortedUploads[0] || null;
                        const latestUploadKey = latestUpload?.key;
                        const acceptType =
                          DOC_ACCEPT_MAP[
                            String(doc.type || 'any').toLowerCase()
                          ] || DOC_ACCEPT_MAP.any;
                        const allowPdf = acceptType.includes('application/pdf');
                        return (
                          <div
                            key={doc.key}
                            className="p-3 rounded-3"
                            style={{
                              border: '1px solid #E5E7EB',
                              backgroundColor: '#fff',
                            }}
                          >
                            <div className="d-flex justify-content-between align-items-center">
                              <div>
                                <div
                                  className="fw-semibold"
                                  style={{ fontSize: '14px' }}
                                >
                                  {doc.label || 'Document'}
                                </div>
                                {doc.type && (
                                  <div
                                    className="text-muted"
                                    style={{ fontSize: '12px' }}
                                  >
                                    Type: {doc.type}
                                  </div>
                                )}
                              </div>
                              <Badge
                                bg={
                                  DOC_STATUS_VARIANTS[derivedStatus] ||
                                  'secondary'
                                }
                                style={{ fontSize: '11px' }}
                              >
                                {DOC_STATUS_LABELS[derivedStatus] ||
                                  derivedStatus}
                              </Badge>
                            </div>
                            {derivedStatus === 'rejected' &&
                            doc.rejectionNote ? (
                              <div
                                className="text-danger mt-2"
                                style={{ fontSize: '12px' }}
                              >
                                Reason: {doc.rejectionNote}
                              </div>
                            ) : null}

                            {sortedUploads.length ? (
                              <div className="mt-2">
                                <div
                                  className="text-muted"
                                  style={{ fontSize: '12px' }}
                                >
                                  Uploaded files:
                                </div>
                                <div className="d-flex flex-column gap-2 mt-1">
                                  {sortedUploads.slice(0, 1).map((upload) => {
                                    const uploadUrl = buildUploadUrl(upload);
                                    const isPdfUpload =
                                      upload.contentType ===
                                        'application/pdf' ||
                                      String(upload.fileName || '')
                                        .toLowerCase()
                                        .endsWith('.pdf');
                                    const passwordRequiredKnown =
                                      typeof upload.pdfPasswordRequired ===
                                      'boolean';
                                    const passwordRequired =
                                      passwordRequiredKnown
                                        ? upload.pdfPasswordRequired
                                        : null;
                                    const passwordVerified = Boolean(
                                      upload.pdfPasswordVerified,
                                    );
                                    let passwordStatusLabel = null;
                                    let passwordStatusClass = 'text-muted';
                                    if (passwordRequired === false) {
                                      passwordStatusLabel =
                                        '🔓 No password required';
                                    } else if (passwordVerified) {
                                      passwordStatusLabel =
                                        '🔒 Password verified';
                                      passwordStatusClass = 'text-success';
                                    } else if (passwordRequiredKnown) {
                                      passwordStatusLabel =
                                        '🔒 This file is password-protected';
                                      passwordStatusClass = 'text-warning';
                                    } else {
                                      passwordStatusLabel =
                                        '🔒 This file may be password-protected';
                                      passwordStatusClass = 'text-warning';
                                    }
                                    const isLatest =
                                      upload.key === latestUploadKey;
                                    const passwordStatus =
                                      passwordStatusByUpload[upload.key];
                                    const showPasswordError =
                                      passwordStatus?.type === 'error';
                                    return (
                                      <div
                                        key={upload.key}
                                        className="border rounded-3 p-2"
                                        style={
                                          isLatest
                                            ? {
                                                backgroundColor: '#F0F7FF',
                                                borderColor: '#BBD7FF',
                                              }
                                            : undefined
                                        }
                                      >
                                        <div className="d-flex justify-content-between align-items-start">
                                          <div>
                                            <div
                                              className="fw-semibold d-flex align-items-center gap-2"
                                              style={{ fontSize: '12px' }}
                                            >
                                              <span>
                                                📄 {upload.fileName || 'file'}
                                              </span>
                                              {isLatest ? (
                                                <Badge
                                                  bg="info"
                                                  style={{ fontSize: '10px' }}
                                                >
                                                  Current document
                                                </Badge>
                                              ) : null}
                                            </div>
                                            <div
                                              className="text-success"
                                              style={{ fontSize: '11px' }}
                                            >
                                              ✓ Uploaded successfully
                                            </div>
                                            {isPdfUpload && isLatest ? (
                                              <div
                                                className={passwordStatusClass}
                                                style={{ fontSize: '11px' }}
                                              >
                                                {passwordStatusLabel}
                                              </div>
                                            ) : null}
                                            {isLatest ? (
                                              <div
                                                className="text-muted"
                                                style={{ fontSize: '11px' }}
                                              >
                                                Current document (will be
                                                reviewed)
                                              </div>
                                            ) : null}
                                          </div>
                                          {uploadUrl ? (
                                            <a
                                              href={uploadUrl}
                                              target="_blank"
                                              rel="noreferrer"
                                              className="text-primary"
                                              style={{ fontSize: '12px' }}
                                            >
                                              View
                                            </a>
                                          ) : null}
                                        </div>
                                        {isPdfUpload &&
                                        isLatest &&
                                        passwordRequired !== false &&
                                        !passwordVerified ? (
                                          <div className="mt-2">
                                            <div
                                              className="text-muted"
                                              style={{ fontSize: '11px' }}
                                            >
                                              Enter the password to allow
                                              verification.
                                            </div>
                                            <div className="mt-1 d-flex flex-column gap-1">
                                              <Form.Control
                                                type="password"
                                                placeholder="Enter PDF password"
                                                value={
                                                  uploadPasswordEdits[
                                                    upload.key
                                                  ] || ''
                                                }
                                                onChange={(event) =>
                                                  setUploadPasswordEdits(
                                                    (prev) => ({
                                                      ...prev,
                                                      [upload.key]:
                                                        event.target.value,
                                                    }),
                                                  )
                                                }
                                                disabled={
                                                  updatingPasswordKey ===
                                                  upload.key
                                                }
                                                style={{ fontSize: '12px' }}
                                                className={
                                                  showPasswordError
                                                    ? 'border-danger'
                                                    : undefined
                                                }
                                              />
                                              <div className="d-flex gap-2">
                                                <Button
                                                  size="sm"
                                                  variant="outline-primary"
                                                  disabled={
                                                    !canUploadDocs ||
                                                    updatingPasswordKey ===
                                                      upload.key ||
                                                    !uploadPasswordEdits[
                                                      upload.key
                                                    ]
                                                  }
                                                  onClick={() =>
                                                    handleSaveUploadPassword(
                                                      upload,
                                                    )
                                                  }
                                                  style={{ fontSize: '11px' }}
                                                >
                                                  {updatingPasswordKey ===
                                                  upload.key
                                                    ? 'Verifying…'
                                                    : 'Verify password'}
                                                </Button>
                                              </div>
                                              {passwordStatusByUpload[
                                                upload.key
                                              ] ? (
                                                <div
                                                  className={
                                                    passwordStatusByUpload[
                                                      upload.key
                                                    ].type === 'error'
                                                      ? 'text-danger'
                                                      : passwordStatusByUpload[
                                                          upload.key
                                                        ].type === 'success'
                                                      ? 'text-success'
                                                      : 'text-muted'
                                                  }
                                                  style={{ fontSize: '11px' }}
                                                  aria-live="polite"
                                                >
                                                  {
                                                    passwordStatusByUpload[
                                                      upload.key
                                                    ].message
                                                  }
                                                </div>
                                              ) : null}
                                              <div
                                                className="text-muted"
                                                style={{ fontSize: '10px' }}
                                              >
                                                We need to verify this before
                                                reviewing your document.
                                              </div>
                                            </div>
                                          </div>
                                        ) : null}
                                        {isPdfUpload &&
                                        isLatest &&
                                        passwordVerified &&
                                        passwordStatusByUpload[upload.key]
                                          ?.type === 'success' ? (
                                          <div
                                            className="text-success mt-2"
                                            style={{ fontSize: '11px' }}
                                            aria-live="polite"
                                          >
                                            ✅ Password verified. Your document
                                            is ready for review.
                                          </div>
                                        ) : null}
                                      </div>
                                    );
                                  })}
                                </div>
                                {sortedUploads.length > 1 ? (
                                  <div
                                    className="text-muted mt-1"
                                    style={{ fontSize: '11px' }}
                                  >
                                    <Button
                                      size="sm"
                                      variant="link"
                                      className="p-0 text-decoration-none"
                                      aria-expanded={
                                        !!showPreviousUploadsByDoc[doc.key]
                                      }
                                      onClick={() =>
                                        setShowPreviousUploadsByDoc((prev) => ({
                                          ...prev,
                                          [doc.key]: !prev[doc.key],
                                        }))
                                      }
                                    >
                                      {showPreviousUploadsByDoc[doc.key]
                                        ? 'Hide previous uploads'
                                        : `Previous uploads (${
                                            sortedUploads.length - 1
                                          })`}
                                    </Button>
                                  </div>
                                ) : null}
                                {showPreviousUploadsByDoc[doc.key]
                                  ? sortedUploads.slice(1).map((upload) => {
                                      const uploadUrl = buildUploadUrl(upload);
                                      return (
                                        <div
                                          key={upload.key}
                                          className="border rounded-3 p-2 mt-2"
                                        >
                                          <div className="d-flex justify-content-between align-items-start">
                                            <div>
                                              <div
                                                className="fw-semibold d-flex align-items-center gap-2"
                                                style={{ fontSize: '12px' }}
                                              >
                                                <span>
                                                  📄 {upload.fileName || 'file'}
                                                </span>
                                              </div>
                                              <div
                                                className="text-muted"
                                                style={{ fontSize: '11px' }}
                                              >
                                                Previous upload
                                              </div>
                                            </div>
                                            {uploadUrl ? (
                                              <a
                                                href={uploadUrl}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="text-primary"
                                                style={{ fontSize: '12px' }}
                                              >
                                                View
                                              </a>
                                            ) : null}
                                          </div>
                                        </div>
                                      );
                                    })
                                  : null}
                              </div>
                            ) : null}

                            <div
                              className={`mt-3 p-3 rounded-3 ${
                                draggingDocKey === doc.key
                                  ? 'border border-primary'
                                  : 'border border-dashed'
                              }`}
                              style={{
                                backgroundColor: '#F9FAFB',
                                borderStyle: 'dashed',
                                borderColor:
                                  draggingDocKey === doc.key
                                    ? '#0D6EFD'
                                    : '#C7D2E3',
                              }}
                              onDragOver={(event) => {
                                event.preventDefault();
                                if (!canUploadDocs) return;
                                setDraggingDocKey(doc.key);
                              }}
                              onDragLeave={() => {
                                if (draggingDocKey === doc.key) {
                                  setDraggingDocKey('');
                                }
                              }}
                              onDrop={(event) => {
                                event.preventDefault();
                                setDraggingDocKey('');
                                if (!canUploadDocs) return;
                                const file = event.dataTransfer.files?.[0];
                                if (file) handleUpload(doc, file);
                              }}
                            >
                              <div
                                className="text-muted text-center"
                                style={{ fontSize: '12px' }}
                              >
                                ⬆️ Drag & drop your PDF here or{' '}
                                <span className="text-primary fw-semibold">
                                  Browse files
                                </span>
                              </div>
                            </div>

                            <div className="d-flex flex-wrap gap-2 mt-3">
                              <Button
                                size="sm"
                                variant="warning"
                                disabled={
                                  !canUploadDocs || uploadingKey === doc.key
                                }
                                onClick={() =>
                                  fileInputsRef.current[doc.key]?.click()
                                }
                                style={{ fontSize: '12px' }}
                              >
                                {uploadingKey === doc.key ? (
                                  <>
                                    <Spinner
                                      size="sm"
                                      animation="border"
                                      className="me-2"
                                    />
                                    Uploading...
                                  </>
                                ) : derivedStatus === 'rejected' ? (
                                  'Re-upload'
                                ) : uploads.length ? (
                                  'Upload another file'
                                ) : (
                                  'Upload file'
                                )}
                              </Button>
                              <Form.Control
                                ref={(node) => {
                                  if (node) {
                                    fileInputsRef.current[doc.key] = node;
                                  }
                                }}
                                type="file"
                                accept={acceptType}
                                onChange={(event) =>
                                  handleUpload(
                                    doc,
                                    (event.target as HTMLInputElement)
                                      .files?.[0],
                                  )
                                }
                                disabled={!canUploadDocs}
                                className="visually-hidden"
                                aria-hidden="true"
                                tabIndex={-1}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </>
              )}
            </Card.Body>
          </Card>
          <div className="text-muted mt-3" style={{ fontSize: '12px' }}>
            🔒 Your documents are encrypted and securely stored.
          </div>
          {uploadError && (
            <div className="text-danger mt-3" style={{ fontSize: '12px' }}>
              {uploadError}
            </div>
          )}
          {errorMessage && (
            <div className="text-danger mt-3" style={{ fontSize: '12px' }}>
              {errorMessage}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
