import { useEffect, useRef, useState } from 'react';
import useReducedMotion from './useReducedMotion';

const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

// Animates a number from its previous value to `target`.
// JS-driven (requestAnimationFrame) so it works with any Text component.
export default function useCountUp(target, { duration = 900, delay = 0 } = {}) {
  const reduced = useReducedMotion();
  const [value, setValue] = useState(reduced ? target : 0);
  const fromRef = useRef(0);

  useEffect(() => {
    if (reduced || !Number.isFinite(target)) {
      setValue(target);
      fromRef.current = target;
      return undefined;
    }
    let frame;
    let start;
    const from = fromRef.current;
    const timer = setTimeout(() => {
      const step = (ts) => {
        if (start === undefined) start = ts;
        const t = Math.min((ts - start) / duration, 1);
        const next = from + (target - from) * easeOutCubic(t);
        setValue(next);
        if (t < 1) frame = requestAnimationFrame(step);
        else fromRef.current = target;
      };
      frame = requestAnimationFrame(step);
    }, delay);
    return () => {
      clearTimeout(timer);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [target, duration, delay, reduced]);

  return value;
}
