import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

// Current time that re-renders every `intervalMs` (default 30 s) and when the
// app returns to the foreground. Used by countdowns and health decay displays.
export default function useNow(intervalMs = 30000) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') setNow(Date.now());
    });
    return () => {
      clearInterval(id);
      sub?.remove?.();
    };
  }, [intervalMs]);

  return now;
}
