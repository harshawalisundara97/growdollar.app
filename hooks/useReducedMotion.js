import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

// True when the OS "reduce motion" setting is on. Decorative loops,
// particles and count-ups check this and render a static state instead.
export default function useReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    let mounted = true;
    Promise.resolve(AccessibilityInfo.isReduceMotionEnabled?.())
      .then((value) => mounted && setReduced(!!value))
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener?.('reduceMotionChanged', (value) => setReduced(!!value));
    return () => {
      mounted = false;
      sub?.remove?.();
    };
  }, []);

  return reduced;
}
