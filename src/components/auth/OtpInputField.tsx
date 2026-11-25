import React, { useState, useCallback, useEffect, useRef } from 'react';
import OtpInput from '../BlockOTP';
import { CountdownTimer } from '../CountDownTimer';

const OtpInputField = ({
    value,
    onChange,
    onChangeNumber,
    onResend,
    resendDisabled,
    onResendComplete,
    numInputs = 6,
    showVoiceOption = false
}: { value: string; onChange: (value: string) => void; onChangeNumber: ()=>void; onResend: (options:{voice:boolean})=>void; resendDisabled: boolean; onResendComplete: ()=>void; numInputs?: number; showVoiceOption?: boolean }) => {
    const [showCountdown, setShowCountdown] = useState(true);
    const [key, setKey] = useState(0); // Key for forcing remount of CountdownTimer
    const [resendCount, setResendCount] = useState(0);
    const timerMountedRef = useRef(false);

    const handleCountdownComplete = useCallback(() => {
        setShowCountdown(false);
        if (onResendComplete) {
            onResendComplete();
        }
    }, [onResendComplete]);

    const handleResend = useCallback((voice = false) => {
        if (onResend) {
            onResend({ voice });
        }
        setShowCountdown(true);
        setKey(prev => prev + 1); // Force new instance of CountdownTimer

        if (!voice) {
            setResendCount(prev => prev + 1);
        }
    }, [onResend]);

    useEffect(() => {
        if (showCountdown) {
            timerMountedRef.current = true;
        }
    }, [showCountdown]);

    return (
        <div className='w-100' style={{ marginTop: '20px' }}>
            <OtpInput
                value={value}
                onChange={onChange}
                numInputs={numInputs}
                isInputNum={true}
                shouldAutoFocus={true}
                hasErrored={false}
                isDisabled={false}
            />

            <div className="d-flex justify-content-end mt-3">
                {showCountdown ? (
                    <CountdownTimer
                        key={key} // Key prop forces remount
                        onComplete={handleCountdownComplete}
                    />
                ) : (
                    <div>
                        {resendCount < 3 ? (
                            <button
                                className="btn p-0"
                                style={{ color: '#408DFF', fontFamily: 'Poppins', fontWeight: 'bold', fontSize: '14px' }}
                                onClick={() => handleResend(false)}
                            >
                                RESEND OTP
                            </button>
                        ) : (
                            <button
                                className="btn p-0 ms-3"
                                style={{ color: '#408DFF', fontFamily: 'Poppins', fontWeight: 'bold', fontSize: '14px' }}
                                onClick={() => handleResend(true)}
                                disabled={resendDisabled}
                            >
                                RESEND OTP
                            </button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default OtpInputField;