'use client';

import { formatDuration } from '@/lib/format';

interface TimerDisplayProps {
  elapsed: number;
  isActive: boolean;
}

export function TimerDisplay({ elapsed, isActive }: TimerDisplayProps) {
  if (!isActive) {
    return <div className="h-12" />;
  }

  return (
    <div
      className="h-12 flex items-center justify-center font-serif text-[40px] text-warm-accent"
      style={{ animation: 'breathe 3s ease-in-out infinite' }}
    >
      {formatDuration(elapsed)}
    </div>
  );
}
