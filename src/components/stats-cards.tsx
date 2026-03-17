'use client';

import { formatDuration, formatInterval } from '@/lib/format';

interface StatsCardsProps {
  avgDuration: number;
  avgInterval: number | null;
  count: number;
}

export function StatsCards({ avgDuration, avgInterval, count }: StatsCardsProps) {
  if (count === 0) return null;

  return (
    <div
      className="grid grid-cols-2 gap-3 w-full"
      style={{ animation: 'fade-in 0.5s ease-out' }}
    >
      <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-4 text-center">
        <div className="font-serif text-2xl text-warm-accent">{formatDuration(avgDuration)}</div>
        <div className="font-sans text-xs text-warm-muted mt-1">Duración Prom.</div>
      </div>
      <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-4 text-center">
        <div className="font-serif text-2xl text-warm-accent">
          {avgInterval !== null ? formatInterval(avgInterval) : '—'}
        </div>
        <div className="font-sans text-xs text-warm-muted mt-1">Frecuencia Prom.</div>
      </div>
    </div>
  );
}
