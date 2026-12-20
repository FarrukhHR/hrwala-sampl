import { pakistanCities } from "./pakistan-cities";
export const profileCities = pakistanCities;
export function formatPhone(value: string) {
  let digits = value.replace(/\D/g, "");
  if (digits.startsWith("92") && digits.length >= 12) digits = "0" + digits.slice(2);
  digits = digits.slice(0, 11);
  return digits.length > 4 ? digits.slice(0, 4) + " " + digits.slice(4) : digits;
}
export function formatCNIC(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 13);
  return [digits.slice(0, 5), digits.slice(5, 12), digits.slice(12)].filter(Boolean).join("-");
}
export function localToday() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}
export function normalizeBirthDate(value: string) {
  let iso = value;
  const legacy = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(value);
  if (legacy) iso = `${legacy[3]}-${legacy[2].padStart(2, "0")}-${legacy[1].padStart(2, "0")}`;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return "";
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  if (
    year < 1900 ||
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  )
    return "";
  return iso;
}
export function ageFromBirthDate(value: string, today = localToday()) {
  const dob = normalizeBirthDate(value);
  if (!dob || dob > today) return "";
  const [year, month, day] = dob.split("-").map(Number);
  const [currentYear, currentMonth, currentDay] = today.split("-").map(Number);
  return String(
    currentYear -
      year -
      (currentMonth < month || (currentMonth === month && currentDay < day) ? 1 : 0),
  );
}
export function displayBirthDate(value: string) {
  const iso = normalizeBirthDate(value);
  return iso ? iso.split("-").reverse().join("/") : "";
}
export const maritalStatusOptions = [
  "Single",
  "Married",
  "Divorced",
  "Widowed",
  "Separated",
  "Prefer not to say",
] as const;
export function normalizePersonalDetails(draft: Record<string, string>): Record<string, string> {
  const gender =
    ["Male", "Female", "Prefer not to say"].find(
      (option) => option.toLowerCase() === (draft.gender || "").trim().toLowerCase(),
    ) || (draft.gender || "").trim();
  const rawMarital = (draft.maritalStatus || "").trim();
  const maritalStatus =
    maritalStatusOptions.find((option) => option.toLowerCase() === rawMarital.toLowerCase()) ||
    rawMarital;
  const rawDependents = (draft.dependents || "").trim();
  const dependents = /^\d+$/.test(rawDependents) ? String(Number(rawDependents)) : rawDependents;
  return {
    ...draft,
    gender,
    maritalStatus,
    dependents,
    ...(draft.whatsapp !== undefined
      ? {
          whatsapp: formatInternationalPhone(
            draft.whatsapp,
            draft.whatsappCountry || draft.country || "PK",
          ),
        }
      : {}),
    contact: formatInternationalPhone(
      draft.contact || "",
      draft.contactCountry || draft.country || "PK",
    ),
    cnic: formatCNIC(draft.cnic || ""),
    dob: normalizeBirthDate(draft.dob || ""),
    age: ageFromBirthDate(draft.dob || ""),
  };
}

/** Accept international WhatsApp numbers, including local Pakistan mobile notation. */
export function formatWhatsAppNumber(value: string): string {
  const raw = value.trim();
  const digits = raw.replace(/\D/g, "").slice(0, 17);
  if (/^03\d{9}$/.test(digits)) return "+92" + digits.slice(1);
  if (raw.startsWith("00")) return "+" + digits.slice(2);
  return raw.startsWith("+") ? "+" + digits.slice(0, 15) : digits;
}
export function isValidWhatsAppNumber(value: string): boolean {
  return /^\+[1-9]\d{7,14}$/.test(formatWhatsAppNumber(value));
}
import {
  getCountryCallingCode,
  parsePhoneNumberFromString,
  type CountryCode,
} from "libphonenumber-js";

export function countryCodeForPhone(value: string, fallback: string = "PK"): CountryCode {
  const parsed = parsePhoneNumberFromString(value);
  return parsed?.country || (/^[A-Z]{2}$/.test(fallback) ? (fallback as CountryCode) : "PK");
}
export function formatInternationalPhone(value: string, fallback: string = "PK"): string {
  if (!value?.trim()) return "";
  const raw = value.trim();
  const fallbackCountry = /^[A-Z]{2}$/.test(fallback) ? (fallback as CountryCode) : "PK";
  if (!raw.startsWith("+") && !raw.startsWith("00")) {
    const localParsed = parsePhoneNumberFromString(raw, fallbackCountry);
    if (localParsed?.isValid()) return localParsed.formatInternational();
  }
  const normalized = raw.startsWith("+")
    ? raw
    : raw.startsWith("00")
      ? `+${raw.replace(/\D/g, "").slice(2)}`
      : `+${getCountryCallingCode(fallbackCountry)}${raw.replace(/\D/g, "").replace(/^0+/, "")}`;
  const parsed = parsePhoneNumberFromString(normalized);
  return parsed ? parsed.formatInternational() : normalized;
}
