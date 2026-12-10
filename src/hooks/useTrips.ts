import { useState, useEffect, useCallback, useRef } from 'react';
import { useDatabase } from '@/src/database/provider';
import { getTrips } from '@/src/database/queries';
import { getDayStart, getDayEnd, getDateString } from '@/src/utils/time';
import { useAutoRefresh } from './useAutoRefresh';
import type { Trip } from '@/src/types';

export function useTrips(dateString?: string) {
  const { db, isReady } = useDatabase();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const initialLoadDone = useRef(false);

  const date = dateString ?? getDateString();

  const refresh = useCallback(async () => {
    if (!db || !isReady) return;
    if (!initialLoadDone.current) setLoading(true);
    try {
      const start = getDayStart(date);
      const end = getDayEnd(date);
      const data = await getTrips(db, start, end);
      setTrips(data);
    } catch (e) {
      console.error('Error fetching trips:', e);
    }
    if (!initialLoadDone.current) {
      initialLoadDone.current = true;
      setLoading(false);
    }
  }, [db, isReady, date]);

  useEffect(() => {
    initialLoadDone.current = false;
    setLoading(true);
    refresh();
  }, [refresh]);

  useAutoRefresh(refresh, 30000);

  return { trips, loading, refresh };
}
