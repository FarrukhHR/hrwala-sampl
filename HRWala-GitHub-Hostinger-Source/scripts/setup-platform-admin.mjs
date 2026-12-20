import { createClient } from "@supabase/supabase-js";
import { stdin, stdout } from "node:process";
import readline from "node:readline";
const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key)
  throw Error(
    "Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in your local terminal. Never use a VITE service key.",
  );
const client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
async function password() {
  if (process.env.HRWALA_ADMIN_PASSWORD) return process.env.HRWALA_ADMIN_PASSWORD;
  if (!stdin.isTTY) throw Error("Use an interactive terminal for the password.");
  stdout.write("Admin password (hidden): ");
  readline.emitKeypressEvents(stdin);
  stdin.setRawMode(true);
  stdin.resume();
  return new Promise((resolve, reject) => {
    let value = "";
    const listener = (text, key) => {
      if (key?.ctrl && key.name === "c") {
        cleanup();
        reject(Error("Cancelled"));
      } else if (key?.name === "return") {
        cleanup();
        resolve(value);
      } else if (key?.name === "backspace") value = value.slice(0, -1);
      else if (text && !key?.ctrl) value += text;
    };
    function cleanup() {
      stdin.off("keypress", listener);
      stdin.setRawMode(false);
      stdin.pause();
      stdout.write("\n");
    }
    stdin.on("keypress", listener);
  });
}
const email = "adminhrwala@gmail.com";
let user;
for (let page = 1; ; page++) {
  const { data, error } = await client.auth.admin.listUsers({ page, perPage: 1000 });
  if (error) throw Error("Could not read accounts. Check your backend credentials.");
  user = data.users.find((u) => u.email?.toLowerCase() === email);
  if (user || data.users.length < 1000) break;
}
if (!user) {
  const secret = await password();
  if (secret.length < 12) throw Error("Use at least 12 characters.");
  const { data, error } = await client.auth.admin.createUser({
    email,
    password: secret,
    email_confirm: true,
    user_metadata: { full_name: "HRWala Administrator" },
  });
  if (error) throw Error("Admin account creation failed: " + error.message);
  user = data.user;
} else if (process.argv.includes("--reset-password")) {
  const secret = await password();
  if (secret.length < 12) throw Error("Use at least 12 characters.");
  const { error } = await client.auth.admin.updateUserById(user.id, {
    password: secret,
    email_confirm: true,
  });
  if (error) throw Error("Password update failed.");
}
const { error } = await client.rpc("hrwala_grant_platform_admin", { target: user.id });
if (error)
  throw Error("Admin access could not be granted. Apply 20261214_platform_admin.sql first.");
console.log("Admin access configured. Open /admin-dashboard and sign in.");
