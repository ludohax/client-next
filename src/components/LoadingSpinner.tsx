import React from 'react';

const LoadingSpinner = () => {
    const spinnerRingKeyframes = `
        @keyframes spinner-ring {
            0% {
                transform: rotate(0deg);
            }
            100% {
                transform: rotate(360deg);
            }
        }
    `;

    const fadeKeyframes = `
        @keyframes fade {
            0%, 100% { opacity: 0.5; }
            50% { opacity: 1; }
        }
    `;

    return (
        <div className="spinner-container" style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            height: '100vh',
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
        }}>
            <style>
                {spinnerRingKeyframes}
                {fadeKeyframes}
            </style>
            <div className="spinner" style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
            }}>
                <div className="spinner-ring" style={{
                    display: 'inline-block',
                    height: '80px',
                    position: 'relative',
                }}>
                    <div style={{
                        content: '""',
                        display: 'block',
                        width: '64px',
                        height: '64px',
                        borderRadius: '50%',
                        border: '6px solid #FFCA37',
                        borderColor: '#FFCA37 transparent #FFCA37 transparent',
                        animation: 'spinner-ring 1.2s linear infinite',
                    }}></div>
                </div>
                <div className="spinner-text" style={{
                    marginTop: '20px',
                    fontFamily: 'Poppins',
                    fontSize: '16px',
                    fontWeight: '500',
                    color: '#333',
                    letterSpacing: '1px',
                    animation: 'fade 1.5s ease-in-out infinite',
                }}>Loading</div>
            </div>
        </div>
    );
};

export default LoadingSpinner;