import { createGesture, Gesture } from '@ionic/react';
import { RefObject, useEffect, useRef } from 'react';

/**
 * Gesto 4 · Long-press (mantener presionado).
 *
 * Se crea con createGesture() de Ionic:
 *  - threshold: 0 → onStart se dispara apenas el dedo toca (no espera movimiento).
 *  - onStart arranca un temporizador de 500 ms.
 *  - onMove cancela si el dedo se mueve más de 10 px (eso es un scroll o un swipe, no un long-press).
 *  - onEnd cancela si el dedo se levanta antes de tiempo (eso fue un tap).
 *  - gesture.enable(true) activa el gesto; sin eso, el gesto existe pero no escucha.
 *
 * Diferencia con el swipe: el swipe se reconoce por desplazamiento y dirección;
 * el long-press, por tiempo con el dedo quieto.
 */
export function useLongPress(
  ref: RefObject<HTMLElement>,
  onLongPress: () => void,
  options: { delay?: number; tolerance?: number } = {}
) {
  const { delay = 500, tolerance = 10 } = options;
  const timer = useRef<number | undefined>(undefined);
  const fired = useRef(false);
  const callback = useRef(onLongPress);
  callback.current = onLongPress;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const cancel = () => {
      window.clearTimeout(timer.current);
      el.classList.remove('qm-pressing');
    };

    const gesture: Gesture = createGesture({
      el,
      gestureName: 'long-press',
      threshold: 0,
      onStart: () => {
        fired.current = false;
        el.classList.add('qm-pressing');
        timer.current = window.setTimeout(() => {
          fired.current = true;
          el.classList.remove('qm-pressing');
          navigator.vibrate?.(15); // respuesta háptica en Android
          callback.current();
        }, delay);
      },
      onMove: (detail) => {
        if (Math.abs(detail.deltaX) > tolerance || Math.abs(detail.deltaY) > tolerance) cancel();
      },
      onEnd: cancel,
    });

    gesture.enable(true);

    // Si hubo long-press, evitamos que el "click" final abra otra cosa
    const swallowClick = (ev: Event) => {
      if (fired.current) {
        ev.preventDefault();
        ev.stopPropagation();
        fired.current = false;
      }
    };
    const preventMenu = (ev: Event) => ev.preventDefault();
    el.addEventListener('click', swallowClick, true);
    el.addEventListener('contextmenu', preventMenu);

    return () => {
      cancel();
      gesture.destroy();
      el.removeEventListener('click', swallowClick, true);
      el.removeEventListener('contextmenu', preventMenu);
    };
  }, [ref, delay, tolerance]);
}
