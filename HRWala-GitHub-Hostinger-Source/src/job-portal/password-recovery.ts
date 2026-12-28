import { supabase } from "../supabase";
import { signOutCurrentAccount } from "./auth-session";
import { validNewPassword, PASSWORD_REQUIREMENTS, passwordErrorMessage } from "./password-policy";
export type RecoveryIntent = "find" | "post";
export function recoveryRedirect(origin: string, intent: RecoveryIntent): string {
  const source = new URL(origin);
  const canonicalOrigin = /^(?:www\.)?hrwala\.net$/i.test(source.hostname)
    ? "https://www.hrwala.net"
    : source.origin;
  const url = new URL("/reset-password", canonicalOrigin);
  url.searchParams.set("intent", intent);
  return url.toString();
}
export async function requestPasswordReset(
  email: string,
  origin: string,
  intent: RecoveryIntent,
  captchaToken?: string,
) {
  const address = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) throw new Error("Enter a valid email address.");
  const { error } = await supabase.auth.resetPasswordForEmail(address, {
    redirectTo: recoveryRedirect(origin, intent),
    ...(captchaToken ? { captchaToken } : {}),
  });
  if (error) {
    const code = error.code || "";
    if (/captcha/i.test(code + " " + error.message))
      throw new Error("The security check expired. Complete it again and retry.");
    if (
      /over_email_send_rate_limit|over_request_rate_limit|too many|rate limit/i.test(
        code + " " + error.message,
      )
    )
      throw new Error("Too many reset-email requests. Please wait before trying again.");
    if (/unexpected_failure|error sending|smtp/i.test(code + " " + error.message))
      throw new Error(
        "The email service could not send your reset link. Please try again shortly or contact HRwala support.",
      );
    throw error;
  }
}
export async function establishRecoverySession(href: string) {
  const url = new URL(href);
  const fragment = new URLSearchParams(url.hash.slice(1));
  if (url.searchParams.has("error") || fragment.has("error"))
    throw new Error("This reset link has expired or is invalid. Request a new reset email.");
  const hash = url.searchParams.get("token_hash");
  if (hash) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: hash, type: "recovery" });
    if (error)
      throw new Error(
        "This reset link has expired or was already used. Request a new reset email.",
      );
  }
  let {
    data: { session },
    error,
  } = await supabase.auth.getSession();
  const code = url.searchParams.get("code");
  if (!session && code) {
    const result = await supabase.auth.exchangeCodeForSession(code);
    session = result.data.session;
    error = result.error;
  }
  if (error || !session)
    throw new Error(
      "Open the Reset password button in your email to set a new password. If the link expired, request a new one.",
    );
  const verified = await supabase.auth.getUser();
  if (verified.error || !verified.data.user)
    throw new Error("This reset link is no longer valid. Request a new reset email.");
  return verified.data.user;
}
export async function saveRecoveryPassword(password: string, confirmation: string) {
  if (!validNewPassword(password)) throw new Error(PASSWORD_REQUIREMENTS);
  if (password !== confirmation) throw new Error("Passwords do not match.");
  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw new Error(passwordErrorMessage(error));
  await signOutCurrentAccount();
}
