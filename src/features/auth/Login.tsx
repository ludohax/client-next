import { useEffect } from 'react';
import { useLocation, useNavigate } from '@/lib/navigation';
import { AuthProvider, useAuth } from '../../contexts/AuthContext';
import PhoneInput from '../../components/auth/PhoneInput';
import OTPStepComponent from '../../components/auth/OTPStepComponent';
import SubmitButton from '../../components/auth/SubmitButton';
import BonusAlert from '../../components/BonusAlert';
import LegalTerms from '../../components/LegalTerms';
import DiceGif from '../../components/DiceGif';
import { convertQueryToObject } from '../../utils';

// Phone number input screen
const NumberStep = () => {
  const location = useLocation();
  const {
    state: { phone, loading },
    updatePhone,
    handlePhoneSubmit,
  } = useAuth();

  useEffect(() => {
    const { phone: phoneFromUrl } = convertQueryToObject(location.search);
    if (!phoneFromUrl) return;
    updatePhone(phoneFromUrl);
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
        Sign-up or Sign-in
      </h1>
      <div>
        <label
          className="w-100 text-start form-label"
          style={{ fontFamily: 'Poppins', fontSize: '15px', marginTop: '12px' }}
        >
          Join Over A Million Active Players
        </label>

        <PhoneInput value={phone} onChange={updatePhone} />

        <div className="d-grid py-3">
          <SubmitButton
            text="NEXT"
            loading={loading}
            disabled={!isPhoneValid()}
            onClick={() => handlePhoneSubmit(true)}
          />
        </div>
      </div>
    </div>
  );
};

// OTP verification screen (using shared component)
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
    <div>
      <OTPStepComponent
        otp={otp}
        loading={loading}
        resendDisabled={resendDisabled}
        updateOTP={updateOTP}
        handleVerifySubmit={handleVerifySubmit}
        handleChangeNumber={handleChangeNumber}
        resendOTP={resendOTP}
        setResendDisabled={setResendDisabled}
        isLogin={true}
      />
    </div>
  );
};

// Dynamic component renderer based on current step
const GetComponent = () => {
  const {
    state: { step },
  } = useAuth();

  switch (step) {
    case 0:
      return (
        <>
          <NumberStep />
          <BonusAlert />
        </>
      );
    case 1:
      return (
        <>
          <OTPStep />
        </>
      );
    default:
      return <div>404</div>;
  }
};

// Main Login component
const Login = ({
  setLoggedIn,
  loggedIn,
}: {
  setLoggedIn: (value: boolean) => void;
  loggedIn: boolean;
}) => {
  const navigate = useNavigate();

  useEffect(() => {
    if (loggedIn) {
      navigate('/');
    }
  }, [loggedIn, navigate]);

  return (
    <AuthProvider setLoggedIn={setLoggedIn}>
      <div className="login-container">
        {/* <HeaderSection /> */}

        <div className="login-content">
          <GetComponent />
        </div>

        <DiceGif />
        <LegalTerms />
      </div>
    </AuthProvider>
  );
};

export default Login;
