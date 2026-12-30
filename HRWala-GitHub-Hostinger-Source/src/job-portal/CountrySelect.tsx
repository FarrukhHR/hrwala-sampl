import { CountryFlag } from "./LocationIcons";
import SearchableSelect from "./SearchableSelect";
import { countries } from "./countries";
export default function CountrySelect({
  value,
  onChange,
  name,
  filter = false,
  required = false,
}: {
  value: string;
  onChange: (value: string) => void;
  name?: string;
  filter?: boolean;
  required?: boolean;
}) {
  return (
    <SearchableSelect
      name={name}
      label={name === "country2" ? "Country 2" : "Country"}
      value={value}
      onChange={onChange}
      options={countries}
      leadingContent={value ? <CountryFlag country={value} /> : undefined}
      renderOption={(option) => {
        const country = typeof option === "string" ? option : option.value;
        return (
          <span className="location-select-option">
            <CountryFlag country={country} />
            <span>{typeof option === "string" ? option : option.label}</span>
          </span>
        );
      }}
      placeholder={filter ? "Any country" : "Search country"}
      allowEmptyOption={filter ? "Any country" : undefined}
      allowCustom
      required={required}
      autoComplete="country-name"
    />
  );
}
