import { useMemo } from 'react';
import { useDragConnect } from '../hooks/useDragConnect';

const PIN_RADIUS = 12;
const HIT_RADIUS = 22;
const LEFT_X = 60;
const RIGHT_X = 540;
const SVG_WIDTH = 600;
const Y_START = 40;
const Y_GAP = 50;

function getPinPositions(pins, x, startY = Y_START, gap = Y_GAP) {
  return pins.map((pin, i) => ({
    ...pin,
    cx: x,
    cy: startY + i * gap,
  }));
}

export default function ConnectionCanvas({
  sourcePins,
  targetPins,
  correctConnections,
  submitted,
  validation,
  onConnectionsChange,
}) {
  const { connections, dragging, svgRef, startDrag, updateDrag, endDrag, cancelDrag, clearAll } =
    useDragConnect();

  const leftGap = Math.max(40, Math.min(55, 350 / sourcePins.length));
  const rightGap = Math.max(40, Math.min(55, 350 / targetPins.length));
  const svgHeight = Math.max(
    Y_START + sourcePins.length * leftGap + 20,
    Y_START + targetPins.length * rightGap + 20
  );

  const leftPins = useMemo(
    () => getPinPositions(sourcePins, LEFT_X, Y_START, leftGap),
    [sourcePins, leftGap]
  );
  const rightPins = useMemo(
    () => getPinPositions(targetPins, RIGHT_X, Y_START, rightGap),
    [targetPins, rightGap]
  );

  const getPos = (id, side) => {
    const list = side === 'source' ? leftPins : rightPins;
    const pin = list.find(p => p.id === id);
    return pin ? { x: pin.cx, y: pin.cy } : { x: 0, y: 0 };
  };

  const isConnectionCorrect = (sourceId, targetId) => {
    return correctConnections.some(c => c.source === sourceId && c.target === targetId);
  };

  const handlePointerDown = (pin, e) => {
    e.preventDefault();
    startDrag(pin.id, e.clientX, e.clientY, e);
  };

  const handlePointerMove = (e) => {
    e.preventDefault();
    updateDrag(e.clientX, e.clientY);
  };

  const handlePointerUpTarget = (pin, e) => {
    e.preventDefault();
    e.stopPropagation();
    endDrag(pin.id);
    if (onConnectionsChange) {
      setTimeout(() => onConnectionsChange(), 0);
    }
  };

  const handlePointerUpSvg = (e) => {
    if (e.target === svgRef.current || e.target.tagName === 'rect') {
      cancelDrag();
    }
  };

  return (
    <div className="w-full overflow-x-auto">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${SVG_WIDTH} ${svgHeight}`}
        preserveAspectRatio="xMidYMid meet"
        className="w-full max-w-2xl mx-auto"
        style={{ touchAction: 'none', minHeight: '300px' }}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUpSvg}
      >
        <rect width={SVG_WIDTH} height={svgHeight} fill="transparent" />

        {/* Column headers */}
        <text x={LEFT_X} y={18} textAnchor="middle" fill="#64748B" fontSize="10" fontFamily="Inter">
          MCF5272
        </text>
        <text x={RIGHT_X} y={18} textAnchor="middle" fill="#64748B" fontSize="10" fontFamily="Inter">
          Memoria / Decoder
        </text>

        {/* Existing connections */}
        {connections.map((conn, i) => {
          const from = getPos(conn.sourceId, 'source');
          const to = getPos(conn.targetId, 'target');
          const correct = submitted ? isConnectionCorrect(conn.sourceId, conn.targetId) : null;
          const color = submitted
            ? correct ? '#22C55E' : '#EF4444'
            : '#60A5FA';

          return (
            <g key={`conn-${i}`}>
              <line
                x1={from.x + PIN_RADIUS}
                y1={from.y}
                x2={to.x - PIN_RADIUS}
                y2={to.y}
                stroke={color}
                strokeWidth="2"
                opacity="0.8"
              />
              {!submitted && (
                <circle
                  cx={(from.x + to.x) / 2}
                  cy={(from.y + to.y) / 2}
                  r="8"
                  fill="#EF4444"
                  opacity="0"
                  className="cursor-pointer hover:opacity-70"
                  onClick={() => {
                    const { removeConnection } = connections;
                  }}
                />
              )}
            </g>
          );
        })}

        {/* Ghost wire while dragging */}
        {dragging && (() => {
          const from = getPos(dragging.sourceId, 'source');
          return (
            <line
              x1={from.x + PIN_RADIUS}
              y1={from.y}
              x2={dragging.currentX}
              y2={dragging.currentY}
              stroke="#00FF88"
              strokeWidth="2"
              strokeDasharray="6 4"
              opacity="0.6"
            />
          );
        })()}

        {/* Left pins (sources) */}
        {leftPins.map(pin => (
          <g key={pin.id}>
            <circle
              cx={pin.cx}
              cy={pin.cy}
              r={HIT_RADIUS}
              fill="transparent"
              style={{ touchAction: 'none', cursor: 'grab' }}
              onPointerDown={(e) => handlePointerDown(pin, e)}
            />
            <circle
              cx={pin.cx}
              cy={pin.cy}
              r={PIN_RADIUS}
              fill="#1A1D2E"
              stroke={dragging?.sourceId === pin.id ? '#00FF88' : '#94A3B8'}
              strokeWidth="2"
              pointerEvents="none"
            />
            <text
              x={pin.cx + PIN_RADIUS + 6}
              y={pin.cy + 4}
              fill="#E2E8F0"
              fontSize="10"
              fontFamily="'JetBrains Mono', monospace"
              pointerEvents="none"
            >
              {pin.label}
            </text>
          </g>
        ))}

        {/* Right pins (targets) */}
        {rightPins.map(pin => (
          <g key={pin.id}>
            <circle
              cx={pin.cx}
              cy={pin.cy}
              r={HIT_RADIUS}
              fill="transparent"
              style={{ touchAction: 'none', cursor: 'pointer' }}
              onPointerUp={(e) => handlePointerUpTarget(pin, e)}
            />
            <circle
              cx={pin.cx}
              cy={pin.cy}
              r={PIN_RADIUS}
              fill="#1A1D2E"
              stroke={
                submitted
                  ? connections.some(c => c.targetId === pin.id && isConnectionCorrect(c.sourceId, c.targetId))
                    ? '#22C55E'
                    : connections.some(c => c.targetId === pin.id)
                      ? '#EF4444'
                      : '#94A3B8'
                  : '#94A3B8'
              }
              strokeWidth="2"
              pointerEvents="none"
            />
            <text
              x={pin.cx - PIN_RADIUS - 6}
              y={pin.cy + 4}
              fill="#E2E8F0"
              fontSize="10"
              fontFamily="'JetBrains Mono', monospace"
              textAnchor="end"
              pointerEvents="none"
            >
              {pin.label}
            </text>
          </g>
        ))}
      </svg>

      {!submitted && (
        <div className="text-center mt-2">
          <button
            onClick={clearAll}
            className="text-text-muted text-xs hover:text-wrong cursor-pointer"
          >
            Borrar todas las conexiones
          </button>
        </div>
      )}
    </div>
  );
}

export function validateConnections(userConnections, correctConnections) {
  let correct = 0;
  const uniqueCorrect = new Set();
  correctConnections.forEach(c => uniqueCorrect.add(`${c.source}->${c.target}`));

  const results = userConnections.map(conn => {
    const key = `${conn.sourceId}->${conn.targetId}`;
    const isCorrect = uniqueCorrect.has(key);
    if (isCorrect) correct++;
    return { ...conn, isCorrect };
  });

  const totalPossible = uniqueCorrect.size;
  const ptsPerConnection = 2.5 / Math.max(totalPossible, 1);
  const connectionScore = correct * ptsPerConnection;

  return { results, connectionScore: Math.min(connectionScore, 1.5), correct, totalPossible };
}
