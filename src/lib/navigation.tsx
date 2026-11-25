'use client';

import type { MissingRequest } from './models';
import NextLink from 'next/link';
import {
  usePathname,
  useRouter,
  useSearchParams as useNextSearchParams,
} from 'next/navigation';
import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ComponentProps,
} from 'react';

import { useParams as useRouteParams } from 'next/navigation';
export const useParams = () => useRouteParams<Record<string, string>>();

export interface DepositOrder {
  payment_url?: string;
  gatewayFeatures?: { uploadOnGateway: boolean; utrOnGateway: boolean };
  orderId: string;
  order_id?: string;
  created_at?: string;
  paymentLink?: string;
  missing_deposit_id?: string;
  missing_deposit_status?: string;
  supports_gateway_upload?: boolean;
  takes_utr_on_gateway?: boolean;
  amount?: number;
  createdAt?: string;
  status?: string;
  missingDepositId?: string;
  missingDepositStatus?: string;
  isInboxoPay?: boolean;
  inboxoPayManualVerificationStatus?: string;
  inboxoPayRemarks?: string;
  payment_link?: string;
}

export interface NavigationState {
  gameMode?: string;
  gameUrl?: string | { current: string };
  orderId?: string;
  amount?: number;
  whichPG?: string;
  upiPaymentLinks?: Record<string, string>;
  pendingDeposit?: DepositOrder;
  order?: DepositOrder;
  request?: MissingRequest;
  view?: string;
  paidAt?: string;
}
type Destination =
  | string
  | { pathname: string; search?: string; hash?: string };
type Options = { replace?: boolean; state?: NavigationState };
const hrefFor = (to: Destination) =>
  typeof to === 'string'
    ? to
    : to.pathname + (to.search || '') + (to.hash || '');
const subscribe = (callback: () => void) => {
  window.addEventListener('popstate', callback);
  window.addEventListener('customer-navigation', callback);
  return () => {
    window.removeEventListener('popstate', callback);
    window.removeEventListener('customer-navigation', callback);
  };
};
const notify = () => window.dispatchEvent(new Event('customer-navigation'));
let pending: { path: string; state: NavigationState | null } | null = null;

function NavigationCommit() {
  const pathname = usePathname();
  const search = useNextSearchParams()?.toString();
  useEffect(() => {
    if (pending?.path === window.location.pathname + window.location.search) {
      history.replaceState(
        { ...history.state, customerState: pending.state },
        '',
      );
      pending = null;
    }
    notify();
  }, [pathname, search]);
  useEffect(() => {
    const cancel = () => {
      pending = null;
    };
    window.addEventListener('popstate', cancel);
    return () => window.removeEventListener('popstate', cancel);
  }, []);
  return null;
}
export function NavigationEvents() {
  return (
    <Suspense fallback={null}>
      <NavigationCommit />
    </Suspense>
  );
}

export function useNavigate() {
  const router = useRouter();
  return useCallback(
    (to: Destination | number, options: Options = {}) => {
      if (typeof to === 'number') {
        history.go(to);
        return;
      }
      const href = hrefFor(to);
      const url = new URL(href, window.location.href);
      if (url.origin !== window.location.origin) {
        window.location.assign(url);
        return;
      }
      pending = {
        path: url.pathname + url.search,
        state: options.state ?? null,
      };
      if (pending.path === location.pathname + location.search) {
        history.replaceState(
          { ...history.state, customerState: pending.state },
          '',
        );
        pending = null;
        notify();
      }
      if (options.replace) router.replace(href);
      else router.push(href);
    },
    [router],
  );
}

const getSearch = () => window.location.search;
const getHash = () => window.location.hash;
const empty = () => '';
const getState = (): NavigationState | null => {
  if (pending?.path === location.pathname + location.search)
    return pending.state;
  return history.state?.customerState ?? null;
};
const noState = () => null;
export function useLocation() {
  const pathname = usePathname() || '/';
  const search = useSyncExternalStore(subscribe, getSearch, empty);
  const hash = useSyncExternalStore(subscribe, getHash, empty);
  const state = useSyncExternalStore(subscribe, getState, noState);
  return useMemo(
    () => ({ pathname, search, hash, state }),
    [pathname, search, hash, state],
  );
}
export function useSearchParams() {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const params = useMemo(() => new URLSearchParams(search), [search]);
  const setParams = useCallback(
    (query: string | URLSearchParams) => {
      const next = new URLSearchParams(query).toString();
      if (next !== new URLSearchParams(window.location.search).toString())
        navigate(pathname + (next ? '?' + next : ''));
    },
    [navigate, pathname],
  );
  return [params, setParams] as const;
}
export function Link({
  to,
  ...props
}: Omit<ComponentProps<typeof NextLink>, 'href'> & { to: Destination }) {
  return <NextLink {...props} href={hrefFor(to)} />;
}
export function Navigate({
  to,
  replace = true,
}: {
  to: string;
  replace?: boolean;
}) {
  const navigate = useNavigate();
  useEffect(() => {
    navigate(to, { replace });
  }, [navigate, to, replace]);
  return null;
}
