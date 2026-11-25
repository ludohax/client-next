declare interface Window {
  webkitAudioContext: typeof AudioContext;
  Android?: { shareText: (title: string, body: string, url: string) => void };
  Tawk_API?: {
    toggle?: () => void;
    minimize?: () => void;
    onLoad?: () => void;
    setAttributes?: (
      attributes: { name: string; phone: string },
      callback: (error: unknown) => void,
    ) => void;
  };
  Razorpay?: new (options: Record<string, unknown>) => {
    open: () => void;
    on: (event: string, handler: (value: unknown) => void) => void;
  };
}
declare module 'socket.io-msgpack-parser' {
  export const Encoder: typeof import('socket.io-parser').Encoder;
  export const Decoder: typeof import('socket.io-parser').Decoder;
}
