export const PASSWORD_REQUIREMENTS =
  "Use at least 6 characters with an uppercase letter, a lowercase letter, a number and a symbol.";
export function validNewPassword(password: string) {
  return (
    password.length >= 6 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[^A-Za-z0-9\s]/.test(password)
  );
}
export function passwordErrorMessage(error: {
  code?: string;
  message: string;
  reasons?: string[];
}) {
  if (error.code !== "weak_password") return error.message;
  if (error.reasons?.includes("pwned") || /leaked|breach|pwned/i.test(error.message))
    return "This password was rejected by the account service's leaked-password check. Please choose a different combination.";
  return error.message || PASSWORD_REQUIREMENTS;
}
