import React, { useState } from 'react';
import { Offcanvas, Button } from 'react-bootstrap';

export default function LeavePagePopup({
    onClose,
    onConfirm,
    message,
    confirmText,
    cancelText
}: { onClose: () => void; onConfirm: () => void; message: string; confirmText: string; cancelText: string }) {
    const [show, setShow] = useState(true);

    const handleClose = () => {
        setShow(false);
        setTimeout(() => {
            onClose();
        }, 300);
    };

    return (
        <Offcanvas
            show={show}
            onHide={handleClose}
            placement="bottom"
            style={{ borderTopLeftRadius: '20px', borderTopRightRadius: '20px', height: 'auto' }}
        >
            <Offcanvas.Header closeButton>
                <Offcanvas.Title
                    style={{ fontFamily: 'exo2', fontSize: '20px', fontWeight: '600' }}
                >
                    Leave this Page ?
                </Offcanvas.Title>
            </Offcanvas.Header>

            <Offcanvas.Body className="d-flex flex-column text-center" style={{ paddingTop: '0' }}>
                <p style={{ fontFamily: 'Poppins', fontSize: '14px', textAlign: 'start', opacity: '0.5', marginBottom: '20px' }}>{message}</p>

                <Button
                    variant="secondary"
                    onClick={handleClose}
                    style={{
                        backgroundColor: '#FFCA37',
                        color: 'black',
                        border: 'none',
                        borderRadius: '10px',
                        fontFamily: 'Poppins',
                        fontWeight: '600',
                        marginBottom: '20px',
                    }}
                >
                    {cancelText}
                </Button>

                <Button
                    onClick={onConfirm}
                    style={{
                        backgroundColor: '#999999',
                        color: 'white',
                        border: 'none',
                        borderRadius: '10px',
                        fontFamily: 'Poppins',
                        fontWeight: '600',
                    }}
                >
                    {confirmText}
                </Button>

            </Offcanvas.Body>
        </Offcanvas>
    );
}
