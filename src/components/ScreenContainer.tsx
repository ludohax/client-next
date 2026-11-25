import { useEffect } from 'react';
import { useLocation } from '@/lib/navigation';

function ScreenContainer({ children, ...props }: React.ComponentProps<'div'>) {
  const location = useLocation();

  useEffect(() => {
    if (
      location.pathname !== '/web-ludo' &&
      document.fullscreenElement !== null
    ) {
      document.exitFullscreen();
    }
  }, [location]);
  return (
    <div
      {...props}
      className={
        `${props.className ? props.className : ''} ` +
        `${
          location.pathname.includes('/web-ludo') ||
          location.pathname.includes('/snl-game') ||
          location.pathname.includes('/ludo-tournament-game') ||
          location.pathname.includes('/ludo-classic-game') ||
          location.pathname.includes('/1-token-game')
            ? ' col-12 mx-auto g-0 iframe-sec '
            : 'col-12 mx-auto g-0 iframe-sec'
        }
				${
          location.pathname.includes('/login') ||
          location.pathname.includes('/register')
            ? 'p-3'
            : ''
        }`
      }
    >
      {children}
    </div>
  );
}

export default ScreenContainer;
