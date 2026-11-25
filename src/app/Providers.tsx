'use client';
import {useEffect,useState,type ReactNode} from 'react';
import {ToastContainer} from 'react-toastify';
import {NavigationEvents} from '@/lib/navigation';
import {UserProvider} from '@/hook/User';
import {SiteStatusProvider} from '@/hook/SiteStatus';
import {SessionProvider} from '@/session/Session';
import RightContainer from '@/components/rightContainer';

export default function Providers({children}:{children:ReactNode}) {
  const [offline,setOffline] = useState(false);
  useEffect(()=>{
    const sync=()=>setOffline(!navigator.onLine);
    sync();window.addEventListener('offline',sync);window.addEventListener('online',sync);
    return ()=>{window.removeEventListener('offline',sync);window.removeEventListener('online',sync);};
  },[]);
  return <UserProvider><SiteStatusProvider><SessionProvider>
    <NavigationEvents/><ToastContainer position="bottom-right" theme="light"/>
    <div style={{height:'100dvh'}}><div className="left-side-bar">{offline ? <p role="status">You are offline</p> : children}</div><RightContainer/></div>
  </SessionProvider></SiteStatusProvider></UserProvider>;
}
