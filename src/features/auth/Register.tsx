import { useEffect, useState } from 'react';
import { useLocation } from '@/lib/navigation';
import { convertQueryToObject } from '../../utils';
import { AuthProvider, useAuth } from '../../contexts/AuthContext';
import PhoneInput from '../../components/auth/PhoneInput';
import OTPStepComponent from '../../components/auth/OTPStepComponent';
import SubmitButton from '../../components/auth/SubmitButton';
import LegalTerms from '../../components/LegalTerms';
import DiceGif from '../../components/DiceGif';
import BonusAlert from '../../components/BonusAlert';

// Registration form component
const RegisterForm = () => {
  const {
    state: { phone, referCode, loading },
    updatePhone,
    updateReferCode,
    handleRegisterSubmit,
  } = useAuth();

  const [isRefered, setIsRefered] = useState(false);
  const location = useLocation();

  // Parse any query parameters when component mounts
  useEffect(() => {
    const { refer: referFromUrl, phone: phoneFromUrl } = convertQueryToObject(
      location.search,
    );

    if (referFromUrl && /^\d+$/.test(referFromUrl)) {
      updateReferCode(referFromUrl);
      setIsRefered(true);
    }

    if (phoneFromUrl) {
      updatePhone(phoneFromUrl);
    }
  }, [location]);

  const isPhoneValid = () => {
    return (
      phone.length === 10 && ['6', '7', '8', '9'].includes(phone.charAt(0))
    );
  };

  return (
    <div>
      <h1
        className="text-start"
        style={{ fontSize: '24px', fontFamily: 'exo2', fontWeight: 'bold' }}
      >
        Signing Up
      </h1>
      <div>
        <label
          className="w-100 text-start form-label"
          style={{ fontFamily: 'Poppins', fontSize: '15px', marginTop: '12px' }}
        >
          Join Over A Million Active Players
        </label>
        <PhoneInput value={phone} onChange={updatePhone} />
        <div className="d-flex align-items-center justify-content-center py-3">
          <input
            type="number"
            className="form-control"
            placeholder="Referral Code"
            style={{
              marginLeft: '0px',
              fontFamily: 'exo2',
              marginTop: '12px',
              color: '#424242',
              fontSize: '20px',
              borderColor: '#B4B4B4',
              borderWidth: '2px',
              borderRadius: '10px',
              backgroundColor: '#F5F5F5',
              outline: 'none',
              boxShadow: 'none',
            }}
            value={referCode}
            onChange={(e) => updateReferCode(e.target.value.replace(/\D/g, ''))}
            disabled={isRefered}
          />
        </div>
        <div className="d-grid py-2">
          <SubmitButton
            text="GET OTP"
            loading={loading}
            disabled={!isPhoneValid()}
            onClick={() => handleRegisterSubmit()}
            className="btn"
          />
        </div>
      </div>
    </div>
  );
};

// OTP verification step for registration (using shared component)
const OTPStep = () => {
  const {
    state: { otp, loading, resendDisabled },
    updateOTP,
    handleVerifySubmit,
    handleChangeNumber,
    resendOTP,
    setResendDisabled,
  } = useAuth();

  return (
    <>
      <OTPStepComponent
        otp={otp}
        loading={loading}
        resendDisabled={resendDisabled}
        updateOTP={updateOTP}
        handleVerifySubmit={() => handleVerifySubmit(false)}
        handleChangeNumber={handleChangeNumber}
        resendOTP={resendOTP}
        setResendDisabled={setResendDisabled}
        isLogin={false}
        buttonText="DONE"
        title="Enter OTP"
      />
    </>
  );
};

// Component to render based on current step
const RegisterSteps = () => {
  const {
    state: { step },
  } = useAuth();

  return step === 0 ? <RegisterForm /> : <OTPStep />;
};

// Main Register component
const Register = ({
  setLoggedIn,
}: {
  setLoggedIn: (value: boolean) => void;
}) => {
  return (
    <AuthProvider setLoggedIn={setLoggedIn}>
      <div className="register-container">
        <div className="register-content">
          <RegisterSteps />
        </div>
        <div style={{ marginTop: '8px' }}>
          <BonusAlert />
        </div>
        <DiceGif />
        <LegalTerms />
      </div>
    </AuthProvider>
  );
};

export default Register;
