import { useEffect, useRef, useState } from 'react';

/**
 * Gesto 3 · Pinch / zoom sobre una imagen.
 *
 * - Dos dedos: se mide la distancia entre ellos; la escala nueva es
 *   escalaInicial × (distanciaActual / distanciaInicial). El zoom se centra en el punto medio de los dedos.
 * - Un dedo con zoom activo: arrastra (pan) para recorrer la imagen.
 * - Doble toque: vuelve al tamaño original.
 * - En Mac, el pinch del trackpad llega como "wheel" con ctrlKey; también se soporta.
 *
 * Se usa Pointer Events (funcionan con dedo, mouse y lápiz) y touch-action: none
 * para que el navegador no haga su propio zoom de página.
 */
const MIN = 1;
const MAX = 4;

interface Props {
  src: string;
  alt: string;
}

const PinchZoom: React.FC<Props> = ({ src, alt }) => {
  const box = useRef<HTMLDivElement>(null);
  const [t, setT] = useState({ scale: 1, x: 0, y: 0 });
  const state = useRef({ scale: 1, x: 0, y: 0 });
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ dist: number; scale: number; midX: number; midY: number; x: number; y: number } | null>(null);
  const pan = useRef<{ startX: number; startY: number; x: number; y: number } | null>(null);
  const lastTap = useRef(0);

  const apply = (scale: number, x: number, y: number) => {
    const el = box.current;
    if (!el) return;
    const s = Math.min(MAX, Math.max(MIN, scale));
    // Limita el desplazamiento para no sacar la imagen del visor
    const w = el.clientWidth;
    const h = el.clientHeight;
    const nx = Math.min(0, Math.max(w - w * s, x));
    const ny = Math.min(0, Math.max(h - h * s, y));
    state.current = { scale: s, x: s === 1 ? 0 : nx, y: s === 1 ? 0 : ny };
    setT(state.current);
  };

  const local = (clientX: number, clientY: number) => {
    const r = box.current!.getBoundingClientRect();
    return { x: clientX - r.left, y: clientY - r.top };
  };

  const zoomAt = (newScale: number, px: number, py: number, base = state.current) => {
    const s = Math.min(MAX, Math.max(MIN, newScale));
    // Mantiene fijo el punto (px, py) bajo los dedos
    const x = px - ((px - base.x) * s) / base.scale;
    const y = py - ((py - base.y) * s) / base.scale;
    apply(s, x, y);
  };

  useEffect(() => {
    const el = box.current;
    if (!el) return;

    const onDown = (e: PointerEvent) => {
      el.setPointerCapture(e.pointerId);
      const p = local(e.clientX, e.clientY);
      pointers.current.set(e.pointerId, p);

      if (pointers.current.size === 2) {
        const [a, b] = [...pointers.current.values()];
        pinch.current = {
          dist: Math.hypot(a.x - b.x, a.y - b.y),
          scale: state.current.scale,
          midX: (a.x + b.x) / 2,
          midY: (a.y + b.y) / 2,
          x: state.current.x,
          y: state.current.y,
        };
        pan.current = null;
      } else if (pointers.current.size === 1) {
        const now = Date.now();
        if (now - lastTap.current < 300) {
          apply(1, 0, 0); // doble toque: restablecer
          lastTap.current = 0;
          return;
        }
        lastTap.current = now;
        pan.current = { startX: p.x, startY: p.y, x: state.current.x, y: state.current.y };
      }
    };

    const onMove = (e: PointerEvent) => {
      if (!pointers.current.has(e.pointerId)) return;
      const p = local(e.clientX, e.clientY);
      pointers.current.set(e.pointerId, p);

      if (pinch.current && pointers.current.size >= 2) {
        const [a, b] = [...pointers.current.values()];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        const ratio = dist / pinch.current.dist;
        const { midX, midY, scale, x, y } = pinch.current;
        zoomAt(scale * ratio, midX, midY, { scale, x, y });
      } else if (pan.current && state.current.scale > 1) {
        apply(
          state.current.scale,
          pan.current.x + (p.x - pan.current.startX),
          pan.current.y + (p.y - pan.current.startY)
        );
      }
    };

    const onUp = (e: PointerEvent) => {
      pointers.current.delete(e.pointerId);
      if (pointers.current.size < 2) pinch.current = null;
      if (pointers.current.size === 1) {
        const [p] = [...pointers.current.values()];
        pan.current = { startX: p.x, startY: p.y, x: state.current.x, y: state.current.y };
      }
      if (pointers.current.size === 0) pan.current = null;
    };

    // Pinch del trackpad (Mac) y Ctrl + rueda
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      const p = local(e.clientX, e.clientY);
      zoomAt(state.current.scale * Math.exp(-e.deltaY / 100), p.x, p.y);
    };

    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
      el.removeEventListener('wheel', onWheel);
    };
  }, []);

  return (
    <div ref={box} className="qm-zoom" aria-label="Vista previa con zoom">
      <img
        src={src}
        alt={alt}
        draggable={false}
        style={{ transform: `translate(${t.x}px, ${t.y}px) scale(${t.scale})` }}
      />
      {t.scale > 1 ? (
        <span className="qm-zoom-badge">{Math.round(t.scale * 100)}%</span>
      ) : (
        <span className="qm-zoom-hint">Pellizca para acercar · doble toque para restablecer</span>
      )}
    </div>
  );
};

export default PinchZoom;
