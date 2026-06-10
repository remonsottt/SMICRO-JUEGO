import { useState, useCallback, useRef } from 'react';

export function useDragConnect() {
  const [connections, setConnections] = useState([]);
  const [dragging, setDragging] = useState(null);
  const svgRef = useRef(null);

  const getSVGPoint = useCallback((clientX, clientY) => {
    if (!svgRef.current) return { x: clientX, y: clientY };
    const svg = svgRef.current;
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return { x: clientX, y: clientY };
    const svgPt = pt.matrixTransform(ctm.inverse());
    return { x: svgPt.x, y: svgPt.y };
  }, []);

  const startDrag = useCallback((sourceId, clientX, clientY, e) => {
    const pt = getSVGPoint(clientX, clientY);
    setDragging({ sourceId, currentX: pt.x, currentY: pt.y });
    if (e?.currentTarget?.setPointerCapture && e?.pointerId) {
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
    }
  }, [getSVGPoint]);

  const updateDrag = useCallback((clientX, clientY) => {
    if (!dragging) return;
    const pt = getSVGPoint(clientX, clientY);
    setDragging(prev => prev ? { ...prev, currentX: pt.x, currentY: pt.y } : null);
  }, [dragging, getSVGPoint]);

  const endDrag = useCallback((targetId) => {
    if (!dragging) return;
    if (targetId) {
      setConnections(prev => {
        const filtered = prev.filter(
          c => !(c.sourceId === dragging.sourceId && c.targetId === targetId)
        );
        return [...filtered, { sourceId: dragging.sourceId, targetId }];
      });
    }
    setDragging(null);
  }, [dragging]);

  const cancelDrag = useCallback(() => {
    setDragging(null);
  }, []);

  const removeConnection = useCallback((sourceId, targetId) => {
    setConnections(prev =>
      prev.filter(c => !(c.sourceId === sourceId && c.targetId === targetId))
    );
  }, []);

  const clearAll = useCallback(() => {
    setConnections([]);
    setDragging(null);
  }, []);

  return {
    connections,
    dragging,
    svgRef,
    startDrag,
    updateDrag,
    endDrag,
    cancelDrag,
    removeConnection,
    clearAll,
  };
}
