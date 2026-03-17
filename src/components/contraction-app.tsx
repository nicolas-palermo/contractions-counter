'use client';

import { useState } from 'react';
import { useTimer } from '@/hooks/use-timer';
import { useContractions } from '@/hooks/use-contractions';
import { useHospitalAlert } from '@/hooks/use-hospital-alert';
import { useSupabaseSync } from '@/hooks/use-supabase-sync';
import { ContractionButton } from './contraction-button';
import { TimerDisplay } from './timer-display';
import { StatsCards } from './stats-cards';
import { HospitalAlert } from './hospital-alert';
import { ShareButton } from './share-button';
import { ResetDialog } from './reset-dialog';
import { SessionCode } from './session-code';

export function ContractionApp() {
  const timer = useTimer();
  const { contractions, isLoaded, sessionCode, addContraction, removeContraction, resetAll } =
    useContractions();
  const { alertLevel, sustainedSince, avgInterval: alertAvgInterval } =
    useHospitalAlert(contractions);
  const { syncStatus, isOnline } = useSupabaseSync(contractions, sessionCode);
  const [showReset, setShowReset] = useState(false);

  // Compute stats
  const avgDuration =
    contractions.length > 0
      ? contractions.reduce((sum, c) => sum + c.durationMs, 0) / contractions.length
      : 0;

  const intervals: number[] = [];
  for (let i = 0; i < contractions.length - 1; i++) {
    intervals.push(contractions[i].startTime - contractions[i + 1].startTime);
  }
  const avgInterval = intervals.length > 0 ? intervals.reduce((s, i) => s + i, 0) / intervals.length : null;

  const handleToggle = () => {
    if (timer.isActive) {
      const { startTime, durationMs } = timer.stop();
      addContraction(startTime, durationMs);
    } else {
      timer.start();
    }
  };

  const handleReset = () => {
    resetAll();
    setShowReset(false);
  };

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-warm-50">
        <div className="text-warm-muted font-sans text-lg">Cargando...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-warm-50 to-warm-100">
      <div className="mx-auto max-w-[480px] px-6 py-8 flex flex-col items-center gap-6">
        {/* Header */}
        <div className="text-center">
          <h1 className="font-serif text-3xl text-warm-text mb-1">Contracciones</h1>
          <p className="font-sans text-warm-muted text-sm">
            {contractions.length > 0
              ? `${contractions.length} contracción${contractions.length !== 1 ? 'es' : ''} registrada${contractions.length !== 1 ? 's' : ''}`
              : 'Presioná el botón cuando empiece'}
          </p>
          <div className="mt-2 flex justify-center">
            <SessionCode code={sessionCode} syncStatus={syncStatus} isOnline={isOnline} />
          </div>
        </div>

        {/* Timer */}
        <TimerDisplay elapsed={timer.elapsed} isActive={timer.isActive} />

        {/* Button */}
        <div className="my-2">
          <ContractionButton isActive={timer.isActive} onClick={handleToggle} />
        </div>

        {/* Stats */}
        <StatsCards avgDuration={avgDuration} avgInterval={avgInterval} count={contractions.length} />

        {/* Share */}
        <ShareButton contractions={contractions} avgDuration={avgDuration} avgInterval={avgInterval} />

        {/* Hospital Alert */}
        <HospitalAlert
          alertLevel={alertLevel}
          sustainedSince={sustainedSince}
          avgInterval={alertAvgInterval}
        />

        {/* History */}
        {contractions.length > 0 && (
          <div className="w-full">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-serif text-xl text-warm-text">Historial</h2>
              <button
                onClick={() => setShowReset(true)}
                className="font-sans text-xs text-warm-muted hover:text-warm-accent-dark transition-colors"
              >
                Reiniciar
              </button>
            </div>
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
                        {new Date(contraction.startTime).toLocaleTimeString('es-AR', {
                          hour: '2-digit',
                          minute: '2-digit',
                          second: '2-digit',
                          hour12: false,
                        })}
                      </div>
                      <div className="font-sans text-xs text-warm-muted">
                        Duración:{' '}
                        {`${Math.floor(contraction.durationMs / 60000)}m ${String(Math.floor((contraction.durationMs % 60000) / 1000)).padStart(2, '0')}s`}
                        {interval !== null &&
                          ` · Intervalo: ${Math.floor(interval / 60000)}m ${String(Math.floor((interval % 60000) / 1000)).padStart(2, '0')}s`}
                      </div>
                    </div>
                    <button
                      onClick={() => removeContraction(contraction.id)}
                      className="text-warm-muted hover:text-warm-accent-dark text-lg leading-none p-1 transition-colors"
                      aria-label="Eliminar contracción"
                    >
                      ×
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Empty state footer hint */}
        {contractions.length === 0 && !timer.isActive && (
          <div className="text-center mt-4" style={{ animation: 'fade-in 0.5s ease-out' }}>
            <p className="font-sans text-sm text-warm-muted">
              Presioná Contracción cuando empiece y Parar cuando termine
            </p>
            <p className="font-sans text-xs text-warm-muted/60 mt-1">
              Los datos se guardan automáticamente
            </p>
          </div>
        )}
      </div>

      {/* Reset Dialog */}
      {showReset && (
        <ResetDialog onConfirm={handleReset} onCancel={() => setShowReset(false)} />
      )}
    </div>
  );
}
