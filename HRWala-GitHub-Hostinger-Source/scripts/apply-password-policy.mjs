// Management token belongs in the local environment, never in VITE_* or chat.
// Implements the requested six-character/four-character-class password policy.
const token = process.env.SUPABASE_ACCESS_TOKEN;
if (!token) {
  console.error(
    "SUPABASE_ACCESS_TOKEN is required in your local environment. Alternatively set minimum length 6, all four character classes, and disable the leaked-password check in Supabase Auth password settings.",
  );
  process.exit(2);
}
const policy = {
  password_min_length: 6,
  password_required_characters:
    "abcdefghijklmnopqrstuvwxyz:ABCDEFGHIJKLMNOPQRSTUVWXYZ:0123456789:!@#$%^&*()_+-=[]{};'\\:\"|<>?,./`~",
  password_hibp_enabled: false,
};
const response = await fetch(
  "https://api.supabase.com/v1/projects/tuoefnaaroqhguyuwson/config/auth",
  {
    method: "PATCH",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(policy),
  },
);
if (!response.ok) {
  console.error(`Auth password settings update failed (HTTP ${response.status}).`);
  process.exit(1);
}
const applied = await response.json();
for (const [key, value] of Object.entries(policy)) {
  if (applied[key] !== value) {
    console.error(`Auth service did not confirm setting ${key}.`);
    process.exit(1);
  }
}
console.log(
  "Requested password policy applied and confirmed. CAPTCHA and other Auth controls were not changed.",
);
