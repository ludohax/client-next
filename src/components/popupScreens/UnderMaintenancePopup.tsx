import React, { lazy, Suspense, useState } from 'react';
import { Offcanvas } from 'react-bootstrap';
import maintenanceAnimation from '../../assets/maintenance_gif.json';
import unavailableAnimation from '../../assets/unavailable_gif.json';

const Lottie = lazy(() => import('lottie-react'));

export default function UnderMaintenancePopup({
    message,
    onClose,
    title
}: { message: string; onClose: () => void; title?: string }) {
    const [show, setShow] = useState(true);

    const handleClose = () => {
        setShow(false);
        setTimeout(() => {
            if (onClose) {
                onClose();
            }
        }, 300);
    };

    return (
        <Offcanvas
            show={show}
            onHide={handleClose}
            placement="bottom"
            style={{
                borderTopLeftRadius: '20px',
                borderTopRightRadius: '20px',
                height: 'auto'
            }}
        >
            <Offcanvas.Header closeButton>
                <Offcanvas.Title
                    style={{
                        fontFamily: 'exo2',
                        fontSize: '20px',
                        fontWeight: '600'
                    }}
                >
                    <svg style={{ marginRight: '10px' }} xmlns="http://www.w3.org/2000/svg" width="30" height="30" fill="currentColor" class="bi bi-emoji-frown" viewBox="0 0 16 16">
                        <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16" />
                        <path d="M4.285 12.433a.5.5 0 0 0 .683-.183A3.5 3.5 0 0 1 8 10.5c1.295 0 2.426.703 3.032 1.75a.5.5 0 0 0 .866-.5A4.5 4.5 0 0 0 8 9.5a4.5 4.5 0 0 0-3.898 2.25.5.5 0 0 0 .183.683M7 6.5C7 7.328 6.552 8 6 8s-1-.672-1-1.5S5.448 5 6 5s1 .672 1 1.5m4 0c0 .828-.448 1.5-1 1.5s-1-.672-1-1.5S9.448 5 10 5s1 .672 1 1.5" />
                    </svg>
                    {title || "Under Maintenance"}
                </Offcanvas.Title>
            </Offcanvas.Header>

            <Offcanvas.Body className="d-flex flex-column text-center" style={{ paddingTop: '0' }}>
                <div className="mb-3 d-flex justify-content-center align-items-center">
                    <Suspense fallback={null}>
                        <Lottie
                            animationData={title === "Live Chat Unavailable" ? unavailableAnimation : maintenanceAnimation}
                            style={{ width: '91px', height: '91px' }}
                        />
                    </Suspense>
                </div>

                <p
                    style={{
                        fontFamily: 'exo2',
                        fontSize: '15px',
                        textAlign: 'center',
                        opacity: '0.7',
                        marginBottom: '20px',
                    }}
                >
                    {message}
                </p>
            </Offcanvas.Body>
        </Offcanvas>
    );
}