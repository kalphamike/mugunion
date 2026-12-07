import { useEffect, useRef, useState } from 'react';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/** 0 when the element enters from the bottom, 1 when it exits past the top. */
function viewportProgress(element) {
  const rect = element.getBoundingClientRect();
  const vh = window.innerHeight || document.documentElement.clientHeight || 0;
  if (!vh || !rect.height) return 0;
  return clamp((vh - rect.top) / (vh + rect.height), 0, 1);
}

/** Shared rAF-throttled scroll/resize listener. Never mutates layout. */
function useRafScroll(callback, enabled) {
  const callbackRef = useRef(callback);
  const frameRef = useRef(0);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return undefined;

    const run = () => {
      frameRef.current = 0;
      callbackRef.current();
    };
    const onScroll = () => {
      if (!frameRef.current) {
        frameRef.current = window.requestAnimationFrame(run);
      }
    };

    callbackRef.current();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frameRef.current) window.cancelAnimationFrame(frameRef.current);
      frameRef.current = 0;
    };
  }, [enabled]);
}

/**
 * Passive scroll readout. `progress` is a plain number (0..1) and does not
 * mutate the DOM, so it is safe to consume under reduced motion.
 */
export function useScrollProgress(ref) {
  const [progress, setProgress] = useState(0);

  useRafScroll(() => {
    const element = ref && ref.current;
    if (!element) return;
    const next = viewportProgress(element);
    setProgress((previous) =>
      Math.abs(previous - next) >= 0.001 ? next : previous
    );
  }, true);

  return { progress };
}
