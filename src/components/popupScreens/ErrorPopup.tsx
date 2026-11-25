import React, { useState, useEffect } from 'react';
import { Offcanvas, Button } from 'react-bootstrap';

const warning_icon = '/media/withdraw/warning.png';

const ErrorPopup = ({ show, onClose, errorMessage, title }: { show: boolean; onClose: () => void; errorMessage: string; title?: string }) => {
    const [localShow, setLocalShow] = useState(show);

    // Update local state when prop changes
    useEffect(() => {
        setLocalShow(show);
    }, [show]);

    const handleClose = () => {
        setLocalShow(false);

        // Wait for animation to complete before calling onClose
        setTimeout(() => {
            onClose();
        }, 300);
    };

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
                        color: '#000'
                    }}
                >
                    <img
                        src={warning_icon}
                        alt="warning"
                        style={{
                            width: '25px',
                            height: '25px',
                            marginRight: '10px'
                        }}
                    />
                    {title || "Error"}
                </Offcanvas.Title>
            </Offcanvas.Header>

            <Offcanvas.Body className="d-flex flex-column">
                <div className="text-start mb-4">

                    <div
                        style={{
                            fontFamily: 'Poppins',
                            fontSize: '16px',
                            color: '#333',
                        }}
                    >
                        {errorMessage || 'Something went wrong. Please try again.'}
                    </div>
                </div>

                <Button
                    onClick={handleClose}
                    style={{
                        backgroundColor: '#FFCA37',
                        color: 'black',
                        border: 'none',
                        borderRadius: '10px',
                        fontFamily: 'Poppins',
                        fontWeight: '600',
                        width: '100%',
                        marginTop: 'auto'
                    }}
                >
                    Okay
                </Button>
            </Offcanvas.Body>
        </Offcanvas>
    );
};

export default React.memo(ErrorPopup);