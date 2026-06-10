import { useState } from 'react';

function TimingDiagram({ timingInfo }) {
  if (!timingInfo) return null;

  return (
    <div className="bg-bg-surface-2 border border-accent-green/10 rounded-lg p-3 md:p-4 mb-4">
      <h3 className="text-xs text-accent-amber font-mono mb-2">Información temporal:</h3>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-xs font-mono mb-3">
        {timingInfo.f_MHz && (
          <div>
            <span className="text-text-muted">Frecuencia: </span>
            <span className="text-accent-green">{timingInfo.f_MHz} MHz</span>
          </div>
        )}
        {timingInfo.T_ns && (
          <div>
            <span className="text-text-muted">Periodo T: </span>
            <span className="text-accent-green">{timingInfo.T_ns} ns</span>
          </div>
        )}
        {timingInfo.gate_min_ns != null && (
          <div>
            <span className="text-text-muted">tg: </span>
            <span className="text-accent-green">{timingInfo.gate_min_ns}–{timingInfo.gate_max_ns} ns</span>
          </div>
        )}
      </div>

      {timingInfo.diagramDescription && (
        <p className="text-text-muted text-xs leading-relaxed">
          {timingInfo.diagramDescription}
        </p>
      )}

      {/* Simple ASCII-like timing diagram */}
      <div className="mt-3 bg-bg-primary rounded p-3 overflow-x-auto">
        <pre className="text-[10px] md:text-xs text-accent-green leading-tight whitespace-pre">
{`CLK     ┌──┐  ┌──┐  ┌──┐  ┌──┐  ┌──┐  ┌──┐
        │  │  │  │  │  │  │  │  │  │  │  │
     ───┘  └──┘  └──┘  └──┘  └──┘  └──┘  └──
        S0    S1    S2    S3    S4    S5

ADDR ────────╱XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX╲──
                     válida

/CS  ────────────────┐
                     └────────────────────────┘

DATA ────────────────────────────────╱XXXX╲───
                                     válido`}
        </pre>
      </div>
    </div>
  );
}

