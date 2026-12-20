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
      label="Country"
      value={value}
      onChange={onChange}
      options={countries}
      placeholder={filter ? "Any country" : "Search country"}
      allowEmptyOption={filter ? "Any country" : undefined}
      allowCustom
      required={required}
      autoComplete="country-name"
    />
  );
}
