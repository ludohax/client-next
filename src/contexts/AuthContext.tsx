'use client';

import {
  createContext,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { toast } from 'react-toastify';
import { useRouter } from 'next/navigation';
import { API_URL, assertSession, getHeader } from '@/utils';
import { generateRandomFullName } from '@/utils/nameGenerator';
import UnderMaintenancePopup from '@/components/popupScreens/UnderMaintenancePopup';

interface Reply {
  err?: string;
  code?: string;
  id?: string;
  key?: string;
  redirectToRegister?: boolean;
  isValidSession?: boolean;
  registerPage?: boolean;
}
interface OtpOptions {
  voice?: boolean;
  isLogin?: boolean;
}
async function request(
  path: string,
  method: string,
  body?: object,
  authenticated = false,
): Promise<Reply> {
  const response = await fetch(API_URL + path, {
    method,
    headers: authenticated
      ? getHeader()
      : { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
    cache: 'no-store',
  });
  const reply: Reply = await response.json();
  assertSession(reply);
  if (!response.ok)
    throw new Error(reply.err || 'Request failed. Please try again.');
  return reply;
}
function usePhoneAuth(setLoggedIn: (value: boolean) => void) {
  const router = useRouter();
  const [phone, updatePhone] = useState('');
  const [otp, updateOTP] = useState('');
  const [referCode, updateReferCode] = useState('');
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [resendDisabled, setResendDisabled] = useState(false);
  const [maintenance, setMaintenance] = useState(false);
  const busy = useRef(false);
  const run = async (action: () => Promise<void>) => {
    if (busy.current) return;
    busy.current = true;
    setLoading(true);
    try {
      await action();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Please try again.');
    } finally {
      busy.current = false;
      setLoading(false);
    }
  };
  const redirect = (path: string) =>
    router.push(path + '?' + new URLSearchParams({ phone }));
  const handlePhoneSubmit = (isLogin = false) =>
    run(async () => {
      if (!/^[6-9]\d{9}$/.test(phone))
        throw new Error('Please enter a valid phone number.');
      const reply = await request(
        '/auth/otp',
        'PATCH',
        { phone: phone.trim(), isLogin },
        true,
      );
      if (
        isLogin &&
        (reply.redirectToRegister || reply.err?.includes('Not Registered'))
      ) {
        redirect('/register');
        return;
      }
      if (reply.err) throw new Error(reply.err);
      setStep(1);
    });
  const handleRegisterSubmit = () =>
    run(async () => {
      if (!/^[6-9]\d{9}$/.test(phone))
        throw new Error('Please enter a valid phone number.');
      if (!(await request('/site/status', 'GET')).registerPage) {
        setMaintenance(true);
        return;
      }
      const reply = await request('/auth/register', 'POST', {
        fullName: generateRandomFullName(),
        phone: phone.trim(),
        referelCode: referCode.trim(),
        reason: 'REGISTER',
      });
      if (reply.code === 'USER_EXISTS') {
        redirect('/login');
        return;
      }
      if (reply.err) throw new Error(reply.err);
      if (!reply.id || !reply.key)
        throw new Error('Registration did not return a session.');
      localStorage.setItem('id', reply.id);
      localStorage.setItem('key', reply.key);
      localStorage.setItem('otpConfirmed', 'false');
      localStorage.setItem('phone', phone);
      setStep(1);
    });
  const handleVerifySubmit = (isLogin = false) =>
    run(async () => {
      if (!otp.trim()) throw new Error('Please enter the one-time password.');
      const reply = await request(
        isLogin ? '/auth/login' : '/auth/confirmotp',
        'POST',
        isLogin
          ? {
              phone: phone.trim(),
              otp: otp.trim(),
              browserId: localStorage.getItem('browserId') || '',
            }
          : { phone: phone.trim(), otpCode: otp.trim() },
        !isLogin,
      );
      if (reply.err) throw new Error(reply.err);
      if (isLogin) {
        if (!reply.id || !reply.key)
          throw new Error('Login did not return a session.');
        localStorage.setItem('id', reply.id);
        localStorage.setItem('key', reply.key);
      } else {
        localStorage.setItem('otp', otp);
        localStorage.setItem('otpConfirmed', 'true');
      }
      setLoggedIn(true);
      router.replace('/');
    });
  const resendOTP = ({ voice = false, isLogin = false }: OtpOptions = {}) =>
    run(async () => {
      updateOTP('');
      setResendDisabled(true);
      const reply = await request(
        '/auth/otp',
        'PATCH',
        { phone: phone.trim(), voice, isLogin, isResend: true },
        true,
      );
      if (reply.redirectToRegister) {
        redirect('/register');
        return;
      }
      if (reply.err) throw new Error(reply.err);
      toast.success(voice ? 'OTP sent via call' : 'OTP sent');
    });
  return {
    state: { phone, otp, referCode, step, loading, resendDisabled },
    maintenance,
    setMaintenance,
    updatePhone,
    updateOTP,
    updateReferCode,
    setResendDisabled,
    handlePhoneSubmit,
    handleVerifySubmit,
    handleRegisterSubmit,
    resendOTP,
    handleChangeNumber: () => {
      updateOTP('');
      setStep(0);
    },
  };
}
const Context = createContext<ReturnType<typeof usePhoneAuth> | null>(null);
export function AuthProvider({
  children,
  setLoggedIn,
}: {
  children: ReactNode;
  setLoggedIn: (active: boolean) => void;
}) {
  const auth = usePhoneAuth(setLoggedIn);
  return (
    <Context.Provider value={auth}>
      {children}
      {auth.maintenance && (
        <UnderMaintenancePopup
          title="Registration unavailable"
          message="Registrations are currently closed. Please try again later."
          onClose={() => auth.setMaintenance(false)}
        />
      )}
    </Context.Provider>
  );
}
export function useAuth() {
  const value = useContext(Context);
  if (!value) throw new Error('AuthProvider is required');
  return value;
}
