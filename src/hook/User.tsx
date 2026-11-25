'use client';
import { createContext, useCallback, useState, type ReactNode } from 'react';
import { guest, type Customer } from '@/session/customer';

const displayUser = (user: Customer) => ({
  ...user,
  depositWallet: Number(user.wallet),
  wallet: Number((Number(user.wallet) + Number(user.wallet2 || 0)).toFixed(2)),
  winningBalance: Number(user.wallet2 || 0).toFixed(2),
});
export const UserContext = createContext({
  userInCtx: displayUser(guest),
  updateUser: (_user: Customer) => {},
  updateEmail: (_email: string) => {},
});
export function UserProvider({ children }: { children: ReactNode }) {
  const [userInCtx, setUser] = useState(displayUser(guest));
  const updateUser = useCallback(
    (user: Customer) => setUser(displayUser(user)),
    [],
  );
  const updateEmail = useCallback(
    (email: string) => setUser((user) => ({ ...user, email })),
    [],
  );
  return (
    <UserContext.Provider value={{ userInCtx, updateUser, updateEmail }}>
      {children}
    </UserContext.Provider>
  );
}
