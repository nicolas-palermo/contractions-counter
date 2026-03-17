'use client';

interface ResetDialogProps {
  onConfirm: () => void;
  onCancel: () => void;
}

export function ResetDialog({ onConfirm, onCancel }: ResetDialogProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm"
      style={{ animation: 'fade-in 0.2s ease-out' }}
    >
      <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-6 mx-6 max-w-sm w-full text-center shadow-xl">
        <p className="font-sans text-warm-text text-base mb-6">
          ¿Borrar todas las contracciones?
        </p>
        <div className="flex gap-3 justify-center">
          <button
            onClick={onCancel}
            className="px-5 py-2 rounded-full border border-warm-200 font-sans text-sm text-warm-text hover:bg-warm-100 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={onConfirm}
            className="px-5 py-2 rounded-full bg-warm-accent text-white font-sans text-sm hover:bg-warm-accent-dark transition-colors"
          >
            Sí, borrar
          </button>
        </div>
      </div>
    </div>
  );
}
