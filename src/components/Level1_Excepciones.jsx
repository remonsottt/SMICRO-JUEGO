import { useState } from 'react';

function QuestionCard({ question, index, submitted, userAnswer, onAnswer }) {
  const isCorrect = submitted && userAnswer === String(question.correct);
  const isWrong = submitted && userAnswer !== String(question.correct) && userAnswer !== '';

  return (
    <div className={`p-4 md:p-5 rounded-lg border transition-colors ${
      submitted
        ? isCorrect
          ? 'bg-correct/10 border-correct/30'
          : isWrong
            ? 'bg-wrong/10 border-wrong/30'
            : 'bg-bg-surface border-wrong/30'
        : 'bg-bg-surface border-accent-green/10'
    }`}>
      <div className="flex items-start gap-2 mb-3">
        <span className="font-mono text-accent-amber text-sm font-bold shrink-0">
          {index + 1}.
        </span>
        <span className="text-text-primary text-sm md:text-base">
          {question.text}
        </span>
        {submitted && (
          <span className="shrink-0 text-sm">
            {isCorrect ? '✓ 0.5' : '✗ 0.0'}
          </span>
        )}
      </div>

      {question.type === 'multiple_choice' && (
        <div className="space-y-2 ml-5">
          {question.options.map((opt, i) => {
            const selected = userAnswer === opt;
            const isCorrectOpt = submitted && opt === question.correct;
            return (
              <button
                key={i}
                onClick={() => !submitted && onAnswer(question.id, opt)}
                disabled={submitted}
                className={`
                  w-full text-left px-3 py-2.5 rounded-md text-sm transition-all
                  min-h-[44px] cursor-pointer disabled:cursor-default
                  ${submitted
                    ? isCorrectOpt
                      ? 'bg-correct/20 border border-correct text-correct'
                      : selected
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
      )}

      {question.type === 'number_input' && (
        <div className="ml-5">
          <input
            type="number"
            value={userAnswer || ''}
            onChange={e => !submitted && onAnswer(question.id, e.target.value)}
            disabled={submitted}
            placeholder="Introduce un número..."
            className={`
              w-full md:w-64 px-3 py-2.5 rounded-md font-mono text-sm
              min-h-[44px] bg-bg-surface-2 border outline-none transition-colors
              disabled:opacity-70
              ${submitted
                ? isCorrect
                  ? 'border-correct text-correct'
                  : 'border-wrong text-wrong'
                : 'border-accent-green/20 text-text-primary focus:border-accent-green/50'
              }
            `}
          />
          {submitted && !isCorrect && (
            <div className="mt-1 text-correct text-xs font-mono">
              Respuesta correcta: {question.correct}
            </div>
          )}
        </div>
      )}

      {question.type === 'hex_input' && (
        <div className="ml-5">
          <div className="flex items-center gap-1">
            <span className="text-text-muted font-mono text-sm">0x</span>
            <input
              type="text"
              value={userAnswer || ''}
              onChange={e => !submitted && onAnswer(question.id, e.target.value.toUpperCase())}
              disabled={submitted}
              placeholder="Valor hexadecimal..."
              className={`
                w-full md:w-48 px-3 py-2.5 rounded-md font-mono text-sm
                min-h-[44px] bg-bg-surface-2 border outline-none transition-colors
                disabled:opacity-70 uppercase
                ${submitted
                  ? isCorrect
                    ? 'border-correct text-correct'
                    : 'border-wrong text-wrong'
                  : 'border-accent-green/20 text-text-primary focus:border-accent-green/50'
                }
              `}
            />
          </div>
          {submitted && !isCorrect && (
            <div className="mt-1 text-correct text-xs font-mono">
              Respuesta correcta: {question.correct}
            </div>
          )}
        </div>
      )}

      {submitted && !isCorrect && question.explanation && (
        <details className="mt-3 ml-5">
          <summary className="text-accent-amber text-xs cursor-pointer hover:text-accent-amber/80">
            Explicación
          </summary>
          <p className="mt-2 text-text-muted text-xs leading-relaxed p-2 bg-bg-surface-2 rounded">
            {question.explanation}
          </p>
        </details>
      )}
    </div>
  );
}

function RepasoBanner({ level }) {
  const [open, setOpen] = useState(false);
  const tips = {
    1: "TRAP #N → NV = 32+N. Autovectorizada nivel N → NV = 24+N. Posición en tabla = VBR + 4×NV. Tras reset: VBR=0, S=1, I=7. RTE restaura SR y PC desde la pila.",
    3: "BA = DI[31:12]. BAM: bits a 0 = log2(tamaño). CTM=0 ignora TM. RAMBAR/MBAR usan BA[31:16]. BW: 00=32b, 01=8b, 10=16b.",
    4: "T = 1/f. CS activo en S2↑. B5 = 3 semiciclos × T/2. tAC_disp = B5 - tg_max. Cada WS añade T a B5."
  };

  return (
    <div className="mb-4">
      <button
        onClick={() => setOpen(!open)}
        className="text-accent-blue text-xs hover:underline cursor-pointer"
      >
        {open ? '▼' : '▶'} ¿Necesitas un repaso?
      </button>
      {open && (
        <div className="mt-2 p-3 bg-accent-blue/10 border border-accent-blue/20 rounded-lg text-xs text-text-primary font-mono leading-relaxed">
          {tips[level] || tips[1]}
        </div>
      )}
    </div>
  );
}

export default function Level1_Excepciones({ examData, onComplete }) {
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const handleAnswer = (qId, value) => {
    setAnswers(prev => ({ ...prev, [qId]: value }));
  };

  const handleSubmit = () => {
    let score = 0;
    examData.questions.forEach(q => {
      const userAns = answers[q.id] || '';
      if (String(userAns).trim().toUpperCase() === String(q.correct).trim().toUpperCase()) {
        score += 0.5;
      }
    });
    setSubmitted(true);
    onComplete(score);
  };

  return (
    <div>
      <div className="mb-4">
        <h2 className="text-lg md:text-xl font-bold text-accent-green font-mono">
          {examData.title}
        </h2>
        <p className="text-text-muted text-sm mt-1">{examData.context}</p>
        {examData.year && (
          <span className="inline-block mt-1 px-2 py-0.5 bg-accent-amber/10 text-accent-amber text-xs font-mono rounded">
            Examen {examData.year}
          </span>
        )}
      </div>

      {examData.code && (
        <pre className="bg-bg-surface-2 border border-accent-green/10 rounded-lg p-3 md:p-4 text-xs md:text-sm text-accent-green overflow-x-auto mb-4">
          {examData.code}
        </pre>
      )}

      <RepasoBanner level={1} />

      <div className="space-y-4">
        {examData.questions.map((q, i) => (
          <QuestionCard
            key={q.id}
            question={q}
            index={i}
            submitted={submitted}
            userAnswer={answers[q.id] || ''}
            onAnswer={handleAnswer}
          />
        ))}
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
