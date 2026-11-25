'use client';
import { createContext, useCallback, useState, type ReactNode } from 'react';
import { guest, type Customer } from '@/session/customer';

const displayUser = (user: Customer) => ({
  ...user, depositWallet:Number(user.wallet), wallet:(Number(user.wallet) + Number(user.wallet2 || 0)).toFixed(2), winningBalance:Number(user.wallet2 || 0).toFixed(2),
});
export const UserContext = createContext({userInCtx:displayUser(guest), updateUser: (_user: Customer) => {}});
export function UserProvider({children}: {children: ReactNode}) {
  const [userInCtx,setUser] = useState(displayUser(guest));
  const updateUser = useCallback((user: Customer) => setUser(displayUser(user)),[]);
  return <UserContext.Provider value={{userInCtx,updateUser}}>{children}</UserContext.Provider>;
}
