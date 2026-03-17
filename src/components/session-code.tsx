'use client';

import { useState } from 'react';

interface SessionCodeProps {
  code: string;
  syncStatus: 'idle' | 'syncing' | 'synced' | 'error';
  isOnline: boolean;
}

export function SessionCode({ code, syncStatus, isOnline }: SessionCodeProps) {
  const [copied, setCopied] = useState(false);

  if (!code) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  const statusColor = !isOnline
    ? 'bg-gray-400'
    : syncStatus === 'synced'
      ? 'bg-green-500'
      : syncStatus === 'syncing'
        ? 'bg-yellow-400'
        : syncStatus === 'error'
          ? 'bg-red-400'
          : 'bg-gray-400';

  return (
    <div className="flex items-center gap-2">
      <span className={`w-2 h-2 rounded-full ${statusColor}`} />
      <button
        onClick={handleCopy}
        className="font-mono text-xs text-warm-muted hover:text-warm-text transition-colors tracking-wider"
        title="Copiar código de sesión"
      >
        {copied ? '¡Copiado!' : code}
      </button>
    </div>
  );
}
