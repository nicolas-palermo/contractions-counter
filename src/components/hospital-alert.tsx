'use client';

import { useState, useEffect } from 'react';
import { AlertLevel } from '@/types/contraction';
import { formatInterval } from '@/lib/format';

interface HospitalAlertProps {
  alertLevel: AlertLevel;
  sustainedSince: number | null;
  avgInterval: number | null;
}

export function HospitalAlert({ alertLevel, sustainedSince, avgInterval }: HospitalAlertProps) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (alertLevel !== 'urgent' || !sustainedSince) return;
    const id = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(id);
  }, [alertLevel, sustainedSince]);

  if (alertLevel === 'none') return null;

  if (alertLevel === 'urgent') {
    const elapsedMs = sustainedSince ? now - sustainedSince : 0;
    const elapsedHours = Math.floor(elapsedMs / (60 * 60 * 1000));
    const elapsedMinutes = Math.floor((elapsedMs % (60 * 60 * 1000)) / (60 * 1000));

    return (
      <div
        className="w-full rounded-2xl p-4 text-white text-center"
        style={{
          background: 'linear-gradient(135deg, #E8796E, #C0392B)',
          animation: 'fade-in 0.5s ease-out',
        }}
      >
        <div className="text-2xl mb-1">🏥 ¡Hora de ir!</div>
        <div className="font-sans text-sm opacity-90">
          Contracciones frecuentes por {elapsedHours > 0 ? `${elapsedHours}h ` : ''}
          {elapsedMinutes}min
          {avgInterval !== null && ` · Cada ${formatInterval(avgInterval)}`}
        </div>
      </div>
    );
  }

  // Informational level
  return (
    <div
      className="w-full rounded-2xl bg-warm-100 p-4 text-center"
      style={{ animation: 'fade-in 0.5s ease-out' }}
    >
      <div className="font-sans text-sm font-medium text-warm-text">
        Contracciones frecuentes
      </div>
      {avgInterval !== null && (
        <div className="font-sans text-xs text-warm-muted mt-1">
          Cada {formatInterval(avgInterval)} en promedio
        </div>
      )}
    </div>
  );
}
