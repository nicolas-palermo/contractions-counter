'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Contraction } from '@/types/contraction';
import { loadData, saveData } from '@/lib/storage';

type SyncStatus = 'idle' | 'syncing' | 'synced' | 'error';

interface UseSupabaseSyncReturn {
  syncStatus: SyncStatus;
  isOnline: boolean;
  pullSession: (code: string) => Promise<Contraction[] | null>;
}

export function useSupabaseSync(
  contractions: Contraction[],
  sessionCode: string,
): UseSupabaseSyncReturn {
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const [isOnline, setIsOnline] = useState(() =>
    typeof window !== 'undefined' ? navigator.onLine : true,
  );
  const [sessionCreated, setSessionCreated] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const contractionsRef = useRef(contractions);

  useEffect(() => {
    contractionsRef.current = contractions;
  }, [contractions]);

  // Track online/offline via event listeners
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  const ensureSession = useCallback(async () => {
    if (sessionCreated || !sessionCode) return;
    try {
      const res = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: sessionCode }),
      });
      if (res.ok || res.status === 409) {
        setSessionCreated(true);
      }
    } catch {
      // Offline — will retry on next sync
    }
  }, [sessionCode, sessionCreated]);

  const syncToServer = useCallback(async () => {
    if (!isOnline || !sessionCode || contractionsRef.current.length === 0) return;

    setSyncStatus('syncing');
    try {
      await ensureSession();

      const payload = contractionsRef.current.map((c) => ({
        id: c.id,
        start_time: c.startTime,
        duration_ms: c.durationMs,
      }));

      const res = await fetch(`/api/sessions/${sessionCode}/sync`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contractions: payload }),
      });

      if (res.ok) {
        setSyncStatus('synced');
        const data = loadData();
        if (data) {
          saveData({ ...data, lastSyncedAt: Date.now() });
        }
      } else {
        setSyncStatus('error');
      }
    } catch {
      setSyncStatus('error');
    }
  }, [isOnline, sessionCode, ensureSession]);

  // Debounced sync on contraction changes
  useEffect(() => {
    if (!isOnline || !sessionCode || contractions.length === 0) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      syncToServer();
    }, 2000);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [contractions, isOnline, sessionCode, syncToServer]);

  // Sync when coming back online
  useEffect(() => {
    if (isOnline && sessionCode && contractionsRef.current.length > 0) {
      // Schedule sync asynchronously to avoid synchronous setState in effect
      const id = setTimeout(() => syncToServer(), 0);
      return () => clearTimeout(id);
    }
  }, [isOnline, sessionCode, syncToServer]);

  const pullSession = useCallback(async (code: string): Promise<Contraction[] | null> => {
    try {
      const res = await fetch(`/api/sessions/${code}`);
      if (!res.ok) return null;
      const data = await res.json();
      return (data.contractions ?? []).map(
        (c: { id: string; start_time: number; duration_ms: number }) => ({
          id: c.id,
          startTime: c.start_time,
          durationMs: c.duration_ms,
        }),
      );
    } catch {
      return null;
    }
  }, []);

  return { syncStatus, isOnline, pullSession };
}
