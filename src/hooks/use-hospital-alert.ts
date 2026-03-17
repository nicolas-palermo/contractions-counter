'use client';

import { useMemo, useState, useEffect } from 'react';
import { Contraction, AlertLevel } from '@/types/contraction';

const FIVE_MINUTES_MS = 5 * 60 * 1000;
const TWO_HOURS_MS = 2 * 60 * 60 * 1000;

interface UseHospitalAlertReturn {
  alertLevel: AlertLevel;
  sustainedSince: number | null;
  avgInterval: number | null;
}

export function useHospitalAlert(contractions: Contraction[]): UseHospitalAlertReturn {
  const [now, setNow] = useState(() => Date.now());

  // Recheck every minute to detect when sustained duration crosses the 2h threshold
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(id);
  }, []);

  return useMemo(() => {
    if (contractions.length < 2) {
      return { alertLevel: 'none' as AlertLevel, sustainedSince: null, avgInterval: null };
    }

    // Contractions are sorted newest-first
    const intervals: number[] = [];
    for (let i = 0; i < contractions.length - 1; i++) {
      intervals.push(contractions[i].startTime - contractions[i + 1].startTime);
    }

    // Check most recent interval
    if (intervals[0] > FIVE_MINUTES_MS) {
      return { alertLevel: 'none' as AlertLevel, sustainedSince: null, avgInterval: null };
    }

    // Calculate average of recent <=5min intervals
    const recentIntervals = intervals.filter((i) => i <= FIVE_MINUTES_MS);
    const avgInterval =
      recentIntervals.length > 0
        ? recentIntervals.reduce((sum, i) => sum + i, 0) / recentIntervals.length
        : null;

    // Walk backward from newest to find how long <=5min intervals have been sustained
    let sustainedSince = contractions[0].startTime;
    for (let i = 0; i < intervals.length; i++) {
      if (intervals[i] > FIVE_MINUTES_MS) break;
      sustainedSince = contractions[i + 1].startTime;
    }

    const sustainedDuration = now - sustainedSince;

    if (sustainedDuration >= TWO_HOURS_MS) {
      return { alertLevel: 'urgent' as AlertLevel, sustainedSince, avgInterval };
    }

    return { alertLevel: 'informational' as AlertLevel, sustainedSince: null, avgInterval };
  }, [contractions, now]);
}
