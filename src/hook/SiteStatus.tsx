'use client';
import {
  createContext,
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { API_URL } from '@/lib/services';

const defaults = {
  playPage: false,
  buyChips: false,
  sellChips: false,
  registerPage: false,
  convertChips: false,
  luckyDraw: false,
  kyc: false,
  isAlertActive: false,
  support: false,
  alert: '',
  phonepe: false,
  cashfree: false,
  isUPIEnabled: false,
  isBankEnabled: false,
};
export const SiteStatusContext = createContext({
  siteStatus: defaults,
  fetchSiteStatus: async () => {},
});
export function SiteStatusProvider({ children }: { children: ReactNode }) {
  const [siteStatus, setStatus] = useState(defaults);
  const fetchSiteStatus = useCallback(async () => {
    const response = await fetch(API_URL + '/site/status', {
      cache: 'no-store',
    });
    if (response.ok) setStatus({ ...defaults, ...(await response.json()) });
  }, []);
  useEffect(() => {
    void fetchSiteStatus().catch(console.error);
  }, [fetchSiteStatus]);
  return (
    <SiteStatusContext.Provider value={{ siteStatus, fetchSiteStatus }}>
      {children}
    </SiteStatusContext.Provider>
  );
}
