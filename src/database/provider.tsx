import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import type { SQLiteDatabase } from 'expo-sqlite';
import { getDatabase, getCachedDatabase } from './instance';

interface DatabaseContextValue {
  db: SQLiteDatabase | null;
  isReady: boolean;
}

const DatabaseContext = createContext<DatabaseContextValue>({
  db: null,
  isReady: false,
});

export function useDatabase() {
  return useContext(DatabaseContext);
}

export function DatabaseProvider({ children }: { children: React.ReactNode }) {
  const [db, setDb] = useState<SQLiteDatabase | null>(() => getCachedDatabase());
  const [isReady, setIsReady] = useState(() => getCachedDatabase() !== null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;

    const cached = getCachedDatabase();
    if (cached) {
      setDb(cached);
      setIsReady(true);
      return;
    }

    let retryTimeout: ReturnType<typeof setTimeout>;

    async function init(attempt = 1) {
      try {
        const database = await getDatabase();
        if (mountedRef.current) {
          setDb(database);
          setIsReady(true);
        }
      } catch (error) {
        console.error(`Database init attempt ${attempt
} failed:`, error);
        if (mountedRef.current && attempt < 5) {
          retryTimeout = setTimeout(() => init(attempt + 1), 1000 * attempt);
        } else if (mountedRef.current) {
          console.error('All database init attempts failed');
          setIsReady(true);
        }
      }
    }

    init();

    return () => {
      mountedRef.current = false;
      clearTimeout(retryTimeout);
    };
  }, []);

  return (
    <DatabaseContext.Provider value={{ db, isReady }}>
      {children}
    </DatabaseContext.Provider>
  );
}
