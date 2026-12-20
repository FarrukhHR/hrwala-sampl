import { useEffect, useRef, type CSSProperties } from "react";
import "./application-celebration.css";

export default function ApplicationCelebration({ onComplete }: { onComplete: () => void }) {
  const complete = useRef(onComplete);
  complete.current = onComplete;
  const overlay = useRef<HTMLDivElement>(null);
  useEffect(() => {
    overlay.current?.focus({ preventScroll: true });
    const timer = window.setTimeout(() => complete.current(), 2800);
    return () => window.clearTimeout(timer);
  }, []);
  return (
    <div
      className="application-celebration"
      ref={overlay}
      tabIndex={-1}
      aria-label="Application submitted successfully"
    >
      <div className="application-confetti" aria-hidden="true">
        {Array.from({ length: 32 }, (_, index) => {
          const angle = (index * Math.PI * 2) / 32;
          const radius = 120 + (index % 4) * 28;
          return (
            <i
              key={index}
              style={
                {
                  "--x": `${Math.cos(angle) * radius}px`,
                  "--y": `${Math.sin(angle) * radius}px`,
                  "--rotation": `${index * 47}deg`,
                  "--delay": `${(index % 4) * 45}ms`,
                  "--color": ["#0144ab", "#f6ac04", "#16a36b", "#76a9ef"][index % 4],
                } as CSSProperties
              }
            />
          );
        })}
      </div>
      <div className="application-confirmed" role="status" aria-live="polite">
        <svg viewBox="0 0 100 100" fill="none" aria-hidden="true">
          <circle className="application-confirmed-fill" cx="50" cy="50" r="44" />
          <circle className="application-confirmed-ring" cx="50" cy="50" r="44" />
          <path className="application-confirmed-tick" d="m29 50 14 14 28-29" />
        </svg>
        <p>Applied successfully</p>
      </div>
    </div>
  );
}
