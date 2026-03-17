'use client';

import { Contraction } from '@/types/contraction';
import { formatTime, formatDuration, formatInterval } from '@/lib/format';

interface ContractionListProps {
  contractions: Contraction[];
  onRemove?: (id: string) => void;
}

export function ContractionList({ contractions, onRemove }: ContractionListProps) {
  if (contractions.length === 0) return null;

  return (
    <div className="w-full">
      <h2 className="font-serif text-xl text-warm-text mb-3">Historial</h2>
      <div className="flex flex-col gap-2">
        {contractions.map((contraction, index) => {
          const interval =
            index < contractions.length - 1
              ? contractions[index].startTime - contractions[index + 1].startTime
              : null;

          return (
            <div
              key={contraction.id}
              className="bg-white/70 backdrop-blur-sm rounded-2xl p-4 flex items-center justify-between"
              style={{
                animation: index === 0 ? 'fade-in 0.3s ease-out' : 'none',
              }}
            >
              <div className="flex flex-col gap-1">
                <div className="font-sans text-sm font-medium text-warm-text">
                  {formatTime(contraction.startTime)}
                </div>
                <div className="font-sans text-xs text-warm-muted">
                  Duración: {formatDuration(contraction.durationMs)}
                  {interval !== null && ` · Intervalo: ${formatInterval(interval)}`}
                </div>
              </div>
              {onRemove && (
                <button
                  onClick={() => onRemove(contraction.id)}
                  className="text-warm-muted hover:text-warm-accent-dark text-lg leading-none p-1 transition-colors"
                  aria-label="Eliminar contracción"
                >
                  ×
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
