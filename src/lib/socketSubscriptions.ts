import type { Socket } from 'socket.io-client';

// Several pages share the logged-in connection and its session-expiry listener.
export function socketSubscriptions(socket: Socket | null) {
  const cleanup: (() => void)[] = [];
  return {
    on(event: string, listener: Parameters<Socket['on']>[1]) {
      if (!socket) return;
      socket.on(event, listener);
      cleanup.push(() => socket.off(event, listener));
    },
    dispose() {
      for (const unsubscribe of cleanup.splice(0)) unsubscribe();
    },
  };
}
