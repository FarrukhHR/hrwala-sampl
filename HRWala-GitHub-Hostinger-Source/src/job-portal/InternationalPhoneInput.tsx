import { AsYouType, getCountries, getCountryCallingCode, parsePhoneNumberFromString, type CountryCode } from "libphonenumber-js";

const countryNames = typeof Intl !== "undefined" && "DisplayNames" in Intl
  ? new Intl.DisplayNames(["en"], { type: "region" })
  : null;

function flagFor(country: CountryCode) {
  return country
    .toUpperCase()
    .replace(/./g, char => String.fromCodePoint(127397 + char.charCodeAt(0)));
}

export function internationalCountryName(country: CountryCode) {
  return countryNames?.of(country) || country;
}

export function internationalPhoneValue(value: string, country: CountryCode = "PK") {
  const raw = value.trim();
  if (!raw) return "";
  const normalized = raw.startsWith("+") ? raw : `${raw.replace(/\D/g, "")}`.startsWith("00")
    ? `+${raw.replace(/\D/g, "").slice(2)}`
    : `+${getCountryCallingCode(country)}${raw.replace(/\D/g, "")}`;
  const parsed = parsePhoneNumberFromString(normalized);
  return parsed?.isValid() ? parsed.formatInternational() : normalized;
}

export function isValidInternationalPhone(value: string) {
  return Boolean(value && parsePhoneNumberFromString(value)?.isValid());
}

type Props = {
  name: string;
  value: string;
  country: CountryCode;
  onChange: (value: string, country: CountryCode) => void;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
};

export default function InternationalPhoneInput({
  name,
  value,
  country,
  onChange,
  placeholder,
  required,
  disabled,
}: Props) {
  const countries = getCountries();

  function changeCountry(nextCountry: CountryCode) {
    const parsedExisting = parsePhoneNumberFromString(value, country);
    const nationalDigits = parsedExisting?.nationalNumber || value.replace(/\D/g, "");
    const callingCode = getCountryCallingCode(nextCountry);
    const formatted = nationalDigits
      ? new AsYouType(nextCountry).input(`+${callingCode}${nationalDigits}`)
      : "";
    onChange(formatted, nextCountry);
  }

  function changeNumber(raw: string) {
    const digits = raw.replace(/\D/g, "");
    if (!digits) {
      onChange("", country);
      return;
    }
    if (raw.trim().startsWith("+") || raw.trim().startsWith("00")) {
      const parsed = parsePhoneNumberFromString(raw.trim());
      if (parsed?.isValid()) {
        onChange(parsed.formatInternational(), parsed.country || country);
        return;
      }
    }
    const localParsed = parsePhoneNumberFromString(raw.trim(), country);
    if (localParsed?.isValid()) {
      onChange(localParsed.formatInternational(), localParsed.country || country);
      return;
    }
    let withCallingCode = digits;
    if (digits.startsWith(getCountryCallingCode(country))) {
      withCallingCode = digits;
    } else if (digits.startsWith("00")) {
      withCallingCode = digits.slice(2);
    } else {
      withCallingCode = `${getCountryCallingCode(country)}${digits.replace(/^0+/, "")}`;
    }
    const formatted = new AsYouType(country).input(`+${withCallingCode}`);
    const parsed = parsePhoneNumberFromString(formatted, country);
    onChange(parsed?.isValid() ? parsed.formatInternational() : formatted, country);
  }

  return (
    <div className="international-phone-field">
      <select
        className="international-phone-country"
        name={`${name}-country`}
        value={country}
        aria-label={`Country code for ${name}`}
        disabled={disabled}
        onChange={event => changeCountry(event.target.value as CountryCode)}
      >
        {countries.map(code => (
          <option key={code} value={code}>
            {flagFor(code)} {internationalCountryName(code)} +{getCountryCallingCode(code)}
          </option>
        ))}
      </select>
      <input
        className="international-phone-number"
        type="tel"
        name={name}
        inputMode="tel"
        autoComplete="tel"
        value={internationalPhoneValue(value, country)}
        placeholder={placeholder || `+${getCountryCallingCode(country)} 000000000`}
        required={required}
        disabled={disabled}
        onChange={event => changeNumber(event.target.value)}
      />
    </div>
  );
}
