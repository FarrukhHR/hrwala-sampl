import { CityLandmark } from "./LocationIcons";
import { alphabeticalOptions, matchesOption } from "./option-search";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { pakistanCities } from "./pakistanCities";
import "./city-select.css";

export default function CitySelect({
  value,
  onChange,
  allowRemote = true,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  allowRemote?: boolean;
  placeholder?: string;
}) {
  const cityPlaceholder = placeholder || (allowRemote ? "City or Remote" : "City");
  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const searchQuery = searching ? value : "";
  const [active, setActive] = useState(-1);
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const id = useId();

  const cities = useMemo(
    () =>
      alphabeticalOptions(
        pakistanCities.filter((city) => matchesOption(city, searchQuery)),
        (city) => city,
      ),
    [searchQuery],
  );

  const options = useMemo(() => {
    const result = [...cities.map((city) => ({ label: city, value: city }))];

    if (allowRemote && matchesOption("Remote", searchQuery)) {
      result.push({ label: "Remote", value: "Remote" });
    }

    const sorted = alphabeticalOptions(result, (option) => option.label);
    if (!searchQuery.trim() || matchesOption("All cities", searchQuery))
      sorted.unshift({ label: "All cities", value: "" });
    return sorted;
  }, [allowRemote, cities, searchQuery]);

  useEffect(() => {
    function outside(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) {
        setOpen(false);
        setActive(-1);
      }
    }

    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, []);

  useEffect(() => {
    if (open && active >= 0) {
      root.current
        ?.querySelector(`[data-option-index="${active}"]`)
        ?.scrollIntoView({ block: "nearest" });
    }
  }, [active, open]);

  function select(city: string) {
    onChange(city);
    setOpen(false);
    setSearching(false);
    setActive(-1);
    input.current?.focus({ preventScroll: true });
  }

  return (
    <div
      className="jp-city"
      ref={root}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setOpen(false);
          setActive(-1);
        }
      }}
    >
      {value ? (
        <span className="jp-city-icon">
          <CityLandmark city={value} />
        </span>
      ) : (
        <img
          className="jp-city-icon"
          src="/hrwala-job-portal/assets/imgGroup.svg"
          alt=""
          width="18"
          height="22"
        />
      )}

      <input
        ref={input}
        className="jp-city-input"
        type="text"
        value={value}
        placeholder={cityPlaceholder}
        aria-label={cityPlaceholder}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={id}
        aria-activedescendant={open && active >= 0 ? `${id}-${active}` : undefined}
        autoComplete="off"
        onFocus={() => {
          setSearching(false);
          setOpen(true);
          input.current?.select();
        }}
        onClick={() => {
          if (!open) {
            setSearching(false);
            setActive(-1);
            setOpen(true);
            input.current?.select();
          }
        }}
        onChange={(event) => {
          setSearching(true);
          onChange(event.target.value);
          setActive(-1);
          setOpen(true);
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            setOpen(false);
            setActive(-1);
          } else if (event.key === "ArrowDown") {
            event.preventDefault();
            if (!open) setSearching(false);
            setOpen(true);
            setActive((current) => Math.min(current + 1, options.length - 1));
          } else if (event.key === "ArrowUp") {
            event.preventDefault();
            if (!open) setSearching(false);
            setOpen(true);
            setActive((current) => (current < 0 ? options.length - 1 : Math.max(current - 1, 0)));
          } else if (event.key === "Enter" && open && active >= 0) {
            event.preventDefault();
            select(options[active].value);
          } else if (event.key === "Enter") {
            setOpen(false);
          }
        }}
      />

      <button
        type="button"
        className="jp-city-arrow"
        aria-label={open ? "Close city options" : "Open city options"}
        aria-expanded={open}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => {
          input.current?.focus({ preventScroll: true });
          setSearching(false);
          setOpen(!open);
          setActive(-1);
        }}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#0144ab"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div className="jp-city-menu">
          <div
            role="listbox"
            id={id}
            aria-label="Pakistan cities"
            className="jp-city-listbox jp-city-scroll"
          >
            {options.map((option, index) => (
              <div
                key={option.label}
                id={`${id}-${index}`}
                role="option"
                aria-selected={value === option.value}
                data-option-index={index}
                className={`${active === index ? "active " : ""}${
                  option.value === "Remote" ? "jp-remote" : ""
                }`}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => select(option.value)}
              >
                <span className="location-select-option">
                  <CityLandmark city={option.label} />
                  <span>{option.label}</span>
                </span>
                {value && value === option.value && <span aria-hidden="true">✓</span>}
              </div>
            ))}

            {!cities.length && value.trim() && (
              <div
                role="option"
                aria-selected={false}
                className="jp-city-custom"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => select(value.trim())}
              >
                Use “{value.trim()}”
              </div>
            )}
            {!cities.length && !value.trim() && <p className="jp-city-empty">No matching cities</p>}
          </div>
        </div>
      )}
    </div>
  );
}
