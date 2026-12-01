import { useId, useRef, useState, type ReactNode } from 'react';

type Props = {
  title: string;
  latest: boolean;
  populated: boolean;
  summary: Array<[string, string]>;
  onRemove?: () => void;
  children: ReactNode;
};

export default function ProfileEntry({ title, latest, populated, summary, onRemove, children }: Props) {
  const [editing, setEditing] = useState(false);
  const expanded = latest || editing || !populated;
  const editorId = useId();
  const editor = useRef<HTMLDivElement>(null);
  const editButton = useRef<HTMLButtonElement>(null);

  function edit() {
    setEditing(true);
    requestAnimationFrame(() => editor.current?.querySelector<HTMLElement>('input:not([type=hidden]), select, textarea')?.focus());
  }

  function done() {
    const fields = editor.current?.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('input, select, textarea');
    if (fields && Array.from(fields).some(field => !field.reportValidity())) return;
    setEditing(false);
    requestAnimationFrame(() => editButton.current?.focus());
  }

  return <section className={`dashboard-academic-entry profile-entry-card${expanded ? ' is-editing' : ' is-summary'}`} aria-label={title}>
    <header className="profile-entry-header">
      <div className="profile-entry-label"><span className="profile-entry-dot" aria-hidden="true" /><h4>{title}</h4><span className="profile-entry-state">{expanded ? 'Details' : 'Added'}</span></div>
      <div className="profile-entry-actions">
        {!latest && populated && (expanded
          ? <button className="profile-entry-done" type="button" onClick={done}>Done</button>
          : <button ref={editButton} type="button" aria-expanded={false} aria-controls={editorId} onClick={edit}>
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="m16 3 5 5L9 20l-6 1 1-6L16 3Z M13 6l5 5" /></svg>Edit
            </button>)}
        {onRemove && <button className="profile-entry-remove" type="button" aria-label={`Remove ${title.toLowerCase()}`} onClick={onRemove}>Remove</button>}
      </div>
    </header>
    {expanded ? <div ref={editor} id={editorId} className="profile-entry-editor">{children}</div>
      : <dl className="profile-entry-summary">{summary.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value.trim() || 'Not provided'}</dd></div>)}</dl>}
  </section>;
}
