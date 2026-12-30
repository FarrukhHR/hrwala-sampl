import { isValidInternationalPhone } from "./InternationalPhoneInput";
import { validateRoleEmailSync } from "./email-validation";
import { cityError } from "./city-validation";
import { ageFromBirthDate, formatCNIC } from "./personal-details";

export function candidatePersonalErrors(draft: Record<string, string>, photoUrl: string) {
  const errors: Record<string, string> = {};
  if (!draft.fullName?.trim()) errors.fullName = "Please enter your full name.";
  if (!isValidInternationalPhone(draft.contact || ""))
    errors.contact = "Please enter a valid contact number.";
  if (!isValidInternationalPhone(draft.whatsapp || ""))
    errors.whatsapp = "Please enter a valid WhatsApp number.";
  const email = validateRoleEmailSync(draft.email || "", "candidate");
  if (!email.ok) errors.email = email.message;
  if (!draft.city?.trim()) errors.city = "Please select your city.";
  else if (cityError(draft.city)) errors.city = cityError(draft.city);
  if (draft.address2?.trim() && cityError(draft.address2))
    errors.address2 = cityError(draft.address2);
  if (draft.cnic?.trim() && !/^\d{5}-\d{7}-\d$/.test(formatCNIC(draft.cnic)))
    errors.cnic = "Please enter a valid 13-digit CNIC.";
  if (!draft.gender?.trim()) errors.gender = "Please select your gender.";
  if (!draft.dob?.trim() || !ageFromBirthDate(draft.dob))
    errors.dob = "Please enter a valid date of birth.";
  if (!photoUrl) errors.profilePicture = "Please upload your profile picture.";
  return errors;
}
