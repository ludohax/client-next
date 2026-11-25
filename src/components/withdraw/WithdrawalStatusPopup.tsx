import React from 'react';
import { Offcanvas } from 'react-bootstrap';
import Lottie from 'lottie-react';
// const SuccessIcon = '/media/withdraw/success_gif.gif';
import SuccessAnimation from '../../assets/withdraw/success_gif.json';
const FailedIcon = '/media/withdraw/failed.png';
const WarningIcon = '/media/withdraw/warning.png';

function WithdrawalStatusPopup({ show, onClose, status, errorMessage, statusTitle }: { show: boolean; onClose: () => void; status: string; errorMessage: string; statusTitle: string }) {
    const handleClose = () => {
        onClose();
    };

    const renderIcon = () => {
        if (status === 'success') {
            return <Lottie animationData={SuccessAnimation} style={{ width: '100px', height: '100px', margin: '0 auto' }} />;
        } else if (status === 'failed') {
            return <img src={FailedIcon} alt="failed" className="img-fluid" style={{ width: '80px', height: '80px' }} />;
        } else if (status === 'limit') {
            return <img src={WarningIcon} alt="warning" className="img-fluid" style={{ width: '80px', height: '80px' }} />;
        }
        return null;
    };

    const renderContent = () => {
        let icon = WarningIcon;
        let titleClass = "text-warning";

        if (status === 'success') {
            // icon = SuccessIcon;
            titleClass = "text-success";
            return (
                <div className="text-center p-3">
                    <div className="mb-3">
                        {/* <img
                            src={icon}
                            alt="success"
                            className="img-fluid mx-auto"
                            style={{ maxWidth: '100px', maxHeight: '100px' }}
                        /> */}
                        {renderIcon()}
                    </div>
                    <h4 className="mb-2 text-success">Withdrawal Successful</h4>
                    <p className=" text-muted" style={{ fontFamily: 'exo2', fontSize: '14px' }}>Your withdrawal request has been submitted successfully. It will be processed within 24 hours.</p>
                </div>
            );
        } else if (status === 'failed') {
            // icon = FailedIcon;
            titleClass = "text-danger";
            return (
                <div className="text-center p-3">
                    <div className="mb-3">
                        {/* <img
                            src={icon}
                            alt="failed"
                            className="img-fluid mx-auto"
                            style={{ width: '80px', height: '80px' }}
                        /> */}
                        {renderIcon()}
                    </div>
                    <h4 className="mb-2 text-danger">Withdrawal Failed</h4>
                    <p className="text-muted" style={{ fontFamily: 'exo2', fontSize: '14px' }}>{errorMessage || 'Something went wrong with your withdrawal request. Please try again later.'}</p>
                </div>
            );
        } else if (status === 'limit') {
            return (
                <div className="">
                    <p className="text-start text-muted" style={{ fontFamily: 'exo2', fontSize: '14px' }}>{errorMessage || 'Withdrawals are limited. Please try again later.'}</p>
                </div>
            );
        }

        return (
            <div className="text-center p-3">
                <p className="text-muted">Processing your request...</p>
            </div>
        );
    };

    return (
        <Offcanvas
            show={show}
            onHide={handleClose}
            placement="bottom"
            backdrop={true}
            style={{
                borderTopLeftRadius: '20px',
                borderTopRightRadius: '20px',
                height: 'auto'
            }}
        >
            <Offcanvas.Header closeButton>
                <Offcanvas.Title>
                    {status === 'limit' && (
                        <img
                            src={WarningIcon}
                            alt="limit"
                            className="me-2"
                            style={{ maxWidth: '25px', maxHeight: '25px' }}
                        />
                    )}
                    <span style={{ fontFamily: 'exo2', fontSize: '22px', fontWeight: '600' }}> {statusTitle || "Withdrawal Status"}</span>
                </Offcanvas.Title>
            </Offcanvas.Header>
            <Offcanvas.Body style={{ paddingTop: '0' }}>
                {renderContent()}
            </Offcanvas.Body>
        </Offcanvas>
    );
}

export default WithdrawalStatusPopup;