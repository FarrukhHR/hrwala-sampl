import { useEffect, useRef, useState } from "react";
export type CardSequence = { top: number; featured: number; candidates: number };
export const CARD_SEQUENCE_GROUPS = ["top", "featured", "candidates"] as const;
/** One clock keeps upper/lower pairs together and spaces the groups two seconds apart. */
export default function useCardSequence(paused: boolean) {
  const [ticks, setTicks] = useState<CardSequence>({ top: 0, featured: 0, candidates: 0 });
  const nextGroup = useRef(0);
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number | undefined;
    let cancelled = false;
    const schedule = (delay: number) => {
      timer = window.setTimeout(() => {
        if (cancelled) return;
        if (!document.hidden && !motion.matches) {
          const key = CARD_SEQUENCE_GROUPS[nextGroup.current];
          setTicks((current) => ({ ...current, [key]: current[key] + 1 }));
          nextGroup.current = (nextGroup.current + 1) % CARD_SEQUENCE_GROUPS.length;
        }
        schedule(2000);
      }, delay);
    };
    if (!paused && !motion.matches) schedule(3000);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [paused]);
  return ticks;
}
