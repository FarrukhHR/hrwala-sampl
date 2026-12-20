export function cityError(value: string): string {
  const city = value.trim();
  if (!city) return "";
  return city.length > 60 ||
    !/^[\p{L}][\p{L}\p{M}\s.'’-]*$/u.test(city) ||
    /\b(house|street|avenue|road|block|sector|lane|apartment|flat|plot|postal|postcode|near|opposite|dhoke|dhok|mohalla|colony)\b/i.test(
      city,
    )
    ? "Enter your city name only. Complete home addresses are not accepted."
    : "";
}
