
import React, { useState } from 'react';
import { Offcanvas, Button, Stack } from 'react-bootstrap';
const alertIcon = '/media/alert.png';
const bulbIcon = '/media/kyc/bulb.png';

export default function UsernameUpdatePopup({
    currentUsername,
    onClose,
    onUpdate,
    error,
    loading
}: { currentUsername: string; onClose: () => void; onUpdate:(value:string)=>void; error: string; loading: boolean }) {
    const [newUsername, setNewUsername] = useState('');
    const [show, setShow] = useState(true);

    const handleClose = () => {
        setShow(false);

        // Wait for animation to complete before calling onClose
        setTimeout(() => {
            onClose();
        }, 300);
    };

    const handleUpdate = () => {
        if (newUsername.trim() && newUsername.trim() !== currentUsername) {
            onUpdate(newUsername);
        }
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
                    className="text-center"
                    style={{
                        fontFamily: 'exo2',
                        fontSize: '20px',
                        fontWeight: '600',
                    }}
                >
                    Update Username
                </Offcanvas.Title>
            </Offcanvas.Header>

            <Offcanvas.Body className="d-flex flex-column" style={{ paddingTop: '0' }}>
                <input
                    type="text"
                    className="form-control mb-3"
                    placeholder="Enter Desired Username"
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    maxLength={10}
                    style={{
                        marginLeft: '0px',
                        border: '2px solid #929292',
                        borderRadius: '10px',
                        fontFamily: 'Poppins',
                        boxShadow: 'none',
                        outline: 'none',
                    }}
                />

                <div
                    className={`mb-3 d-flex align-items-center ${error ? 'text-danger text-start' : 'text-muted'}`}
                    style={{
                        fontFamily: error ? 'Poppins' : 'exo2',
                        fontSize: error ? '14px' : '12px',
                    }}
                >
                    {error ? (
                        <>
                            <img src={alertIcon} alt="Alert" style={{ width: '24px', height: '24px', marginRight: '10px' }} />
                            {error}
                        </>
                    ) : (
                        <>
                            <img
                                src={bulbIcon}
                                alt="Info"
                                style={{
                                    width: '22px',
                                    height: '22px',
                                    marginRight: '10px'
                                }}
                            />
                            <span>You can update username once in every 30 days</span>
                        </>
                    )}
                </div>

                <Stack gap={2} className="mt-auto">
                    <Button
                        // size="lg"
                        onClick={handleUpdate}
                        disabled={loading || !newUsername.trim() || newUsername.trim() === currentUsername}
                        style={{
                            backgroundColor: '#FFCA37',
                            color: 'black',
                            border: 'none',
                            borderRadius: '10px',
                            fontFamily: 'Poppins',
                            fontWeight: '600',
                            boxShadow: 'none'
                        }}
                    >
                        {loading ? 'Updating...' : 'Update'}
                    </Button>
                </Stack>
            </Offcanvas.Body>
        </Offcanvas>
    );
}