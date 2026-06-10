const LEVEL_NAMES = [
  'P1: Excepciones',
  'P2: Conexión HW',
  'P3: Mapa de Memoria',
  'P4: Análisis Temporal',
];

function getGrade(score) {
  if (score >= 10) return { label: 'Matrícula de Honor', emoji: '🏆', sublabel: '¡Apruebas el examen!' };
  if (score >= 9) return { label: 'Sobresaliente', emoji: '⭐', sublabel: '' };
  if (score >= 7) return { label: 'Notable', emoji: '👏', sublabel: '' };
  if (score >= 5) return { label: 'Aprobado', emoji: '🎓', sublabel: '' };
  return { label: 'Suspenso', emoji: '😔', sublabel: '' };
}

export default function ResultScreen({ scores, onRestart }) {
  const total = scores.reduce((a, b) => a + b, 0);
  const grade = getGrade(total);
  const highScore = parseFloat(localStorage.getItem('smicro_high_score') || '0');
  const isNewRecord = total >= highScore && total > 0;

  return (
    <div className="min-h-screen bg-bg-primary flex items-center justify-center px-4">
      <div className="max-w-lg w-full text-center">
        <div className="text-6xl mb-4">{grade.emoji}</div>

        <h1 className="text-2xl md:text-4xl font-bold font-mono text-accent-green mb-2">
          {grade.label}
        </h1>
        {grade.sublabel && (
          <p className="text-accent-amber text-sm mb-4">{grade.sublabel}</p>
        )}

        <div className="bg-bg-surface border border-accent-green/20 rounded-lg p-6 mb-6">
          <div className="text-5xl md:text-6xl font-bold font-mono text-text-primary mb-2">
            {total.toFixed(1)}
          </div>
          <div className="text-text-muted text-sm">/ 10.0 puntos</div>

          {isNewRecord && (
            <div className="mt-3 px-3 py-1 bg-accent-amber/10 border border-accent-amber/30 rounded inline-block">
              <span className="text-accent-amber text-xs font-mono">Nuevo récord personal</span>
            </div>
          )}
        </div>

        <div className="bg-bg-surface border border-accent-green/10 rounded-lg p-4 mb-6">
          <h3 className="text-text-muted text-xs font-mono mb-3 uppercase tracking-wider">
            Desglose por nivel
          </h3>
          <div className="space-y-2">
            {scores.map((score, i) => (
              <div key={i} className="flex items-center justify-between">
                <span className="text-text-primary text-sm">{LEVEL_NAMES[i]}</span>
                <div className="flex items-center gap-2">
                  <div className="w-24 h-2 bg-bg-surface-2 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${(score / 2.5) * 100}%`,
                        backgroundColor: score >= 2 ? '#22C55E' : score >= 1 ? '#FFB800' : '#EF4444',
                      }}
                    />
                  </div>
                  <span className="font-mono text-sm text-text-primary w-10 text-right">
                    {score.toFixed(1)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {highScore > 0 && (
          <div className="text-text-muted text-xs font-mono mb-6">
            Mejor puntuación: {highScore.toFixed(1)}/10.0
          </div>
        )}

        <button
          onClick={onRestart}
          className="w-full md:w-auto px-8 py-3 bg-accent-green text-bg-primary font-bold rounded-lg
            transition-all hover:shadow-[0_0_20px_rgba(0,255,136,0.3)] cursor-pointer"
        >
          Volver a intentar
        </button>
      </div>
    </div>
  );
}
