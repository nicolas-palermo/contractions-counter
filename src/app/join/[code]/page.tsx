'use client';

import { useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Contraction } from '@/types/contraction';
import { saveData } from '@/lib/storage';

export default function JoinSessionPage() {
  const params = useParams<{ code: string }>();
  const router = useRouter();
  const [status, setStatus] = useState<'loading' | 'error'>('loading');
  const fetchedRef = useRef(false);

  useEffect(() => {
    if (fetchedRef.current) return;
    fetchedRef.current = true;

    const code = params.code;
    if (!code || code.length !== 6) {
      queueMicrotask(() => setStatus('error'));
      return;
    }

    async function fetchSession() {
      try {
        const res = await fetch(`/api/sessions/${code}`);
        if (!res.ok) {
          setStatus('error');
          return;
        }
        const data = await res.json();
        const contractions: Contraction[] = (data.contractions ?? []).map(
          (c: { id: string; start_time: number; duration_ms: number }) => ({
            id: c.id,
            startTime: c.start_time,
            durationMs: c.duration_ms,
          }),
        );

        saveData({
          sessionCode: code!,
          contractions,
          activeContraction: null,
          lastSyncedAt: Date.now(),
        });

        router.push('/');
      } catch {
        setStatus('error');
      }
    }

    fetchSession();
  }, [params.code, router]);

  if (status === 'error') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-warm-50 to-warm-100 flex items-center justify-center">
        <div className="text-center px-6">
          <h1 className="font-serif text-2xl text-warm-text mb-2">Sesión no encontrada</h1>
          <p className="font-sans text-sm text-warm-muted mb-4">
            El código de sesión no es válido o no existe.
          </p>
          <Link
            href="/"
            className="inline-block px-5 py-2 rounded-full bg-warm-accent text-white font-sans text-sm hover:bg-warm-accent-dark transition-colors"
          >
            Ir al inicio
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-warm-50 to-warm-100 flex items-center justify-center">
      <div className="text-warm-muted font-sans text-lg">Cargando sesión...</div>
    </div>
  );
}
