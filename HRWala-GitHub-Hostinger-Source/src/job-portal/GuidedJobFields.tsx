import {
  Children,
  Fragment,
  isValidElement,
  useEffect,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";
import "./guided-job-fields.css";
function fieldTitle(node: ReactNode): string {
  if (typeof node === "string") return node;
  if (!isValidElement<{ children?: ReactNode; label?: string; "data-guided-title"?: string }>(node))
    return "";
  if (node.props["data-guided-title"]) return node.props["data-guided-title"];
  if (node.props.label) return node.props.label;
  return Children.toArray(node.props.children).map(fieldTitle).find(Boolean) || "";
}
export default function GuidedJobFields({
  children,
  complete,
  onReady,
  after,
}: {
  children: ReactNode;
  complete: boolean;
  onReady: (ready: boolean) => void;
  after?: ReactNode;
}) {
  const fields = Children.toArray(children).filter(isValidElement) as ReactElement<{
    className?: string;
    children?: ReactNode;
  }>[];
  const last = fields.length - 1;
  const [index, setIndex] = useState(complete ? last : 0);
  const stage = useRef<HTMLDivElement>(null);
  const ready = index >= last || complete;
  useEffect(() => {
    onReady(ready);
  }, [ready, onReady]);
  useEffect(() => {
    if (ready) return;
    const id = window.setTimeout(
      () =>
        stage.current
          ?.querySelector<HTMLElement>(
            'input:not([type="hidden"]),select,button[role="combobox"],button',
          )
          ?.focus(),
      180,
    );
    return () => window.clearTimeout(id);
  }, [index, ready]);
  function next() {
    const active = document.activeElement;
    if (
      active instanceof HTMLInputElement &&
      (active.dataset.tagEntry || active.name === "benefitEntry") &&
      active.value.trim()
    ) {
      active.blur();
    }
    const controls = stage.current?.querySelectorAll<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >("input,select,textarea");
    for (const control of controls || []) if (!control.reportValidity()) return;
    if (stage.current?.querySelector('[aria-invalid="true"]')) return;
    setIndex((current) => Math.min(last, current + 1));
  }
  const completed = ready ? fields : fields.slice(0, index);
  return (
    <>
      {completed.length > 0 && (
        <div className="ejp-grid ejp-completed-fields">
          {completed.map((field, i) => (
            <Fragment key={i}>
              {ready && i === last && after}
              <div
                className={`ejp-guided-completed ${field.props.className?.includes("ejp-span-full") ? "ejp-span-full" : field.props.className?.includes("ejp-span-2") ? "ejp-span-2" : ""}`}
              >
                {field}
              </div>
            </Fragment>
          ))}
        </div>
      )}
      {!ready && (
        <div
          className="ejp-guided-stage"
          ref={stage}
          key={index}
          onKeyDown={(event) => {
            if (
              event.key === "Enter" &&
              event.target instanceof HTMLInputElement &&
              event.target.name !== "benefitEntry" &&
              (!event.target.dataset.tagEntry || !event.target.value.trim()) &&
              event.target.getAttribute("role") !== "combobox" &&
              !event.target.closest(".searchable-select") &&
              !event.target.closest(".theme-date-picker")
            ) {
              event.preventDefault();
              next();
            }
          }}
        >
          <p className="ejp-guided-progress">
            Step {index + 1} of {last}
          </p>
          <h3>{index === 0 ? "Enter Job Title" : `Enter ${fieldTitle(fields[index])}`}</h3>
          <div className="ejp-guided-input">{fields[index]}</div>
          <div className="ejp-guided-actions">
            {index > 0 && (
              <button
                type="button"
                className="ejp-guided-back"
                onClick={() => setIndex((i) => i - 1)}
              >
                Back
              </button>
            )}
            <button type="button" className="ejp-primary-btn" onClick={next}>
              Done
            </button>
          </div>
        </div>
      )}
    </>
  );
}
