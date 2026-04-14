import { useEffect } from 'react';

import { useAuth } from '../../../auth/AuthProvider';
import { useNotificationsStore } from '../store/useNotificationsStore';

const POLL_INTERVAL_MS = 15_000;

export function useInteractionNotificationsPoller() {
  const { token } = useAuth();
  const syncFromServer = useNotificationsStore((state) => state.syncFromServer);

  useEffect(() => {
    if (!token) return;

    syncFromServer();
    const intervalId = setInterval(() => {
      syncFromServer();
    }, POLL_INTERVAL_MS);

    return () => clearInterval(intervalId);
  }, [token, syncFromServer]);
}
