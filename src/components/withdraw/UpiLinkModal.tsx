import type { Customer } from '@/lib/models';

import React, { useState, useEffect } from 'react';
import { Offcanvas, Button, Stack } from 'react-bootstrap';
const alert_icon = '/media/alert.png';
const profile_icon = '/media/withdraw/profile.png';
const upi_icon = '/media/withdraw/upi_icon.png';
const bulb_icon = '/media/kyc/bulb.png';

const UpiLinkModal = ({ userData, loading, onClose, onSubmit, errorMessage, linkedUpi }: { userData: Customer; loading: boolean; onClose: () => void; onSubmit: ()=>void; errorMessage: string; linkedUpi: string }) => {
    const [upiId, setUpiId] = useState('');
    const [show, setShow] = useState(true);
    const [displayMessage, setDisplayMessage] = useState('Account Details must match with KYC Name.');
    const [isError, setIsError] = useState(false);

    const upiRegex = /^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z0-9]{2,64}$/;

    useEffect(() => {
        if (errorMessage) {
            setDisplayMessage(errorMessage);
            setIsError(true);
        } else {
            setDisplayMessage('Account Details must match with KYC Name.');
            setIsError(false);
        }
    }, [errorMessage]);


    const handleUpiInput = (e: { target: { value: string; }; }) => {
        setUpiId(e.target.value.replace(/\s/g, ''));
    };

    const handleSubmit = () => {
        if (!upiId) {
            setDisplayMessage('Please enter UPI ID');
            setIsError(true);
            return;
        }

        if (!upiRegex.test(upiId)) {
            setDisplayMessage('Invalid UPI ID format. Example: example@upi');
            setIsError(true);
            return;
        }

        onSubmit(upiId);
    };

    const handleClose = () => {
        setIsError(false);
        setDisplayMessage('Account Details must match with KYC Name.');
        setShow(false);

        setTimeout(() => {
            onClose();
        }, 300);
    };

    const isSameAsLinkedAccount = () => {
        if (!linkedUpi) return false;
        return upiId.trim().toLowerCase() === linkedUpi.trim().toLowerCase();
    };

    return (
        <>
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
                        className="text-center"
                        style={{
                            fontFamily: 'exo2',
                            fontSize: '20px',
                            fontWeight: '600',
                        }}
                    >
                        Link UPI Account
                    </Offcanvas.Title>
                </Offcanvas.Header>

                <Offcanvas.Body className="d-flex flex-column" style={{ paddingTop: '0' }}>
                    <div
                        className="form-group input-container mb-3"
                        style={{
                            backgroundColor: '#EAEAEA',
                            borderRadius: '10px',
                            display: 'flex',
                            alignItems: 'center',
                            padding: '10px'
                        }}
                    >
                        <img
                            src={profile_icon}
                            alt="profile"
                            style={{
                                marginRight: '10px',
                                width: '24px',
                                height: '24px'
                            }}
                        />
                        <input
                            type="text"
                            className="form-control"
                            value={userData?.fullName || ''}
                            disabled
                            style={{
                                backgroundColor: 'transparent',
                                border: 'none',
                                fontFamily: 'Poppins',
                                marginLeft: '0px'
                            }}
                        />
                    </div>

                    <div
                        className="form-group input-container mb-3"
                        style={{
                            borderRadius: '10px',
                            border: '2px solid #929292',
                            display: 'flex',
                            alignItems: 'center',
                            padding: '10px'
                        }}
                    >
                        <img
                            src={upi_icon}
                            alt="upi"
                            style={{
                                marginRight: '10px',
                                width: '32px',
                                height: '28px'
                            }}
                        />
                        <input
                            type="text"
                            className="form-control"
                            placeholder="Enter UPI Address"
                            value={upiId}
                            autoFocus
                            onChange={handleUpiInput}
                            disabled={loading}
                            style={{
                                border: 'none',
                                fontFamily: 'Poppins',
                                boxShadow: 'none',
                                marginLeft: '0px'
                            }}
                        />
                    </div>

                    <div
                        className="note d-flex align-items-center mb-3"
                        style={{
                            fontFamily: 'exo2',
                            fontSize: '12px',
                            color: isError ? 'red' : '#666'
                        }}
                    >
                        <img
                            src={isError ? alert_icon : bulb_icon}
                            alt="info"
                            style={{
                                width: '22px',
                                height: '22px',
                                marginRight: '10px'
                            }}
                        />
                        <span>{displayMessage}</span>
                    </div>

                    <Stack gap={2} className="mt-auto">
                        <Button
                            // size="lg"
                            onClick={handleSubmit}
                            disabled={loading || !upiId || !upiRegex.test(upiId) || isSameAsLinkedAccount()}
                            style={{
                                backgroundColor: '#FFCA37',
                                color: 'black',
                                border: 'none',
                                borderRadius: '10px',
                                fontFamily: 'Poppins',
                                fontWeight: '600'
                            }}
                        >
                            {loading ? 'Linking...' : 'Link UPI ID'}
                        </Button>
                    </Stack>
                </Offcanvas.Body>
            </Offcanvas>
        </>
    );
};

export default React.memo(UpiLinkModal);