import { alphabeticalOptions, matchesOption } from "./option-search";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import "./searchable-select.css";

export type SearchableOption = string | { label: string; value: string };

export type SearchableGroupConfig = {
  groups: Array<{
    label: string;
    customKind: string;
    options: readonly string[];
  }>;
  rootCustomKind: string;
};

type NormalizedOption = { label: string; value: string };

function normalizeOptions(options: readonly SearchableOption[]): NormalizedOption[] {
  return alphabeticalOptions(options.map(opt => typeof opt === "string" ? { label: opt, value: opt } : opt), opt => opt.label);
}

export default function SearchableSelect({
  value,
  onChange,
  options,
  name,
  label,
  placeholder = "Select or type",
  required = false,
  disabled = false,
  allowEmptyOption,
  customLabel,
  allowCustom = true,
  className = "",
  inputClassName = "",
  customValidity,
  ariaInvalid,
  autoComplete = "off",
  grouped,
}: {
  value: string;
  onChange: (value: string) => void;
  options: readonly SearchableOption[];
  name?: string;
  label: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  allowEmptyOption?: string;
  customLabel?: string;
  allowCustom?: boolean;
  className?: string;
  inputClassName?: string;
  customValidity?: string;
  ariaInvalid?: boolean;
  autoComplete?: string;
  grouped?: SearchableGroupConfig;
}) {
  const normalizedBase = useMemo(() => normalizeOptions(options), [options]);

  const labelForValue = (val: string) => {
    if (!val) return "";
    const match = normalizedBase.find((opt) => opt.value === val);
    return match ? match.label : val;
  };

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState(() => labelForValue(value));
  const [searching, setSearching] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [activeGroup, setActiveGroup] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const menuId = useId();

  useEffect(() => {
    setQuery(labelForValue(value));
  }, [value, normalizedBase]);

  useEffect(() => {
    if (customValidity !== undefined) {
      inputRef.current?.setCustomValidity(customValidity || "");
    }
  }, [customValidity]);

  useEffect(() => {
    function closeOutside(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) {
        setOpen(false);
        setActiveGroup(null);
        setSearching(false);
        setActiveIndex(-1);
      }
    }
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, []);

  const currentGroup = grouped?.groups.find((g) => g.label === activeGroup) || null;
  const source = useMemo(() => {
    if (currentGroup) return normalizeOptions(currentGroup.options);
    return normalizedBase;
  }, [currentGroup, normalizedBase]);

  const trimmedQuery = query.trim();
  const filtered = useMemo(() => {
    if (!searching || !trimmedQuery) return source;
    return source.filter(opt => matchesOption(opt.label, trimmedQuery));
  }, [searching, trimmedQuery, source]);

  const showEmptyOption =
    Boolean(allowEmptyOption) &&
    (!searching ||
      !trimmedQuery ||
      matchesOption(allowEmptyOption!, trimmedQuery));

  const exactMatch = source.find(
    (opt) =>
      opt.label.toLowerCase() === trimmedQuery.toLowerCase() ||
      opt.value.toLowerCase() === trimmedQuery.toLowerCase(),
  );
  const canUseCustom = allowCustom && Boolean(trimmedQuery) && !exactMatch;

  const fallbackCustomKind = customLabel || label.toLowerCase();
  const effectivePlaceholder = placeholder.replace(/^Select or type(?:\s+|$)/i, "Search ").trim();

  function choose(option: NormalizedOption) {
    onChange(option.value);
    setQuery(option.label);
    setOpen(false);
    setActiveGroup(null);
    setSearching(false);
    setActiveIndex(-1);
  }

  function clearSelection() {
    onChange("");
    setQuery("");
    setOpen(false);
    setActiveGroup(null);
    setSearching(false);
    setActiveIndex(-1);
  }

  useEffect(() => {
    if (open && activeIndex >= 0) {
      root.current
        ?.querySelector(`[data-ss-idx="${activeIndex}"]`)
        ?.scrollIntoView({ block: "nearest" });
    }
  }, [open, activeIndex]);

  const selectableItems: Array<{ kind: "empty" } | { kind: "opt"; opt: NormalizedOption }> = [];
  if (showEmptyOption) selectableItems.push({ kind: "empty" });
  for (const opt of filtered) selectableItems.push({ kind: "opt", opt });

  return (
    <div
      className={`searchable-select dashboard-searchable-select${className ? ` ${className}` : ""}`}
      ref={root}
    >
      <input
        ref={inputRef}
        type="text"
        name={name}
        aria-label={label}
        aria-expanded={open}
        aria-controls={menuId}
        aria-invalid={ariaInvalid || undefined}
        className={inputClassName || undefined}
        autoComplete={autoComplete}
        value={query}
        placeholder={effectivePlaceholder}
        required={required}
        disabled={disabled}
        onFocus={() => {
          if (disabled) return;
          setOpen(true);
          setSearching(Boolean(query.trim()));
          setActiveIndex(-1);
        }}
        onChange={(event) => {
          const next = event.target.value;
          setQuery(next);
          setSearching(true);
          setActiveIndex(-1);
          if (!disabled) setOpen(true);

          if (!next.trim()) {
            onChange("");
            return;
          }
          const matched = normalizedBase.find(
            (opt) =>
              opt.label.toLowerCase() === next.trim().toLowerCase() ||
              opt.value.toLowerCase() === next.trim().toLowerCase(),
          );
          if (matched) {
            onChange(matched.value);
          } else if (allowCustom) {
            onChange(next);
          }
        }}
        onBlur={() => {
          if (!allowCustom) {
            const matched = normalizedBase.find(
              (opt) =>
                opt.label.toLowerCase() === query.trim().toLowerCase() ||
                opt.value.toLowerCase() === query.trim().toLowerCase(),
            );
            if (matched) {
              if (value !== matched.value) onChange(matched.value);
              setQuery(matched.label);
            } else {
              setQuery(labelForValue(value));
            }
          }
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            setOpen(false);
            setActiveGroup(null);
                    setSearching(false);
            setActiveIndex(-1);
          } else if (event.key === "ArrowDown") {
            event.preventDefault();
            if (!open) setOpen(true);
            setActiveIndex((cur) => Math.min(cur + 1, selectableItems.length - 1));
          } else if (event.key === "ArrowUp") {
            event.preventDefault();
            if (!open) setOpen(true);
            setActiveIndex((cur) =>
              cur < 0 ? selectableItems.length - 1 : Math.max(cur - 1, 0),
            );
          } else if (event.key === "Enter") {
            if (open && activeIndex >= 0 && selectableItems[activeIndex]) {
              event.preventDefault();
              const target = selectableItems[activeIndex];
              if (target.kind === "empty") clearSelection();
              else choose(target.opt);
            } else if (exactMatch) {
              event.preventDefault();
              choose(exactMatch);
            } else if (allowCustom && canUseCustom) {
              event.preventDefault();
              choose({ label: trimmedQuery, value: trimmedQuery });
            }
          }
        }}
      />
      <button
        type="button"
        className="searchable-select-toggle"
        aria-label={`Open ${label}`}
        disabled={disabled}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => {
          if (disabled) return;
                setSearching(Boolean(query.trim()));
          setActiveGroup(null);
          setActiveIndex(-1);
          setOpen((current) => !current);
        }}
      >
        <svg aria-hidden="true" viewBox="0 0 12 8">
          <path d="m2 2 4 4 4-4" />
        </svg>
      </button>

      {open && !disabled && (
        <div className="searchable-select-menu" id={menuId}>
          {grouped && !activeGroup && (!searching || !trimmedQuery) ? (
            <div className="searchable-select-groups">
              {alphabeticalOptions(grouped.groups, group => group.label).map((grp) => (
                <button
                  type="button"
                  key={grp.label}
                  onClick={() => {
                    setActiveGroup(grp.label);
                    setActiveIndex(-1);
                  }}
                >
                  {grp.label}{" "}
                  <svg viewBox="0 0 8 12" aria-hidden="true">
                    <path d="m2 2 4 4-4 4" />
                  </svg>
                </button>
              ))}

            </div>
          ) : (
            <>
              {grouped && activeGroup && (
                <button
                  type="button"
                  className="searchable-select-back"
                  onClick={() => {
                    setActiveGroup(null);
                    setActiveIndex(-1);
                  }}
                >
                  ‹ {activeGroup}
                </button>
              )}
              <div className="searchable-select-list">
                {selectableItems.map((item, idx) => {
                  if (item.kind === "empty") {
                    return (
                      <button
                        type="button"
                        key="__empty__"
                        data-ss-idx={idx}
                        className={`${!value ? "is-selected" : ""}${activeIndex === idx ? " is-active-opt" : ""}`.trim()}
                        onClick={clearSelection}
                      >
                        {allowEmptyOption}
                      </button>
                    );
                  }
                  const { opt } = item;
                  return (
                    <button
                      type="button"
                      key={opt.value}
                      data-ss-idx={idx}
                      className={`${value === opt.value ? "is-selected" : ""}${activeIndex === idx ? " is-active-opt" : ""}`.trim()}
                      onClick={() => choose(opt)}
                    >
                      {opt.label}
                    </button>
                  );
                })}
                {!filtered.length && (
                  <p>
                    {`No matching ${activeGroup ? activeGroup.toLowerCase() : fallbackCustomKind} found`}
                  </p>
                )}
              </div>

            </>
          )}
        </div>
      )}
    </div>
  );
}
