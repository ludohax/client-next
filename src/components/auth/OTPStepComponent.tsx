import React, { useEffect } from 'react';
import { ArrowLeftShort } from 'react-bootstrap-icons';
import OtpInputField from './OtpInputField';
import SubmitButton from './SubmitButton';

const OTPStepComponent = ({
    otp,
    loading,
    resendDisabled,
    updateOTP,
    handleVerifySubmit,
    handleChangeNumber,
    resendOTP,
    setResendDisabled,
    isLogin = true,
    buttonText = "DONE",
    showVoiceOption = false,
    title = "Enter OTP",
    subtitle = "Join Over A Million Active Players"
}: { otp: string; loading: boolean; resendDisabled: boolean; updateOTP: (value: string) => void; handleVerifySubmit: (isLogin?:boolean)=>void; handleChangeNumber: ()=>void; resendOTP: (options:{voice?:boolean;isLogin?:boolean})=>void; setResendDisabled: (value:boolean)=>void; isLogin?: boolean; buttonText?: string; showVoiceOption?: boolean; title?: string; subtitle?: string }) => {

    useEffect(() => {
        window.scrollTo(0, 0);
        if (!resendDisabled) {
            setResendDisabled(true);
        }
    }, []);

    return (
        <div>
            <div className="text-start" style={{ fontSize: '24px', fontFamily: 'exo2', fontWeight: 'bold' }}>
                {title}
            </div>

            <label className="w-100 text-start form-label" style={{ fontFamily: 'Poppins', fontSize: '15px', marginTop: '12px' }}>
                {subtitle}
            </label>

            <div>
                <div className="">
                    <OtpInputField
                        value={otp}
                        onChange={updateOTP}
                        onChangeNumber={handleChangeNumber}
                        onResend={(options) => resendOTP({ ...options, isLogin })}
                        resendDisabled={resendDisabled}
                        onResendComplete={() => setResendDisabled(false)}
                        showVoiceOption={showVoiceOption}
                    />
                </div>

                <div className="d-grid py-3">
                    <SubmitButton
                        text={buttonText}
                        loading={loading}
                        disabled={!otp || otp.length !== 6}
                        onClick={() => handleVerifySubmit(true)}
                        className="btn"
                    />
                </div>

                <div className="d-flex align-items-center justify-content-center py-3">
                    <button
                        className="btn p-0 d-flex align-items-center"
                        onClick={handleChangeNumber}
                    >
                        <ArrowLeftShort className="me-1" style={{ width: '24px', height: '24px', color: '#000' }} />
                        <span className="change-number-text" style={{ fontFamily: 'Poppins', fontSize: '16px', fontWeight: 'bold', color: '#4E3E15', textDecoration: 'none' }}>
                            CHANGE NUMBER
                        </span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default OTPStepComponent;