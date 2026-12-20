import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import "./theme-date-picker.css";

type Props = {
  name: string;
  value: string;
  onChange: (value: string) => void;
  label: string;
  min?: string;
  max?: string;
  required?: boolean;
  monthOnly?: boolean;
  yearOnly?: boolean;
  readOnly?: boolean;
};

type PickerMode = "days" | "months" | "years";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

const iso = (year: number, month: number, day = 1) =>
  `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

function todayLocalIso() {
  const now = new Date();
  return iso(now.getFullYear(), now.getMonth(), now.getDate());
}

function addDaysIso(baseIso: string, deltaDays: number): string {
  const [y, m, d] = baseIso.split("-").map(Number);
  if (!y || !m || !d) return "";
  const dt = new Date(y, m - 1, d + deltaDays);
  return iso(dt.getFullYear(), dt.getMonth(), dt.getDate());
}

function formatDisplayValue(value: string, monthOnly: boolean): string {
  const clean = (value || "").trim();
  if (!clean) return "";
  const ymMatch = /^(\d{4})-(\d{2})$/.exec(clean);
  if (ymMatch) {
    const monthName = SHORT_MONTHS[Number(ymMatch[2]) - 1];
    return monthName ? `${monthName} ${ymMatch[1]}` : clean;
  }
  const ymdMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(clean);
  if (ymdMatch) {
    const monthName = SHORT_MONTHS[Number(ymdMatch[2]) - 1];
    if (!monthName) return clean;
    return monthOnly ? `${monthName} ${ymdMatch[1]}` : `${ymdMatch[3]} ${monthName} ${ymdMatch[1]}`;
  }
  return clean;
}

export default function ThemeDatePicker({
  name,
  value,
  onChange,
  label,
  min,
  max,
  required = false,
  monthOnly = false,
  yearOnly = false,
  readOnly = false,
}: Props) {
  const now = new Date();
  const todayStr = todayLocalIso();
  const todayMonth = todayStr.slice(0, 7);
  const startYear = min ? Number(min.slice(0, 4)) : 1900;
  const endYear = max ? Number(max.slice(0, 4)) : now.getFullYear() + 20;

  const clampYear = useCallback(
    (y: number) => Math.min(endYear, Math.max(startYear, y)),
    [startYear, endYear],
  );

  const initialDefaultView = useCallback(() => {
    const parsedYear = Number(value.slice(0, 4));
    const parsedMonth = Number(value.slice(5, 7)) - 1;
    if (Number.isFinite(parsedYear) && parsedYear >= 1000) {
      return {
        year: clampYear(parsedYear),
        month: parsedMonth >= 0 && parsedMonth <= 11 ? parsedMonth : now.getMonth(),
      };
    }
    const isLikelyDob = !monthOnly && Boolean(max && max <= todayStr) && startYear <= 1950;
    const defaultYear = isLikelyDob
      ? clampYear(now.getFullYear() - 25)
      : clampYear(now.getFullYear());
    return {
      year: defaultYear,
      month: isLikelyDob ? 0 : now.getMonth(),
    };
  }, [value, monthOnly, max, todayStr, startYear, clampYear, now.getMonth, now.getFullYear]);

  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<PickerMode>(yearOnly ? "years" : monthOnly ? "months" : "days");
  const [view, setView] = useState(initialDefaultView);
  const [yearPageStart, setYearPageStart] = useState(
    () => Math.floor((initialDefaultView().year - 1900) / 12) * 12 + 1900,
  );
  const [yearJump, setYearJump] = useState("");
  const [coords, setCoords] = useState<{ left: number; top: number; flipUp: boolean }>({
    left: 20,
    top: 100,
    flipUp: false,
  });

  const root = useRef<HTMLSpanElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  const allowed = useCallback(
    (candidate: string) => {
      const len = candidate.length;
      if (min && candidate < min.slice(0, len)) return false;
      if (max && candidate > max.slice(0, len)) return false;
      return true;
    },
    [min, max],
  );

  const isMonthAllowed = useCallback(
    (year: number, monthIndex: number) => allowed(iso(year, monthIndex).slice(0, 7)),
    [allowed],
  );

  const isYearAllowed = useCallback(
    (year: number) => year >= startYear && year <= endYear && allowed(String(year)),
    [startYear, endYear, allowed],
  );

  const updateCoords = useCallback(() => {
    const rect = root.current?.getBoundingClientRect();
    if (!rect) return;
    const panelWidth = Math.min(320, window.innerWidth - 24);
    const estHeight = 368;
    const spaceBelow = window.innerHeight - rect.bottom;
    const flipUp = spaceBelow < estHeight && rect.top > spaceBelow;
    const rawTop = flipUp ? rect.top - 8 : rect.bottom + 8;
    const clampedLeft = Math.max(12, Math.min(rect.left, window.innerWidth - panelWidth - 12));
    setCoords({
      left: clampedLeft,
      top: Math.max(12, Math.min(rawTop, window.innerHeight - 16)),
      flipUp,
    });
  }, []);

  const closePicker = useCallback((returnFocus = false) => {
    setOpen(false);
    setYearJump("");
    if (returnFocus) trigger.current?.focus();
  }, []);

  const openPicker = useCallback(() => {
    if (readOnly) return;
    const nextView = initialDefaultView();
    setView(nextView);
    setMode(yearOnly ? "years" : monthOnly ? "months" : "days");
    setYearPageStart(Math.floor((nextView.year - 1900) / 12) * 12 + 1900);
    setYearJump("");
    updateCoords();
    setOpen(true);
  }, [readOnly, initialDefaultView, monthOnly, yearOnly, updateCoords]);

  useEffect(() => {
    if (!open) return;
    updateCoords();

    const onOutside = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (root.current?.contains(target) || panel.current?.contains(target)) return;
      closePicker(false);
    };

    const onEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closePicker(true);
      }
    };

    const onReposition = () => updateCoords();

    document.addEventListener("pointerdown", onOutside, true);
    document.addEventListener("keydown", onEsc, true);
    window.addEventListener("resize", onReposition);
    window.addEventListener("scroll", onReposition, true);
    return () => {
      document.removeEventListener("pointerdown", onOutside, true);
      document.removeEventListener("keydown", onEsc, true);
      window.removeEventListener("resize", onReposition);
      window.removeEventListener("scroll", onReposition, true);
    };
  }, [open, updateCoords, closePicker]);

  const choose = (next: string) => {
    onChange(next);
    closePicker(true);
  };

  const shiftMonth = (delta: number) => {
    const d = new Date(view.year, view.month + delta, 1);
    const nextY = clampYear(d.getFullYear());
    setView({ year: nextY, month: d.getMonth() });
  };

  const shiftYear = (delta: number) => {
    setView((prev) => ({ ...prev, year: clampYear(prev.year + delta) }));
  };

  const shiftYearPage = (delta: number) => {
    setYearPageStart((prev) => {
      const minPage = Math.floor((startYear - 1900) / 12) * 12 + 1900;
      const maxPage = Math.floor((endYear - 1900) / 12) * 12 + 1900;
      return Math.min(maxPage, Math.max(minPage, prev + delta * 12));
    });
  };

  const firstDay = new Date(view.year, view.month, 1).getDay();
  const daysInMonth = new Date(view.year, view.month + 1, 0).getDate();
  const displayValue = useMemo(() => formatDisplayValue(value, monthOnly), [value, monthOnly]);

  const showFuturePresets = !monthOnly && !yearOnly && Boolean(min && min >= todayStr);
  const presetOptions = useMemo(() => {
    if (!showFuturePresets) return [];
    const base = min && min > todayStr ? min : todayStr;
    return [
      { label: "+7 days", isoDate: addDaysIso(base, 7) },
      { label: "+15 days", isoDate: addDaysIso(base, 15) },
      { label: "+30 days", isoDate: addDaysIso(base, 30) },
    ].filter((preset) => preset.isoDate && allowed(preset.isoDate));
  }, [showFuturePresets, min, todayStr, allowed]);

  const yearGrid = useMemo(
    () => Array.from({ length: 12 }, (_, idx) => yearPageStart + idx),
    [yearPageStart],
  );

  const canStepPrev =
    mode === "years"
      ? yearPageStart > startYear
      : mode === "months"
        ? view.year > startYear
        : !(view.year <= startYear && view.month === 0);

  const canStepNext =
    mode === "years"
      ? yearPageStart + 11 < endYear
      : mode === "months"
        ? view.year < endYear
        : !(view.year >= endYear && view.month === 11);

  const portalContent =
    open && typeof document !== "undefined"
      ? createPortal(
          <>
            <div
              className="hr-date-backdrop"
              aria-hidden="true"
              onClick={() => closePicker(false)}
            />
            <div
              ref={panel}
              role="dialog"
              aria-modal="false"
              aria-label={`Choose ${label}`}
              className={`hr-date-portal-panel${coords.flipUp ? " is-flipped" : ""}`}
              style={{
                left: coords.left,
                top: coords.top,
              }}
            >
              <div className="hr-date-header">
                <button
                  type="button"
                  className="hr-date-nav-btn"
                  aria-label={
                    mode === "years"
                      ? "Previous 12 years"
                      : mode === "months"
                        ? "Previous year"
                        : "Previous month"
                  }
                  disabled={!canStepPrev}
                  onClick={() => {
                    if (mode === "years") shiftYearPage(-1);
                    else if (mode === "months") shiftYear(-1);
                    else shiftMonth(-1);
                  }}
                >
                  <svg
                    viewBox="0 0 20 20"
                    width="16"
                    height="16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    aria-hidden="true"
                  >
                    <path d="M12.5 15 7.5 10l5-5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>

                <div className="hr-date-header-pills">
                  {mode === "days" && (
                    <button
                      type="button"
                      className="hr-date-pill-btn"
                      onClick={() => setMode("months")}
                    >
                      <span>{MONTHS[view.month]}</span>
                      <span className="hr-date-caret" aria-hidden="true">
                        &#9662;
                      </span>
                    </button>
                  )}

                  {mode !== "years" ? (
                    <button
                      type="button"
                      className="hr-date-pill-btn"
                      onClick={() => {
                        setYearPageStart(Math.floor((view.year - 1900) / 12) * 12 + 1900);
                        setMode("years");
                      }}
                    >
                      <span>{view.year}</span>
                      <span className="hr-date-caret" aria-hidden="true">
                        &#9662;
                      </span>
                    </button>
                  ) : (
                    <span className="hr-date-range-title">
                      {Math.max(startYear, yearPageStart)} &ndash;{" "}
                      {Math.min(endYear, yearPageStart + 11)}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  className="hr-date-nav-btn"
                  aria-label={
                    mode === "years"
                      ? "Next 12 years"
                      : mode === "months"
                        ? "Next year"
                        : "Next month"
                  }
                  disabled={!canStepNext}
                  onClick={() => {
                    if (mode === "years") shiftYearPage(1);
                    else if (mode === "months") shiftYear(1);
                    else shiftMonth(1);
                  }}
                >
                  <svg
                    viewBox="0 0 20 20"
                    width="16"
                    height="16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    aria-hidden="true"
                  >
                    <path d="m7.5 15 5-5-5-5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>

              {mode === "years" && (
                <div className="hr-date-years-wrap">
                  <div className="hr-date-year-jump">
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={4}
                      value={yearJump}
                      placeholder={`Jump to year (${startYear}–${endYear})`}
                      aria-label="Jump to year"
                      onChange={(event) => {
                        const digits = event.target.value.replace(/\D/g, "").slice(0, 4);
                        setYearJump(digits);
                        if (digits.length === 4) {
                          const typed = Number(digits);
                          if (isYearAllowed(typed)) {
                            setView((prev) => ({ ...prev, year: typed }));
                            setYearPageStart(Math.floor((typed - 1900) / 12) * 12 + 1900);
                          }
                        }
                      }}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" && yearJump.length === 4) {
                          const typed = Number(yearJump);
                          if (isYearAllowed(typed)) {
                            event.preventDefault();
                            if (yearOnly) {
                              choose(String(typed));
                              return;
                            }
                            setView((prev) => ({ ...prev, year: typed }));
                            setMode("months");
                            setYearJump("");
                          }
                        }
                      }}
                    />
                  </div>
                  <div className="hr-date-grid-3">
                    {yearGrid.map((year) => {
                      const inBounds = year >= startYear && year <= endYear;
                      const isCurrent = year === now.getFullYear();
                      const isSelected = yearOnly ? String(year) === value : year === view.year;
                      return (
                        <button
                          key={year}
                          type="button"
                          disabled={!inBounds || !isYearAllowed(year)}
                          aria-pressed={isSelected}
                          aria-current={isCurrent ? "date" : undefined}
                          onClick={() => {
                            if (yearOnly) {
                              choose(String(year));
                              return;
                            }
                            setView((prev) => ({ ...prev, year }));
                            setMode("months");
                          }}
                        >
                          {year}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {mode === "months" && (
                <div className="hr-date-grid-3">
                  {SHORT_MONTHS.map((shortName, index) => {
                    const monthStr = iso(view.year, index).slice(0, 7);
                    const isSelected = monthOnly
                      ? monthStr === value
                      : view.year === Number(value.slice(0, 4)) &&
                        index === Number(value.slice(5, 7)) - 1;
                    const isCurrentMonth = monthStr === todayMonth;
                    return (
                      <button
                        key={shortName}
                        type="button"
                        disabled={!isMonthAllowed(view.year, index)}
                        aria-pressed={isSelected}
                        aria-current={isCurrentMonth ? "date" : undefined}
                        onClick={() => {
                          if (monthOnly) {
                            choose(monthStr);
                          } else {
                            setView((prev) => ({ ...prev, month: index }));
                            setMode("days");
                          }
                        }}
                      >
                        {shortName}
                      </button>
                    );
                  })}
                </div>
              )}

              {mode === "days" && (
                <div className="hr-date-days">
                  {WEEKDAYS.map((day) => (
                    <span className="hr-date-weekday" key={day}>
                      {day}
                    </span>
                  ))}
                  {Array.from({ length: firstDay }, (_, i) => (
                    <span key={`blank-${i}`} className="hr-date-blank" />
                  ))}
                  {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
                    const dateStr = iso(view.year, view.month, day);
                    return (
                      <button
                        key={day}
                        type="button"
                        disabled={!allowed(dateStr)}
                        aria-label={`${day} ${MONTHS[view.month]} ${view.year}`}
                        aria-pressed={dateStr === value}
                        aria-current={dateStr === todayStr ? "date" : undefined}
                        onClick={() => choose(dateStr)}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              )}

              {presetOptions.length > 0 && (
                <div className="hr-date-presets">
                  <span className="hr-date-presets-label">Quick pick</span>
                  <div className="hr-date-preset-pills">
                    {presetOptions.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        className={preset.isoDate === value ? "is-selected" : undefined}
                        onClick={() => choose(preset.isoDate)}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="hr-date-footer">
                <button
                  type="button"
                  className="hr-date-footer-primary"
                  disabled={
                    yearOnly
                      ? !isYearAllowed(now.getFullYear())
                      : !allowed(monthOnly ? todayMonth : todayStr)
                  }
                  onClick={() =>
                    choose(yearOnly ? String(now.getFullYear()) : monthOnly ? todayMonth : todayStr)
                  }
                >
                  {yearOnly ? "This Year" : monthOnly ? "This Month" : "Today"}
                </button>
                <div className="hr-date-footer-right">
                  {!required && value && (
                    <button
                      type="button"
                      className="hr-date-footer-ghost"
                      onClick={() => choose("")}
                    >
                      Clear
                    </button>
                  )}
                  <button
                    type="button"
                    className="hr-date-footer-ghost"
                    onClick={() => closePicker(true)}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </>,
          document.body,
        )
      : null;

  return (
    <span className={`hr-date-picker${open ? " is-open" : ""}`} ref={root}>
      <input type="hidden" name={name} value={value} />
      <input
        className="hr-date-value"
        type="text"
        readOnly
        tabIndex={readOnly ? -1 : undefined}
        value={displayValue}
        placeholder={yearOnly ? "Select year" : monthOnly ? "Select month & year" : "Select date"}
        aria-label={label}
        required={required}
        onClick={() => {
          if (readOnly) return;
          if (open) closePicker(false);
          else openPicker();
        }}
        onKeyDown={(event) => {
          if (readOnly) return;
          if (event.key === " " || event.key === "Enter" || event.key === "ArrowDown") {
            event.preventDefault();
            openPicker();
          } else if (!required && (event.key === "Backspace" || event.key === "Delete")) {
            event.preventDefault();
            onChange("");
          }
        }}
      />
      <button
        ref={trigger}
        type="button"
        className="hr-date-open"
        aria-label={`Open ${label} calendar`}
        aria-expanded={open}
        aria-haspopup="dialog"
        disabled={readOnly}
        tabIndex={readOnly ? -1 : undefined}
        onClick={() => {
          if (readOnly) return;
          if (open) closePicker(false);
          else openPicker();
        }}
      >
        <svg
          viewBox="0 0 24 24"
          width="16"
          height="16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          aria-hidden="true"
        >
          <rect x="3" y="5" width="18" height="16" rx="3" />
          <path d="M7 3v4m10-4v4M3 11h18" />
        </svg>
      </button>
      {portalContent}
    </span>
  );
}
