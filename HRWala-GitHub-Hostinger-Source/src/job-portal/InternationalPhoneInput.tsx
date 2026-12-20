import SearchableSelect from "./SearchableSelect";
import "./international-phone.css";
import {
  AsYouType,
  getCountries,
  getCountryCallingCode,
  parsePhoneNumberFromString,
  type CountryCode,
} from "libphonenumber-js";

const countryNames =
  typeof Intl !== "undefined" && "DisplayNames" in Intl
    ? new Intl.DisplayNames(["en"], { type: "region" })
    : null;

export function internationalCountryName(country: CountryCode) {
  return countryNames?.of(country) || country;
}

export function internationalPhoneValue(value: string, country: CountryCode = "PK") {
  const raw = value.trim();
  if (!raw) return "";
  if (!raw.startsWith("+") && !raw.startsWith("00")) {
    const local = parsePhoneNumberFromString(raw, country);
    if (local?.isValid()) return local.formatInternational();
  }
  const normalized = raw.startsWith("+")
    ? raw
    : raw.startsWith("00")
      ? "+" + raw.replace(/\D/g, "").slice(2)
      : "+" + getCountryCallingCode(country) + raw.replace(/\D/g, "").replace(/^0+/, "");
  const parsed = parsePhoneNumberFromString(normalized);
  return parsed?.isValid() ? parsed.formatInternational() : normalized;
}

export function nationalPhoneDisplay(value: string, country: CountryCode) {
  const formatted = internationalPhoneValue(value, country);
  const prefix = "+" + getCountryCallingCode(country);
  return formatted.startsWith(prefix) ? formatted.slice(prefix.length).trim() : formatted;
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
    const nationalDigits =
      parsedExisting?.nationalNumber || nationalPhoneDisplay(value, country).replace(/\D/g, "");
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
    const dialCode = getCountryCallingCode(country);
    const pastedInternational =
      digits.startsWith(dialCode) && digits.length > 10
        ? parsePhoneNumberFromString("+" + digits)
        : undefined;
    if (pastedInternational?.isValid()) {
      onChange(pastedInternational.formatInternational(), pastedInternational.country || country);
      return;
    }
    const withCallingCode = dialCode + digits.replace(/^0+/, "");
    const formatted = new AsYouType(country).input(`+${withCallingCode}`);
    const parsed = parsePhoneNumberFromString(formatted, country);
    onChange(parsed?.isValid() ? parsed.formatInternational() : formatted, country);
  }

  return (
    <div className="international-phone-field">
      <div className="international-phone-country">
        <img
          className="international-phone-flag"
          src={`/assets/country-flags/${country}.svg`}
          alt=""
          width="24"
          height="16"
        />
        <SearchableSelect
          name={`${name}-country`}
          label={`Country code for ${name}`}
          value={country}
          options={countries.map((code) => ({
            value: code,
            label: `${internationalCountryName(code)} +${getCountryCallingCode(code)}`,
          }))}
          selectionLabel={(code) => `+${getCountryCallingCode(code as CountryCode)}`}
          renderOption={(option) => {
            const code = (typeof option === "string" ? option : option.value) as CountryCode;
            return (
              <span className="international-phone-option">
                <img
                  src={`/assets/country-flags/${code}.svg`}
                  alt=""
                  width="22"
                  height="15"
                  loading="lazy"
                />
                <span>{internationalCountryName(code)}</span>
                <small>+{getCountryCallingCode(code)}</small>
              </span>
            );
          }}
          placeholder="Country or code"
          allowCustom={false}
          portalMenu
          menuMinWidth={280}
          disabled={disabled}
          onChange={(code) => {
            if (countries.includes(code as CountryCode)) changeCountry(code as CountryCode);
          }}
        />
      </div>
      <input
        className="international-phone-number"
        type="tel"
        name={name}
        inputMode="tel"
        autoComplete="tel-national"
        value={nationalPhoneDisplay(value, country)}
        placeholder={placeholder ? nationalPhoneDisplay(placeholder, country) : "300 1234567"}
        required={required}
        disabled={disabled}
        onChange={(event) => changeNumber(event.target.value)}
      />
    </div>
  );
}
