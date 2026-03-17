'use client';

import { useState, useCallback, useEffect } from 'react';
import { Contraction } from '@/types/contraction';
import { loadData, saveData } from '@/lib/storage';
import { createSessionCode } from '@/lib/session-code';

interface UseContractionsReturn {
  contractions: Contraction[];
  isLoaded: boolean;
  sessionCode: string;
  addContraction: (startTime: number, durationMs: number) => void;
  removeContraction: (id: string) => void;
  resetAll: () => void;
}

export function useContractions(): UseContractionsReturn {
  const [contractions, setContractions] = useState<Contraction[]>([]);
  const [sessionCode, setSessionCode] = useState<string>('');
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const data = loadData();
    if (data) {
      setContractions(data.contractions ?? []);
      setSessionCode(data.sessionCode);
    } else {
      const code = createSessionCode();
      saveData({ sessionCode: code, contractions: [], activeContraction: null, lastSyncedAt: null });
      setSessionCode(code);
    }
    setIsLoaded(true);
  }, []);

  const persist = useCallback((updated: Contraction[]) => {
    const data = loadData();
    if (data) {
      saveData({ ...data, contractions: updated });
    }
  }, []);

  const addContraction = useCallback(
    (startTime: number, durationMs: number) => {
      const newContraction: Contraction = {
        id: crypto.randomUUID(),
        startTime,
        durationMs,
      };
      setContractions((prev) => {
        const updated = [newContraction, ...prev];
        persist(updated);
        return updated;
      });
    },
    [persist],
  );

  const removeContraction = useCallback(
    (id: string) => {
      setContractions((prev) => {
        const updated = prev.filter((c) => c.id !== id);
        persist(updated);
        return updated;
      });
    },
    [persist],
  );

  const resetAll = useCallback(() => {
    setContractions([]);
    const data = loadData();
    if (data) {
      saveData({ ...data, contractions: [], activeContraction: null });
    }
  }, []);

  return { contractions, isLoaded, sessionCode, addContraction, removeContraction, resetAll };
}
