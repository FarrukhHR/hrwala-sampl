import { Children, useEffect, useRef, useState, type ReactNode } from "react";
const questions = [
  "What role are you hiring for?",
  "How much experience is needed?",
  "What education is required?",
  "What benefits will you offer?",
  "What is the monthly salary range?",
  "What is the job level?",
  "Are any certifications needed?",
  "Which skills matter most?",
  "Which tools will they use?",
  "In which country is this role?",
  "Where will they work?",
  "Which industry is this in?",
  "What type of job is this?",
  "Who will they report to?",
  "How many people are you hiring?",
  "Is there an age requirement?",
  "When do applications close?",
  "Tell candidates about the role",
];
export default function ProgressiveJobFields({
  children,
  expanded,
  onComplete,
}: {
  children: ReactNode;
  expanded: boolean;
  onComplete: () => void;
}) {
  const currentField = useRef<HTMLDivElement>(null);
  const fields = Children.toArray(children);
  const [current, setCurrent] = useState(0);
  const done = expanded || current >= fields.length;
  useEffect(() => {
    if (current > 0 && !done)
      currentField.current?.scrollIntoView({
        block: "nearest",
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      });
  }, [current, done]);
  return (
    <div className={`ejp-grid${done ? "" : " is-progressive"}`}>
      {fields.slice(0, done ? fields.length : current).map((field, index) => (
        <div className="ejp-settled-field" key={index}>
          {field}
        </div>
      ))}
      {!done && (
        <div ref={currentField} className="ejp-current-field">
          <span className="ejp-step-count">
            FIELD {current + 1} OF {fields.length}
          </span>
          <h3>{questions[current] || "Add the next detail"}</h3>
          <div className="ejp-current-control">{fields[current]}</div>
          <button
            className="ejp-next-field"
            type="button"
            onClick={(event) => {
              const controls = event.currentTarget.parentElement?.querySelectorAll<
                HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
              >('input:not([type="hidden"]),select,textarea');
              for (const input of controls || []) if (!input.reportValidity()) return;
              const next = current + 1;
              setCurrent(next);
              if (next >= fields.length) onComplete();
            }}
          >
            {" "}
            {current === fields.length - 1 ? "Finish details" : "Add detail"}{" "}
            <span aria-hidden="true">&#43;</span>
          </button>
          {current > 0 && (
            <button
              type="button"
              className="ejp-outline-btn"
              onClick={() => setCurrent((value) => Math.max(0, value - 1))}
            >
              Previous field
            </button>
          )}
        </div>
      )}
    </div>
  );
}
