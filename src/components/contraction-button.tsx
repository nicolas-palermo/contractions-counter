'use client';

interface ContractionButtonProps {
  isActive: boolean;
  onClick: () => void;
}

export function ContractionButton({ isActive, onClick }: ContractionButtonProps) {
  return (
    <button
      onClick={onClick}
      className="relative w-[180px] h-[180px] rounded-full border-none cursor-pointer font-sans font-semibold text-xl uppercase tracking-wider text-white shadow-lg transition-transform active:scale-95"
      style={{
        background: isActive
          ? 'radial-gradient(circle at 30% 30%, #D4625A, #C4524A)'
          : 'radial-gradient(circle at 30% 30%, #E8796E, #D4625A)',
        animation: isActive ? 'pulse-button 2s ease-in-out infinite' : 'none',
      }}
    >
      {isActive ? 'Parar' : 'Contracción'}
    </button>
  );
}
