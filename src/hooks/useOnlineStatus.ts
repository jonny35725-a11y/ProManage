import { useState, useEffect } from 'react';
import { syncManager } from '../lib/syncManager';

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(syncManager.isOnline());

  useEffect(() => {
    const unsubscribe = syncManager.onOnlineStatusChange((online) => {
      setIsOnline(online);
    });

    return unsubscribe;
  }, []);

  return isOnline;
}
