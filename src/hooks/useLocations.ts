import { useState, useEffect, useCallback, useRef } from 'react';
import { useDatabase } from '@/src/database/provider';
import { getLocationPoints } from '@/src/database/queries';
import { getDayStart, getDayEnd, getDateString } from '@/src/utils/time';
import { useAutoRefresh } from './useAutoRefresh';
import type { LocationPoint } from '@/src/types';

export function useLocations(dateString?: string) {
  const { db, isReady } = useDatabase();
  const [locations, setLocations] = useState<LocationPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const initialLoadDone = useRef(false);

  const date = dateString ?? getDateString();

  const refresh = useCallback(async () => {
    if (!db || !isReady) return;
    if (!initialLoadDone.current) setLoading(true);
    try {
      const start = getDayStart(date);
      const end = getDayEnd(date);
      const points = await getLocationPoints(db, start, end);
      setLocations(points);
    } catch (e) {
      console.error('Error fetching locations:', e);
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

  useAutoRefresh(refresh, 15000);

  return { locations, loading, refresh };
}
