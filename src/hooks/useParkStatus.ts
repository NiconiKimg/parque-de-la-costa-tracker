import { useCallback, useEffect, useState } from 'react';
import {
  createFallbackParkStatus,
  fetchParkStatus,
} from '../services/parkStatusService';
import type { ParkStatusResponse } from '../types';

const REFRESH_INTERVAL_MS = 30 * 60 * 1000;

export interface ParkStatusController {
  readonly status: ParkStatusResponse;
  readonly isRefreshing: boolean;
  refresh(): Promise<void>;
}

export function useParkStatus(): ParkStatusController {
  const [status, setStatus] = useState<ParkStatusResponse>(() =>
    createFallbackParkStatus(),
  );
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const load = useCallback(async (force: boolean): Promise<void> => {
    setIsRefreshing(true);
    try {
      const result = await fetchParkStatus(force);
      setStatus(result);
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load(false);
    const intervalId = window.setInterval(() => {
      void load(true);
    }, REFRESH_INTERVAL_MS);
    return () => {
      window.clearInterval(intervalId);
    };
  }, [load]);

  const refresh = useCallback(async (): Promise<void> => {
    await load(true);
  }, [load]);

  return { status, isRefreshing, refresh };
}
