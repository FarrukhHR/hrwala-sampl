export const profileCities = ['Abbottabad', 'Attock', 'Bahawalpur', 'Bannu', 'Chiniot', 'Dera Ghazi Khan', 'Faisalabad', 'Gilgit', 'Gujranwala', 'Gujrat', 'Hunza', 'Hyderabad', 'Islamabad', 'Jhelum', 'Karachi', 'Kasur', 'Kohat', 'Lahore', 'Mardan', 'Mirpur', 'Multan', 'Muzaffarabad', 'Nawabshah', 'Peshawar', 'Quetta', 'Rahim Yar Khan', 'Rawalpindi', 'Sahiwal', 'Sargodha', 'Sheikhupura', 'Sialkot', 'Skardu', 'Sukkur', 'Taxila', 'Wah Cantt'];
export function formatPhone(value: string) {
  let digits = value.replace(/\D/g, '');
  if (digits.startsWith('92') && digits.length >= 12) digits = '0' + digits.slice(2);
  digits = digits.slice(0, 11);
  return digits.length > 4 ? digits.slice(0, 4) + ' ' + digits.slice(4) : digits;
}
export function formatCNIC(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 13);
  return [digits.slice(0, 5), digits.slice(5, 12), digits.slice(12)].filter(Boolean).join('-');
}
export function localToday() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}
export function normalizeBirthDate(value: string) {
  let iso = value;
  const legacy = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(value);
  if (legacy) iso = `${legacy[3]}-${legacy[2].padStart(2, '0')}-${legacy[1].padStart(2, '0')}`;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return '';
  const [year, month, day] = iso.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  if (year < 1900 || date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return '';
  return iso;
}
export function ageFromBirthDate(value: string, today = localToday()) {
  const dob = normalizeBirthDate(value);
  if (!dob || dob > today) return '';
  const [year, month, day] = dob.split('-').map(Number);
  const [currentYear, currentMonth, currentDay] = today.split('-').map(Number);
  return String(currentYear - year - (currentMonth < month || (currentMonth === month && currentDay < day) ? 1 : 0));
}
export function displayBirthDate(value: string) {
  const iso = normalizeBirthDate(value);
  return iso ? iso.split('-').reverse().join('/') : '';
}
export function normalizePersonalDetails(draft: Record<string, string>) {
  return { ...draft, contact: formatPhone(draft.contact || ''), cnic: formatCNIC(draft.cnic || ''),
    dob: normalizeBirthDate(draft.dob || ''), age: ageFromBirthDate(draft.dob || '') };
}
