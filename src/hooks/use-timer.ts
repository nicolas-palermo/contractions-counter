'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { loadData, saveData } from '@/lib/storage';

interface UseTimerReturn {
  isActive: boolean;
  startTime: number | null;
  elapsed: number;
  start: () => void;
  stop: () => { startTime: number; durationMs: number };
}

function getRecoveredTimer() {
  if (typeof window === 'undefined') return null;
  const data = loadData();
  if (data?.activeContraction) {
    return data.activeContraction.startTime;
  }
  return null;
}

export function useTimer(): UseTimerReturn {
  const recoveredStart = getRecoveredTimer();

  const [isActive, setIsActive] = useState(recoveredStart !== null);
  const [startTime, setStartTime] = useState<number | null>(recoveredStart);
  const [elapsed, setElapsed] = useState(() =>
    recoveredStart ? Date.now() - recoveredStart : 0,
  );
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Tick the timer every 100ms when active
  useEffect(() => {
    if (isActive && startTime !== null) {
      intervalRef.current = setInterval(() => {
        setElapsed(Date.now() - startTime);
      }, 100);
      return () => {
        if (intervalRef.current) clearInterval(intervalRef.current);
      };
    }
  }, [isActive, startTime]);

  const start = useCallback(() => {
    const now = Date.now();
    setStartTime(now);
    setIsActive(true);
    setElapsed(0);

    // Persist active contraction to localStorage for recovery
    const data = loadData();
    if (data) {
      saveData({ ...data, activeContraction: { startTime: now } });
    }
  }, []);

  const stop = useCallback((): { startTime: number; durationMs: number } => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    const st = startTime!;
    const durationMs = Date.now() - st;
    setIsActive(false);
    setStartTime(null);
    setElapsed(0);

    // Clear active contraction from localStorage
    const data = loadData();
    if (data) {
      saveData({ ...data, activeContraction: null });
    }

    return { startTime: st, durationMs };
  }, [startTime]);

  return { isActive, startTime, elapsed, start, stop };
}
