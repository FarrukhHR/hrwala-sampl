import { useEffect, useRef, useState } from "react";
import "./theme-date-picker.css";

type Props = { name: string; value: string; onChange: (value: string) => void; label: string; min?: string; max?: string; required?: boolean; monthOnly?: boolean };
const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const iso = (year: number, month: number, day = 1) => `${year}-${String(month + 1).padStart(2,"0")}-${String(day).padStart(2,"0")}`;
export default function ThemeDatePicker({ name, value, onChange, label, min, max, required = false, monthOnly = false }: Props) {
  const now = new Date();
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({ left: 20, top: 100 });
  const [view, setView] = useState(() => ({ year: Number(value.slice(0,4)) || now.getFullYear(), month: value ? Number(value.slice(5,7)) - 1 : now.getMonth() }));
  const root = useRef<HTMLSpanElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLSpanElement>(null);
  const startYear = min ? Number(min.slice(0,4)) : 1900;
  const endYear = max ? Number(max.slice(0,4)) : now.getFullYear() + 20;
  const allowed = (date: string) => (!min || date >= min.slice(0,date.length)) && (!max || date <= max.slice(0,date.length));
  useEffect(() => {
    if (!open) return;
    panel.current?.querySelector<HTMLSelectElement>("select")?.focus();
    const outside = (event: PointerEvent) => { if (!root.current?.contains(event.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  const show = () => {
    const rect = root.current?.getBoundingClientRect();
    if (rect) setPosition({ left: Math.max(12, Math.min(rect.right - 300, window.innerWidth - 312)), top: Math.max(12, Math.min(rect.bottom + 7, window.innerHeight - 360)) });
    setView({ year: Math.min(endYear, Math.max(startYear, Number(value.slice(0,4)) || now.getFullYear())), month: value ? Number(value.slice(5,7)) - 1 : now.getMonth() });
    setOpen(true);
  };
  const choose = (next: string) => { onChange(next); setOpen(false); trigger.current?.focus(); };
  const shift = (amount: number) => { const next = new Date(view.year, view.month + amount, 1); setView({ year: next.getFullYear(), month: next.getMonth() }); };
  const firstDay = new Date(view.year, view.month, 1).getDay();
  const days = new Date(view.year, view.month + 1, 0).getDate();
  return <span className="hr-date-picker" ref={root} onKeyDown={event => {
    if (event.key === "Escape") { event.preventDefault(); setOpen(false); trigger.current?.focus(); }
    if (event.key === "Tab" && open) requestAnimationFrame(() => { if (!root.current?.contains(document.activeElement)) setOpen(false); });
  }}>
    <input className="hr-date-value" type={monthOnly ? "month" : "date"} name={name} aria-label={label} value={value} min={min} max={max} required={required}
      onClick={event => { event.preventDefault(); show(); }} onKeyDown={event => { if (event.key === " " || (event.altKey && event.key === "ArrowDown")) { event.preventDefault(); show(); } }} onChange={event => onChange(event.target.value)} />
    <button className="hr-date-open" ref={trigger} type="button" aria-label={`Open ${label} calendar`} aria-expanded={open} aria-haspopup="dialog" onClick={() => {
      if (open) setOpen(false); else show();
    }}><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 11h18"/></svg></button>
    {open && <span className="hr-date-panel" style={{ left: position.left, top: position.top }} ref={panel} role="dialog" aria-label={`Choose ${label}`}>
      <span className="hr-date-header">
        <button type="button" aria-label="Previous month" disabled={view.year === startYear && view.month === 0} onClick={() => shift(-1)}>&lsaquo;</button>
        <select aria-label="Month" value={view.month} onChange={event => setView({ ...view, month: Number(event.target.value) })}>{months.map((month,index) => <option key={month} value={index}>{month}</option>)}</select>
        <select aria-label="Year" value={view.year} onChange={event => setView({ ...view, year: Number(event.target.value) })}>{Array.from({ length: endYear-startYear+1 }, (_,i) => startYear+i).map(year => <option key={year} value={year}>{year}</option>)}</select>
        <button type="button" aria-label="Next month" disabled={view.year === endYear && view.month === 11} onClick={() => shift(1)}>&rsaquo;</button>
      </span>
      {monthOnly ? <span className="hr-date-months">{months.map((month,index) => {
        const date = iso(view.year,index).slice(0,7);
        return <button key={month} type="button" disabled={!allowed(date)} aria-pressed={date === value} onClick={() => choose(date)}>{month.slice(0,3)}</button>;
      })}</span> : <span className="hr-date-days">
        {["Su","Mo","Tu","We","Th","Fr","Sa"].map(day => <span className="hr-date-weekday" key={day}>{day}</span>)}
        {Array.from({length:firstDay},(_,i) => <span key={`blank-${i}`} />)}
        {Array.from({length:days},(_,i) => i+1).map(day => {
          const date = iso(view.year,view.month,day);
          return <button key={day} type="button" disabled={!allowed(date)} aria-label={`${day} ${months[view.month]} ${view.year}`} aria-pressed={date === value} aria-current={date === iso(now.getFullYear(),now.getMonth(),now.getDate()) ? "date" : undefined} onClick={() => choose(date)}>{day}</button>;
        })}
      </span>}
      <span className="hr-date-footer">
        <button type="button" disabled={!allowed(iso(now.getFullYear(),now.getMonth(),now.getDate()).slice(0,monthOnly ? 7 : 10))} onClick={() => choose(iso(now.getFullYear(),now.getMonth(),now.getDate()).slice(0,monthOnly ? 7 : 10))}>{monthOnly ? "This month" : "Today"}</button>
        {!required && <button type="button" onClick={() => choose("")}>Clear</button>}
        <button type="button" onClick={() => { setOpen(false); trigger.current?.focus(); }}>Close</button>
      </span>
    </span>}
  </span>;
}
