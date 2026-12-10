import { useState, useEffect, useCallback, useRef } from 'react';
import { useDatabase } from '@/src/database/provider';
import { getVisits, getTopVisitedPlaces } from '@/src/database/queries';
import { getDayStart, getDayEnd, getDateString } from '@/src/utils/time';
import { useAutoRefresh } from './useAutoRefresh';
import type { Visit } from '@/src/types';

export function useVisits(dateString?: string) {
  const { db, isReady } = useDatabase();
  const [visits, setVisits] = useState<Visit[]>([]);
  const [loading, setLoading] = useState(true);
  const initialLoadDone = useRef(false);

  const date = dateString ?? getDateString();

  const refresh = useCallback(async () => {
    if (!db || !isReady) return;
    if (!initialLoadDone.current) setLoading(true);
    try {
      const start = getDayStart(date);
      const end = getDayEnd(date);
      const data = await getVisits(db, start, end);
      setVisits(data);
    } catch (e) {
      console.error('Error fetching visits:', e);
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

  return { visits, loading, refresh };
}

export function useTopPlaces(dateString?: string, limit: number = 5) {
  const { db, isReady } = useDatabase();
  const [places, setPlaces] = useState<{ address: string; total_minutes: number; visit_count: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const initialLoadDone = useRef(false);

  const date = dateString ?? getDateString();

  const refresh = useCallback(async () => {
    if (!db || !isReady) return;
    if (!initialLoadDone.current) setLoading(true);
    try {
      const start = getDayStart(date);
      const end = getDayEnd(date);
      const data = await getTopVisitedPlaces(db, start, end, limit);
      setPlaces(data);
    } catch (e) {
      console.error('Error fetching top places:', e);
    }
    if (!initialLoadDone.current) {
      initialLoadDone.current = true;
      setLoading(false);
    }
  }, [db, isReady, date, limit]);

  useEffect(() => {
    initialLoadDone.current = false;
    setLoading(true);
    refresh();
  }, [refresh]);

  useAutoRefresh(refresh, 60000);

  return { places, loading, refresh };
}
