import { useState } from 'react';

function CircuitLines() {
  return (
    <svg className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden" aria-hidden="true">
      <line x1="0" y1="120" x2="200" y2="120" stroke="#00FF88" strokeWidth="1.5" opacity="0.2" className="circuit-line" />
      <line x1="200" y1="120" x2="200" y2="250" stroke="#00FF88" strokeWidth="1.5" opacity="0.2" className="circuit-line" />
      <line x1="200" y1="250" x2="400" y2="250" stroke="#00FF88" strokeWidth="1.5" opacity="0.15" className="circuit-line" />
      <line x1="100%" y1="80" x2="70%" y2="80" stroke="#00FF88" strokeWidth="1.5" opacity="0.15" className="circuit-line" />
      <line x1="70%" y1="80" x2="70%" y2="300" stroke="#00FF88" strokeWidth="1.5" opacity="0.1" className="circuit-line" />
      <line x1="50" y1="400" x2="300" y2="400" stroke="#00FF88" strokeWidth="1" opacity="0.1" className="circuit-line" />
      <line x1="80%" y1="350" x2="95%" y2="350" stroke="#00FF88" strokeWidth="1" opacity="0.1" className="circuit-line" />
      <circle cx="200" cy="120" r="3" fill="#00FF88" opacity="0.3" className="animate-pulse-green" />
      <circle cx="200" cy="250" r="3" fill="#00FF88" opacity="0.3" className="animate-pulse-green" />
      <circle cx="70%" cy="80" r="3" fill="#00FF88" opacity="0.3" className="animate-pulse-green" />
    </svg>
  );
}

export default function HomeScreen({ onStart }) {
  const [hovering, setHovering] = useState(false);
  const highScore = parseFloat(localStorage.getItem('smicro_high_score') || '0');

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center px-4 bg-bg-primary overflow-hidden">
      <CircuitLines />

      <div className="relative z-10 text-center max-w-2xl mx-auto">
        <div className="mb-2 text-text-muted text-xs md:text-sm font-mono tracking-widest uppercase">
          Universitat Politècnica de València
        </div>

        <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold font-mono text-accent-green mb-2 leading-tight">
          SMicro Exam
          <br />
          Challenge
          <span className="animate-blink text-accent-amber">_</span>
        </h1>

        <p className="text-text-muted text-sm md:text-base mb-1">
          Sistemas Microprocesadores — 2º Parcial
        </p>
        <p className="text-text-muted text-xs mb-8 font-mono">
          MCF5272 // Excepciones // Conexión HW // Mapa de memoria // Análisis temporal
        </p>

        <div className="mb-6 bg-bg-surface border border-accent-green/20 rounded-lg p-4 md:p-6 inline-block">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="text-left">
              <span className="text-text-muted">Niveles:</span>
              <span className="ml-2 text-text-primary font-mono">4</span>
            </div>
            <div className="text-left">
              <span className="text-text-muted">Puntos:</span>
              <span className="ml-2 text-text-primary font-mono">10.0</span>
            </div>
            <div className="text-left">
              <span className="text-text-muted">Preguntas:</span>
              <span className="ml-2 text-text-primary font-mono">5/nivel</span>
            </div>
            <div className="text-left">
              <span className="text-text-muted">Exámenes:</span>
              <span className="ml-2 text-text-primary font-mono">2017-2019</span>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <button
            onClick={onStart}
            onMouseEnter={() => setHovering(true)}
            onMouseLeave={() => setHovering(false)}
            className={`
              w-full md:w-auto px-12 py-4 rounded-lg font-bold text-lg
              transition-all duration-300 cursor-pointer
              ${hovering
                ? 'bg-accent-green text-bg-primary shadow-[0_0_30px_rgba(0,255,136,0.4)]'
                : 'bg-accent-green/90 text-bg-primary shadow-[0_0_15px_rgba(0,255,136,0.2)]'
              }
            `}
          >
            EMPEZAR EXAMEN
          </button>
        </div>

        {highScore > 0 && (
          <div className="text-text-muted text-sm font-mono">
            Mejor puntuación: <span className="text-accent-amber">{highScore.toFixed(1)}/10.0</span>
          </div>
        )}

        <div className="mt-8 text-text-muted text-xs opacity-50">
          Las preguntas se seleccionan aleatoriamente de exámenes reales
        </div>
      </div>
    </div>
  );
}