export default function Level4_Temporal({ examData, onComplete }) {
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [showRepaso, setShowRepaso] = useState(false);

  const handleAnswer = (qId, value) => {
    setAnswers(prev => ({ ...prev, [qId]: value }));
  };

  const handleSubmit = () => {
    let score = 0;
    examData.questions.forEach(q => {
      const userAns = (answers[q.id] || '').trim().toUpperCase();
      const correctAns = String(q.correct).trim().toUpperCase();
      if (userAns === correctAns) {
        score += 0.5;
      }
    });
    setSubmitted(true);
    onComplete(Math.round(score * 100) / 100);
  };

  return (
    <div>
      <div className="mb-4">
        <h2 className="text-lg md:text-xl font-bold text-accent-green font-mono">
          {examData.title}
        </h2>
        <p className="text-text-muted text-sm mt-1">{examData.description}</p>
        {examData.year && (
          <span className="inline-block mt-1 px-2 py-0.5 bg-accent-amber/10 text-accent-amber text-xs font-mono rounded">
            Examen {examData.year}
          </span>
        )}
      </div>

      <TimingDiagram timingInfo={examData.timingInfo} />

      <div className="mb-4">
        <button
          onClick={() => setShowRepaso(!showRepaso)}
          className="text-accent-blue text-xs hover:underline cursor-pointer"
        >
          {showRepaso ? '▼' : '▶'} ¿Necesitas un repaso?
        </button>
        {showRepaso && (
          <div className="mt-2 p-3 bg-accent-blue/10 border border-accent-blue/20 rounded-lg text-xs text-text-primary font-mono leading-relaxed">
            T = 1/f. Semiciclo = T/2. CS activo en S2↑. Dato muestreado en S5↑.
            B5 = 3 semiciclos × T/2 (sin WS). Cada WS añade 1 ciclo completo (T) a B5.
            tAC_disponible = B5 - tg_max (retardo del decoder).
            Condición: tAC_memoria {'<'} tAC_disponible.
          </div>
        )}
      </div>

      <div className="space-y-4">
        {examData.questions.map((q, i) => {
          const userAns = (answers[q.id] || '').trim().toUpperCase();
          const correctAns = String(q.correct).trim().toUpperCase();
          const isCorrect = submitted && userAns === correctAns;
          const isWrong = submitted && userAns !== correctAns && userAns !== '';

          return (
            <div
              key={q.id}
              className={`p-4 rounded-lg border transition-colors ${
                submitted
                  ? isCorrect
                    ? 'bg-correct/10 border-correct/30'
                    : 'bg-wrong/10 border-wrong/30'
                  : 'bg-bg-surface border-accent-green/10'
              }`}
            >
              <div className="flex items-start gap-2 mb-3">
                <span className="font-mono text-accent-amber text-sm font-bold shrink-0">{i + 1}.</span>
                <span className="text-text-primary text-sm">{q.text}</span>
                {submitted && <span className="shrink-0 text-sm">{isCorrect ? '✓ 0.5' : '✗ 0.0'}</span>}
              </div>

              {q.type === 'multiple_choice' && (
                <div className="space-y-2 ml-5">
                  {q.options.map((opt, j) => {
                    const selected = answers[q.id] === opt;
                    const isCorrectOpt = submitted && opt === q.correct;
                    return (
                      <button
                        key={j}
                        onClick={() => !submitted && handleAnswer(q.id, opt)}
                        disabled={submitted}
                        className={`w-full text-left px-3 py-2.5 rounded-md text-sm min-h-[44px] cursor-pointer disabled:cursor-default transition-all ${
                          submitted
                            ? isCorrectOpt
                              ? 'bg-correct/20 border border-correct text-correct'
                              : selected
                                ? 'bg-wrong/20 border border-wrong text-wrong'
                                : 'bg-bg-surface-2 border border-transparent text-text-muted'
                            : selected
                              ? 'bg-accent-blue/20 border border-accent-blue text-text-primary'
                              : 'bg-bg-surface-2 border border-transparent text-text-primary hover:border-accent-blue/30'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              )}

              {q.type === 'number_input' && (
                <div className="ml-5">
                  <input
                    type="number"
                    value={answers[q.id] || ''}
                    onChange={e => !submitted && handleAnswer(q.id, e.target.value)}
                    disabled={submitted}
                    placeholder={q.hint ? q.hint : "Introduce un número..."}
                    className={`w-full md:w-64 px-3 py-2.5 rounded-md font-mono text-sm min-h-[44px] bg-bg-surface-2 border outline-none disabled:opacity-70 ${
                      submitted
                        ? isCorrect ? 'border-correct text-correct' : 'border-wrong text-wrong'
                        : 'border-accent-green/20 text-text-primary focus:border-accent-green/50'
                    }`}
                  />
                  {submitted && !isCorrect && (
                    <div className="mt-1 text-correct text-xs font-mono">Respuesta correcta: {q.correct}</div>
                  )}
                </div>
              )}

              {submitted && !isCorrect && q.explanation && (
                <details className="mt-3 ml-5">
                  <summary className="text-accent-amber text-xs cursor-pointer">Explicación</summary>
                  <p className="mt-2 text-text-muted text-xs p-2 bg-bg-surface-2 rounded leading-relaxed">{q.explanation}</p>
                </details>
              )}
            </div>
          );
        })}
      </div>

      {!submitted && (
        <div className="mt-6 text-center">
          <button
            onClick={handleSubmit}
            className="w-full md:w-auto px-8 py-3 bg-accent-amber text-bg-primary font-bold rounded-lg
              transition-all hover:shadow-[0_0_20px_rgba(255,184,0,0.3)] cursor-pointer"
          >
            Comprobar respuestas
          </button>
        </div>
      )}
    </div>
  );
}
