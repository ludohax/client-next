import React, { useState, useEffect } from 'react';
import { Offcanvas, Button } from 'react-bootstrap';
import { useNavigate } from '@/lib/navigation';
import Lottie from 'lottie-react';

// const wallet_icon = '/media/wallet_gif.gif';
import walletAnimation from '../../assets/wallet_gif.json';

const InsufficientBalancePopup = ({ show, onClose }: { show: boolean; onClose: () => void }) => {
    const [localShow, setLocalShow] = useState(show);
    const navigate = useNavigate();
    useEffect(() => {
        setLocalShow(show);
    }, [show]);

    const handleClose = () => {
        setLocalShow(false);
        setTimeout(() => {
            onClose();
        }, 300);
    };

    const handleAddCash = () => {
        setLocalShow(false);
        setTimeout(() => {
            onClose();
        }, 300);
        navigate('/buy');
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
                textAlign: 'center',
            }}
        >
            <Offcanvas.Header closeButton>
                <Offcanvas.Title
                    style={{
                        fontFamily: 'exo2',
                        fontSize: '18px',
                        fontWeight: '600',
                        color: '#000',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px'
                    }}
                >
                    <svg style={{ marginRight: '10px' }} xmlns="http://www.w3.org/2000/svg" width="30" height="30" fill="currentColor" class="bi bi-emoji-frown" viewBox="0 0 16 16">
                        <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16" />
                        <path d="M4.285 12.433a.5.5 0 0 0 .683-.183A3.5 3.5 0 0 1 8 10.5c1.295 0 2.426.703 3.032 1.75a.5.5 0 0 0 .866-.5A4.5 4.5 0 0 0 8 9.5a4.5 4.5 0 0 0-3.898 2.25.5.5 0 0 0 .183.683M7 6.5C7 7.328 6.552 8 6 8s-1-.672-1-1.5S5.448 5 6 5s1 .672 1 1.5m4 0c0 .828-.448 1.5-1 1.5s-1-.672-1-1.5S9.448 5 10 5s1 .672 1 1.5" />
                    </svg>
                    Insufficient Balance
                </Offcanvas.Title>
            </Offcanvas.Header>

            <Offcanvas.Body className="d-flex flex-column align-items-center">
                {/* <img
                    src={wallet_icon}
                    alt="Wallet"
                    style={{
                        width: '100px',
                        height: '100px',
                        marginBottom: '20px',
                    }}
                /> */}

                <Lottie
                    animationData={walletAnimation}
                    style={{ width: '100px', height: '100px', marginBottom: '20px' }}
                />

                <Button
                    onClick={handleAddCash}
                    style={{
                        backgroundColor: '#FFCA37',
                        color: 'black',
                        border: 'none',
                        borderRadius: '10px',
                        fontFamily: 'Poppins',
                        fontWeight: '600',
                        fontSize: '16px',
                        width: '100%',
                        padding: '10px',
                    }}
                >
                    Add Cash
                </Button>
            </Offcanvas.Body>
        </Offcanvas>
    );
};

export default React.memo(InsufficientBalancePopup);
