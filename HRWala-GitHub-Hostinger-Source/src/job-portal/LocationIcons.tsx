import "./location-icons.css";
import { countryFlagCode } from "./countries";

export function CountryFlag({ country }: { country: string }) {
  const code = countryFlagCode(country);
  return code ? (
    <img
      className="location-country-flag"
      src={`/assets/country-flags/${code}.svg`}
      alt=""
      width="22"
      height="15"
      loading="lazy"
    />
  ) : (
    <svg
      className="location-icon"
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
    >
      <circle cx="16" cy="16" r="11" />
      <ellipse cx="16" cy="16" rx="5" ry="11" />
      <path d="M5 16h22M7 10h18M7 22h18" />
    </svg>
  );
}

const landmarks = {
  lahore: { title: "Minar-e-Pakistan", kind: "minar" },
  islamabad: { title: "Faisal Mosque", kind: "faisal" },
  karachi: { title: "Mazar-e-Quaid", kind: "mazar" },
  faisalabad: { title: "Clock Tower", kind: "clock" },
  bahawalpur: { title: "Noor Mahal", kind: "palace" },
  peshawar: { title: "Mahabat Khan Mosque", kind: "mosque" },
  multan: { title: "Shah Rukn-e-Alam's Tomb", kind: "shrine" },
} as const;

export function CityLandmark({ city }: { city: string }) {
  const name = city.trim().toLowerCase();
  const key = Object.keys(landmarks).find((key) => name === key || name.startsWith(key + " ")) as
    | keyof typeof landmarks
    | undefined;
  const landmark = key ? landmarks[key] : undefined;
  const common = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  const drawing =
    landmark?.kind === "minar" ? (
      <>
        <path d="M5 28h22M8 25h16M11 23l3-15h4l3 15M13 15h6M12 20h8M16 3v5" />
        <path d="M11 25v3m10-3v3" />
      </>
    ) : landmark?.kind === "faisal" ? (
      <>
        <path d="M4 27h24M7 25V5m18 20V5M5 7l2-4 2 4m14 0 2-4 2 4M9 25V16l7-7 7 7v9M9 16h14M12 25v-5h8v5" />
      </>
    ) : landmark?.kind === "mazar" ? (
      <>
        <path d="M5 27h22M8 24h16V13H8v11M10 13a6 6 0 0 1 12 0M13 24v-6a3 3 0 0 1 6 0v6M16 4v3" />
        <path d="M5 29h22" stroke="#f6ac04" />
      </>
    ) : landmark?.kind === "clock" ? (
      <>
        <path d="M8 28h16M11 26V10h10v16M10 10l6-6 6 6M14 4V2h4v2M14 26v-5h4v5" />
        <circle cx="16" cy="14" r="3" />
        <path d="M16 12v2l1.5 1" stroke="#f6ac04" />
      </>
    ) : landmark?.kind === "palace" ? (
      <>
        <path d="M3 27h26M5 25V13h22v12M12 13V8h8v5M14 8V5h4v3M8 13V9m16 4V9M13 25v-6h6v6M8 17h2m12 0h2M8 21h2m12 0h2" />
        <path d="M16 2v3" stroke="#f6ac04" />
      </>
    ) : landmark?.kind === "mosque" ? (
      <>
        <path d="M3 27h26M5 25V8m22 17V8M3 8l2-4 2 4m18 0 2-4 2 4M9 25V15h14v10M10 15a6 6 0 0 1 12 0M14 25v-5a2 2 0 0 1 4 0v5" />
      </>
    ) : landmark?.kind === "shrine" ? (
      <>
        <path d="M5 28h22M9 26V16l7-3 7 3v10M11 14V9h10v5M12 9a4 4 0 0 1 8 0M14 26v-6h4v6M16 3V1" />
        <path d="M10 17h12M10 19h3m6 0h3" stroke="#f6ac04" />
      </>
    ) : (
      <>
        <path d="M4 27h24M6 25V13h8v12M14 25V7h11v18M9 17h2m-2 4h2m6-10h2m3 0h1m-6 5h2m3 0h1m-6 5h2m3 0h1" />
        <path d="M17 7V4h5v3" stroke="#f6ac04" />
      </>
    );
  return (
    <span
      className="location-landmark"
      title={landmark ? `${city} - ${landmark.title}` : city}
      aria-hidden="true"
    >
      <svg className="location-icon" viewBox="0 0 32 32" {...common}>
        {drawing}
      </svg>
    </span>
  );
}
