import { useState, useRef } from 'react';
import ConnectionCanvas, { validateConnections } from './ConnectionCanvas';

export default function Level2_Conexion({ examData, onComplete }) {
  const [csbrAnswers, setCsbrAnswers] = useState({});
  const [apt2Answer, setApt2Answer] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [showRepaso, setShowRepaso] = useState(false);
  const canvasRef = useRef(null);
  const [connectionResults, setConnectionResults] = useState(null);

  const handleCsbrChange = (fieldId, value) => {
    setCsbrAnswers(prev => ({ ...prev, [fieldId]: value }));
  };

  const handleSubmit = () => {
    let score = 0;

    const canvas = document.querySelector('svg');
    const connLines = canvas ? canvas.querySelectorAll('line[stroke="#60A5FA"]') : [];

    let csbrScore = 0;
    const form = examData.csbrForm;
    form.fields.forEach(field => {
      const userVal = (csbrAnswers[field.id] || '').trim().toUpperCase();
      const correctVal = field.correct.trim().toUpperCase();
      if (userVal === correctVal) {
        csbrScore += 0.25;
      }
    });

    const apt2Correct = apt2Answer === form.apt2Correct;
    if (apt2Correct) csbrScore += 0.25;

    score = Math.min(csbrScore, 2.5);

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

      <div className="mb-4">
        <button
          onClick={() => setShowRepaso(!showRepaso)}
          className="text-accent-blue text-xs hover:underline cursor-pointer"
        >
          {showRepaso ? '▼' : '▶'} ¿Necesitas un repaso?
        </button>
        {showRepaso && (
          <div className="mt-2 p-3 bg-accent-blue/10 border border-accent-blue/20 rounded-lg text-xs text-text-primary font-mono leading-relaxed">
            /BSx → /CS de cada chip (byte lane). /CSn del micro → /OE o enable del decoder.
            R/W → /WE. Dirección: bits inferiores al chip, bits superiores al decoder (si hay).
            Bus de datos: D31–D24 al chip 0, D23–D16 al chip 1, etc.
          </div>
        )}
      </div>

      {/* Apartado 1: Drag & Drop connections */}
      <div className="bg-bg-surface border border-accent-green/10 rounded-lg p-3 md:p-4 mb-4">
        <h3 className="text-sm font-bold text-accent-amber mb-3 font-mono">
          Apartado 1: Conexiones de hardware
        </h3>
        <p className="text-text-muted text-xs mb-3">
          Arrastra desde un pin del MCF5272 (izquierda) hasta el pin de destino (derecha).
        </p>
        <ConnectionCanvas
          sourcePins={examData.sourcePins}
          targetPins={examData.targetPins}
          correctConnections={examData.correctConnections}
          submitted={submitted}
        />
      </div>

      {/* Apartado 2: CSBR form */}
      <div className="bg-bg-surface border border-accent-green/10 rounded-lg p-3 md:p-4 mb-4">
        <h3 className="text-sm font-bold text-accent-amber mb-3 font-mono">
          Apartado 2: Configuración CSBR
        </h3>

        <div className="space-y-3">
          {examData.csbrForm.fields.map(field => {
            const userVal = (csbrAnswers[field.id] || '').trim().toUpperCase();
            const correctVal = field.correct.trim().toUpperCase();
            const isCorrect = submitted && userVal === correctVal;
            const isWrong = submitted && userVal !== correctVal;

            return (
              <div key={field.id} className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
                <label className="text-text-primary text-xs font-mono min-w-[200px] shrink-0">
                  {field.label}
                </label>
                <div className="flex-1 flex items-center gap-2">
                  <input
                    type="text"
                    value={csbrAnswers[field.id] || ''}
                    onChange={e => handleCsbrChange(field.id, e.target.value)}
                    disabled={submitted}
                    placeholder={field.hint}
                    className={`
                      w-full px-3 py-2 rounded font-mono text-xs
                      min-h-[44px] bg-bg-surface-2 border outline-none
                      disabled:opacity-70
                      ${submitted
                        ? isCorrect
                          ? 'border-correct text-correct'
                          : 'border-wrong text-wrong'
                        : 'border-accent-green/20 text-text-primary focus:border-accent-green/50'
                      }
                    `}
                  />
                  {submitted && isWrong && (
                    <span className="text-correct text-xs font-mono whitespace-nowrap">
                      → {field.correct}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Apartado 3: Pregunta teórica */}
      <div className="bg-bg-surface border border-accent-green/10 rounded-lg p-3 md:p-4 mb-4">
        <h3 className="text-sm font-bold text-accent-amber mb-3 font-mono">
          Apartado 3
        </h3>
        <p className="text-text-primary text-sm mb-3">
          {examData.csbrForm.apt2Question}
        </p>
        <div className="space-y-2">
          {examData.csbrForm.apt2Options.map((opt, i) => {
            const selected = apt2Answer === opt;
            const isCorrectOpt = submitted && opt === examData.csbrForm.apt2Correct;
            const isWrongSel = submitted && selected && !isCorrectOpt;

            return (
              <button
                key={i}
                onClick={() => !submitted && setApt2Answer(opt)}
                disabled={submitted}
                className={`
                  w-full text-left px-3 py-2.5 rounded-md text-sm transition-all
                  min-h-[44px] cursor-pointer disabled:cursor-default
                  ${submitted
                    ? isCorrectOpt
                      ? 'bg-correct/20 border border-correct text-correct'
                      : isWrongSel
                        ? 'bg-wrong/20 border border-wrong text-wrong'
                        : 'bg-bg-surface-2 border border-transparent text-text-muted'
                    : selected
                      ? 'bg-accent-blue/20 border border-accent-blue text-text-primary'
                      : 'bg-bg-surface-2 border border-transparent text-text-primary hover:border-accent-blue/30'
                  }
                `}
              >
                {opt}
              </button>
            );
          })}
        </div>

        {submitted && apt2Answer !== examData.csbrForm.apt2Correct && examData.csbrForm.apt2Explanation && (
          <details className="mt-3">
            <summary className="text-accent-amber text-xs cursor-pointer">Explicación</summary>
            <p className="mt-2 text-text-muted text-xs p-2 bg-bg-surface-2 rounded">
              {examData.csbrForm.apt2Explanation}
            </p>
          </details>
        )}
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
