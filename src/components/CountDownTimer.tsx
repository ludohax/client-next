import { useEffect, useState, useRef } from 'react';

export const CountdownTimer = ({
  onComplete,
  duration = 30,
}: {
  onComplete: () => void;
  duration?: number;
}) => {
  const [secondsRemaining, setSecondsRemaining] = useState(duration);
  const intervalRef = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const onCompleteRef = useRef(onComplete);
  // const isInitialMount = useRef(true);

  // useEffect(() => {
  // 	// Only set initial time on first mount
  // 	if (isInitialMount.current) {
  // 		isInitialMount.current = false;
  // 		setSecondsRemaining(30);
  // 	}

  // 	// Clear any existing interval
  // 	if (intervalRef.current) {
  // 		clearInterval(intervalRef.current);
  // 	}

  // 	// Start new interval
  // 	intervalRef.current = setInterval(() => {
  // 		setSecondsRemaining(prev => {
  // 			if (prev <= 1) {
  // 				clearInterval(intervalRef.current);
  // 				onComplete();
  // 				return 0;
  // 			}
  // 			return prev - 1;
  // 		});
  // 	}, 1000);

  // 	// Cleanup
  // 	return () => {
  // 		if (intervalRef.current) {
  // 			clearInterval(intervalRef.current);
  // 		}
  // 	};
  // }, []); // Empty dependency array - only run on mount

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    // Start interval
    intervalRef.current = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current);
          // setTimeout से state अपडेट को रेंडरिंग साइकल से बाहर पुश करें
          setTimeout(() => {
            if (onCompleteRef.current) {
              onCompleteRef.current();
            }
          }, 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Cleanup
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []); // Empty dependency array - only run on mount

  return (
    <span
      style={{
        fontSize: '14px',
        fontFamily: 'Poppins',
        fontWeight: 'bold',
        color: '#EC4A4A',
      }}
    >
      {`Resend OTP in 00:${
        secondsRemaining < 10 ? '0' + secondsRemaining : secondsRemaining
      }`}
    </span>
  );
};
