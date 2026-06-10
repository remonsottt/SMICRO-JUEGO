import { useState, useEffect } from 'react';

const LEVEL_NAMES = [
  'P1: Excepciones',
  'P2: Conexión HW',
  'P3: Mapa de Memoria',
  'P4: Análisis Temporal',
];

export default function GameLayout({ currentLevel, totalScore, children, onNextLevel, showNext }) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => setElapsed(e => e + 1), 1000);
    return () => clearInterval(interval);
  }, []);

  const minutes = Math.floor(elapsed / 60);
  const seconds = elapsed % 60;
  const progress = ((currentLevel - 1) / 4) * 100;

  return (
    <div className="min-h-screen bg-bg-primary flex flex-col">
      <header className="bg-bg-surface border-b border-accent-green/20 px-3 md:px-6 py-3">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-accent-green font-mono text-sm md:text-base font-bold whitespace-nowrap">
              Nivel {currentLevel}/4
            </span>
            <span className="text-text-muted text-xs md:text-sm hidden sm:inline">—</span>
            <span className="text-text-primary text-xs md:text-sm truncate hidden sm:inline">
              {LEVEL_NAMES[currentLevel - 1]}
            </span>
          </div>
          <div className="flex items-center gap-3 md:gap-4 shrink-0">
            <span className="text-accent-amber font-mono text-sm md:text-base">
              {totalScore.toFixed(1)} pts
            </span>
            <span className="text-text-muted font-mono text-xs md:text-sm">
              {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
            </span>
          </div>
        </div>

        <div className="max-w-4xl mx-auto mt-2">
          <div className="h-2 bg-bg-surface-2 rounded-full overflow-hidden border border-accent-green/10">
            <div
              className="h-full bg-accent-green transition-all duration-700 ease-out rounded-full"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex justify-between mt-1">
            {[1, 2, 3, 4].map(i => (
              <div
                key={i}
                className={`w-2 h-2 rounded-full transition-colors ${
                  i <= currentLevel ? 'bg-accent-green' : 'bg-bg-surface-2'
                }`}
              />
            ))}
          </div>
        </div>
      </header>

      <main className="flex-1 px-3 md:px-6 py-4 md:py-6">
        <div className="max-w-4xl mx-auto">
          {children}

          {showNext && (
            <div className="mt-6 text-center">
              <button
                onClick={onNextLevel}
                className="w-full md:w-auto px-8 py-3 bg-accent-green text-bg-primary font-bold rounded-lg
                  transition-all hover:shadow-[0_0_20px_rgba(0,255,136,0.3)] cursor-pointer"
              >
                {currentLevel < 4 ? 'Siguiente nivel →' : 'Ver resultados →'}
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
