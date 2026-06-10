import { useState, useMemo } from 'react';

function RegisterVisualizer({ values }) {
  const bits = useMemo(() => {
    const b = new Array(32).fill('0');

    const ba = (values.BA || '').replace(/^0x/i, '').padStart(5, '0');
    const baNum = parseInt(ba, 16) || 0;
    for (let i = 0; i < 20; i++) {
      b[31 - 12 - i] = (baNum >> (19 - i)) & 1 ? '1' : '0';
    }

    const bw = (values.BW || '00').padStart(2, '0');
    b[31 - 9] = bw[0] || '0';
    b[31 - 8] = bw[1] || '0';

    b[31 - 7] = '0';
    b[31 - 6] = '0';
    b[31 - 5] = '0';

    const tm = (values.TM || '000').padStart(3, '0');
    b[31 - 4] = tm[0] || '0';
    b[31 - 3] = tm[1] || '0';
    b[31 - 2] = tm[2] || '0';

    b[31 - 1] = values.CTM || '0';
    b[31 - 0] = values.E || '0';

    return b;
  }, [values]);

  const fields = [
    { name: 'BA', start: 12, end: 31, color: 'bg-accent-green/30 border-accent-green/50' },
    { name: 'Rsv', start: 10, end: 11, color: 'bg-text-muted/20 border-text-muted/30' },
    { name: 'BW', start: 8, end: 9, color: 'bg-accent-blue/30 border-accent-blue/50' },
    { name: 'Rsv', start: 5, end: 7, color: 'bg-text-muted/20 border-text-muted/30' },
    { name: 'TM', start: 2, end: 4, color: 'bg-accent-amber/30 border-accent-amber/50' },
    { name: 'CTM', start: 1, end: 1, color: 'bg-correct/30 border-correct/50' },
    { name: 'E', start: 0, end: 0, color: 'bg-wrong/30 border-wrong/50' },
  ];

  return (
    <div className="bg-bg-surface-2 rounded-lg p-3 mb-4 overflow-x-auto">
      <div className="text-text-muted text-xs font-mono mb-2 text-center">CSBR — Registro de 32 bits</div>
      <div className="flex justify-center">
        <div className="inline-flex flex-wrap gap-0">
          {fields.map(field => (
            <div key={`${field.name}-${field.start}`} className={`border ${field.color} rounded-sm px-1 py-0.5`}>
              <div className="text-[8px] text-text-muted text-center font-mono">{field.name}</div>
              <div className="flex gap-0">
                {Array.from({ length: field.end - field.start + 1 }, (_, i) => {
                  const bitPos = field.end - i;
                  return (
                    <div key={bitPos} className="w-4 text-center">
                      <div className="text-[7px] text-text-muted font-mono">{bitPos}</div>
                      <div className="text-[10px] font-mono text-text-primary">{bits[31 - bitPos]}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Level3_Mapa({ examData, onComplete }) {
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [showRepaso, setShowRepaso] = useState(false);

  const [regValues, setRegValues] = useState({
    BA: '', BW: '00', TM: '000', CTM: '0', E: '0'
  });

  const handleAnswer = (qId, value) => {
    setAnswers(prev => ({ ...prev, [qId]: value }));
  };

  const handleRegChange = (field, value) => {
    setRegValues(prev => ({ ...prev, [field]: value }));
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

      {examData.given && (
        <div className="bg-bg-surface border border-accent-green/10 rounded-lg p-3 mb-4">
          <h3 className="text-xs text-accent-amber font-mono mb-2">Datos del problema:</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-xs font-mono">
            {Object.entries(examData.given).map(([k, v]) => (
              <div key={k}>
                <span className="text-text-muted">{k}: </span>
                <span className="text-accent-green">{String(v)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mb-4">
        <button
          onClick={() => setShowRepaso(!showRepaso)}
          className="text-accent-blue text-xs hover:underline cursor-pointer"
        >
          {showRepaso ? '▼' : '▶'} ¿Necesitas un repaso?
        </button>
        {showRepaso && (
          <div className="mt-2 p-3 bg-accent-blue/10 border border-accent-blue/20 rounded-lg text-xs text-text-primary font-mono leading-relaxed">
            BA = DI[31:12] (20 bits). BAM: bits a 0 = log2(tamaño). bits a 1 = 32 - log2(tamaño).
            BW: 00=32b, 01=8b, 10=16b. TM: 001=DU, 101=DS, 100=PU, 110=PS.
            CTM=0 ignora TM. E=1 activa el CS. RAMBAR/MBAR usan BA[31:16].
          </div>
        )}
      </div>

      {/* Interactive register editor */}
      <div className="bg-bg-surface border border-accent-green/10 rounded-lg p-3 md:p-4 mb-4">
        <h3 className="text-sm font-bold text-accent-amber mb-3 font-mono">
          Editor de registro CSBR (interactivo)
        </h3>
        <RegisterVisualizer values={regValues} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <label className="text-text-muted font-mono block mb-1">BA [31-12] (hex)</label>
            <input
              type="text"
              value={regValues.BA}
              onChange={e => handleRegChange('BA', e.target.value)}
              placeholder="00000"
              className="w-full px-2 py-2 bg-bg-surface-2 border border-accent-green/20 rounded font-mono text-text-primary outline-none focus:border-accent-green/50 min-h-[44px]"
            />
          </div>
          <div>
            <label className="text-text-muted font-mono block mb-1">BW [9-8]</label>
            <select
              value={regValues.BW}
              onChange={e => handleRegChange('BW', e.target.value)}
              className="w-full px-2 py-2 bg-bg-surface-2 border border-accent-green/20 rounded font-mono text-text-primary outline-none min-h-[44px]"
            >
              <option value="00">00 (32 bits)</option>
              <option value="01">01 (8 bits)</option>
              <option value="10">10 (16 bits)</option>
            </select>
          </div>
          <div>
            <label className="text-text-muted font-mono block mb-1">TM [4-2]</label>
            <select
              value={regValues.TM}
              onChange={e => handleRegChange('TM', e.target.value)}
              className="w-full px-2 py-2 bg-bg-surface-2 border border-accent-green/20 rounded font-mono text-text-primary outline-none min-h-[44px]"
            >
              <option value="000">000 (todos)</option>
              <option value="001">001 (DU)</option>
              <option value="101">101 (DS)</option>
              <option value="100">100 (PU)</option>
              <option value="110">110 (PS)</option>
            </select>
          </div>
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="text-text-muted font-mono block mb-1">CTM [1]</label>
              <button
                onClick={() => handleRegChange('CTM', regValues.CTM === '1' ? '0' : '1')}
                className={`w-full px-2 py-2 rounded font-mono min-h-[44px] border cursor-pointer transition-colors ${
                  regValues.CTM === '1'
                    ? 'bg-correct/20 border-correct text-correct'
                    : 'bg-bg-surface-2 border-accent-green/20 text-text-muted'
                }`}
              >
                {regValues.CTM}
              </button>
            </div>
            <div className="flex-1">
              <label className="text-text-muted font-mono block mb-1">E [0]</label>
              <button
                onClick={() => handleRegChange('E', regValues.E === '1' ? '0' : '1')}
                className={`w-full px-2 py-2 rounded font-mono min-h-[44px] border cursor-pointer transition-colors ${
                  regValues.E === '1'
                    ? 'bg-correct/20 border-correct text-correct'
                    : 'bg-bg-surface-2 border-accent-green/20 text-text-muted'
                }`}
              >
                {regValues.E}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Questions */}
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

              {(q.type === 'number_input') && (
                <div className="ml-5">
                  <input
                    type="number"
                    value={answers[q.id] || ''}
                    onChange={e => !submitted && handleAnswer(q.id, e.target.value)}
                    disabled={submitted}
                    placeholder="Introduce un número..."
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

              {q.type === 'hex_input' && (
                <div className="ml-5">
                  <div className="flex items-center gap-1">
                    <span className="text-text-muted font-mono text-sm">0x</span>
                    <input
                      type="text"
                      value={answers[q.id] || ''}
                      onChange={e => !submitted && handleAnswer(q.id, e.target.value.toUpperCase())}
                      disabled={submitted}
                      placeholder="Valor hexadecimal..."
                      className={`w-full md:w-48 px-3 py-2.5 rounded-md font-mono text-sm min-h-[44px] bg-bg-surface-2 border outline-none disabled:opacity-70 uppercase ${
                        submitted
                          ? isCorrect ? 'border-correct text-correct' : 'border-wrong text-wrong'
                          : 'border-accent-green/20 text-text-primary focus:border-accent-green/50'
                      }`}
                    />
                  </div>
                  {submitted && !isCorrect && (
                    <div className="mt-1 text-correct text-xs font-mono">Respuesta correcta: {q.correct}</div>
                  )}
                </div>
              )}

              {submitted && !isCorrect && q.explanation && (
                <details className="mt-3 ml-5">
                  <summary className="text-accent-amber text-xs cursor-pointer">Explicación</summary>
                  <p className="mt-2 text-text-muted text-xs p-2 bg-bg-surface-2 rounded">{q.explanation}</p>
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
