'use client';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { io, type Socket } from 'socket.io-client';
import * as msgpack from 'socket.io-msgpack-parser';
import { useRouter } from 'next/navigation';
import { UserContext } from '@/hook/User';
import { SiteStatusContext } from '@/hook/SiteStatus';
import { API_URL, WS_ENDPOINT, IS_PROD } from '@/lib/services';
import { getHeader, clearLocalStorage } from '@/utils';
import { guest, type Customer } from './customer';

interface Session {
  ready: boolean;
  loggedIn: boolean;
  user: Customer;
  socket: Socket | null;
  setLoggedIn: (active: boolean) => void;
  fetchUser: () => Promise<void>;
}
const SessionContext = createContext<Session | null>(null);
export function SessionProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [loggedIn, setActive] = useState(false);
  const [user, setUser] = useState<Customer>(guest);
  const [socket, setSocket] = useState<Socket | null>(null);
  const { updateUser } = useContext(UserContext);
  const router = useRouter();
  const epoch = useRef(0);
  const setLoggedIn = useCallback(
    (active: boolean) => {
      epoch.current++;
      if (!active) {
        clearLocalStorage();
        setUser(guest);
        updateUser(guest);
      } else localStorage.setItem('loggedIn', 'true');
      setActive(active);
    },
    [updateUser],
  );
  useEffect(() => {
    if (!localStorage.getItem('browserId'))
      localStorage.setItem('browserId', crypto.randomUUID());
    setActive(
      localStorage.getItem('loggedIn') === 'true' &&
        !!localStorage.getItem('id') &&
        !!localStorage.getItem('key'),
    );
    setReady(true);
  }, []);
  const fetchUser = useCallback(async () => {
    if (!localStorage.getItem('id')) return;
    const current = epoch.current;
    const response = await fetch(API_URL + '/user/me', {
      headers: getHeader(),
      cache: 'no-store',
    });
    const result: Customer & {
      isValidSession?: boolean;
      isBlocked?: boolean;
      err?: string;
    } = await response.json();
    if (current !== epoch.current) return;
    if (result.isValidSession === false || result.isBlocked) {
      setLoggedIn(false);
      router.replace('/login');
      return;
    }
    if (!response.ok || result.err || !result._id) return;
    const customer = {
      ...guest,
      ...result,
      wallet: Number(result.wallet),
      wallet2: Number(result.wallet2 || 0),
    };
    localStorage.setItem('otpConfirmed', String(customer.otpConfirmed));
    localStorage.setItem('userPhone', customer.phone);
    setUser(customer);
    updateUser(customer);
  }, [router, setLoggedIn, updateUser]);
  useEffect(() => {
    if (!loggedIn) return;
    void fetchUser().catch(console.error);
    const connection = io(WS_ENDPOINT, {
      transports: ['websocket', 'polling'],
      parser: IS_PROD ? msgpack : undefined,
      query: {
        id: localStorage.getItem('id') || '',
        key: localStorage.getItem('key') || '',
        now: Date.now(),
      },
    });
    setSocket(connection);
    connection.on('logout', () => {
      setLoggedIn(false);
      router.replace('/login');
    });
    return () => {
      connection.disconnect();
      setSocket(null);
    };
  }, [loggedIn, fetchUser, router, setLoggedIn]);
  useEffect(() => {
    if (!user._id || !window.Tawk_API) return;
    const setAttributes = () =>
      window.Tawk_API?.setAttributes?.(
        { name: user.username, phone: user.phone },
        console.error,
      );
    if (window.Tawk_API.setAttributes) setAttributes();
    else window.Tawk_API.onLoad = setAttributes;
  }, [user]);
  return (
    <SessionContext.Provider
      value={{ ready, loggedIn, user, socket, setLoggedIn, fetchUser }}
    >
      {children}
    </SessionContext.Provider>
  );
}
export function useSession() {
  const session = useContext(SessionContext);
  const { siteStatus } = useContext(SiteStatusContext);
  if (!session) throw new Error('SessionProvider is required');
  return { ...session, siteStatus, socketInitiated: !!session.socket };
}
