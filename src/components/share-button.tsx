'use client';

import { useState } from 'react';
import { Contraction } from '@/types/contraction';
import { formatTime, formatDuration, formatInterval } from '@/lib/format';

interface ShareButtonProps {
  contractions: Contraction[];
  avgDuration: number;
  avgInterval: number | null;
}

export function ShareButton({ contractions, avgDuration, avgInterval }: ShareButtonProps) {
  const [status, setStatus] = useState<string | null>(null);

  if (contractions.length === 0) return null;

  const generateText = (): string => {
    const date = new Date().toLocaleDateString('es-AR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    let text = `Registro de contracciones — ${date}\n`;
    text += `Total: ${contractions.length} contracciones\n`;
    text += `Duración promedio: ${formatDuration(avgDuration)}\n`;
    if (avgInterval !== null) {
      text += `Frecuencia promedio: ${formatInterval(avgInterval)}\n`;
    }
    text += `\nDetalle:\n`;

    contractions.forEach((c, i) => {
      const interval =
        i < contractions.length - 1 ? c.startTime - contractions[i + 1].startTime : null;
      text += `• ${formatTime(c.startTime)} — ${formatDuration(c.durationMs)}`;
      if (interval !== null) text += ` (intervalo: ${formatInterval(interval)})`;
      text += '\n';
    });

    return text;
  };

  const handleShare = async () => {
    const text = generateText();

    try {
      if (navigator.share) {
        await navigator.share({ title: 'Contracciones', text });
        setStatus('Compartido');
      } else {
        await navigator.clipboard.writeText(text);
        setStatus('Copiado al portapapeles');
      }
    } catch {
      try {
        await navigator.clipboard.writeText(text);
        setStatus('Copiado al portapapeles');
      } catch {
        setStatus('No se pudo compartir');
      }
    }

    setTimeout(() => setStatus(null), 2500);
  };

  return (
    <div className="w-full flex flex-col items-center gap-2">
      <button
        onClick={handleShare}
        className="bg-white/70 backdrop-blur-sm rounded-2xl px-6 py-3 font-sans text-sm text-warm-text hover:bg-white/90 transition-colors flex items-center gap-2"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
          <polyline points="16 6 12 2 8 6" />
          <line x1="12" y1="2" x2="12" y2="15" />
        </svg>
        Compartir registro
      </button>
      {status && (
        <div
          className="font-sans text-xs text-warm-muted"
          style={{ animation: 'fade-in 0.3s ease-out' }}
        >
          {status}
        </div>
      )}
    </div>
  );
}
