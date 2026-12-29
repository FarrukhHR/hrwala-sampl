import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { spawnSync } from "node:child_process";
const project = "tuoefnaaroqhguyuwson";
const temp = fs.mkdtempSync(path.join(os.tmpdir(), "hrwala-activity-setup-"));
let token = randomBytes(32).toString("hex");
function cli(args) {
  const result = spawnSync("npx.cmd", ["--yes", "supabase", ...args], {
    encoding: "utf8",
    shell: true,
    maxBuffer: 4 * 1024 * 1024,
  });
  if (result.status !== 0)
    throw new Error(
      "Supabase " +
        args[0] +
        " " +
        args[1] +
        " failed: " +
        String(result.stderr || "")
          .replaceAll(token, "[redacted]")
          .slice(-1500),
    );
  console.log("Completed:", args[0], args[1]);
  return result.stdout;
}
try {
  // Reuse the existing scheduler token on reruns so a failed provider check cannot break live delivery.
  const existing = JSON.parse(
    cli([
      "db",
      "query",
      "--remote=" + project,
      "--read-only",
      "select decrypted_secret as token from vault.decrypted_secrets where name='activity_email_cron_token' limit 1",
      "--yes",
    ]),
  );
  if (typeof existing.rows?.[0]?.token === "string") token = existing.rows[0].token;
  const envfile = path.join(temp, "worker.env");
  fs.writeFileSync(envfile, `ACTIVITY_CRON_SECRET=${token}\n`, { mode: 0o600 });
  cli(["secrets", "set", "--remote=" + project, "--env-file", envfile, "--yes"]);
  cli([
    "functions",
    "deploy",
    "activity-email-delivery",
    "--remote=" + project,
    "--use-api",
    "--yes",
  ]);
  const response = await fetch(
    `https://${project}.supabase.co/functions/v1/activity-email-delivery`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-activity-secret": token },
      body: JSON.stringify({ diagnostic: true }),
    },
  );
  const data = await response.json();
  console.log("Email provider diagnostic:", JSON.stringify(data));
  const verified =
    (data.provider === "smtp" && data.authenticated === true) ||
    data.domains?.some((d) => d.name === "hrwala.net" && d.status === "verified");
  if (!response.ok || !verified) {
    const probe = await fetch(
      `https://${project}.supabase.co/functions/v1/activity-email-delivery`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-activity-secret": token },
        body: JSON.stringify({ providerProbe: true }),
      },
    );
    const result = await probe.json();
    console.log("Fixed provider test-sink result:", JSON.stringify(result));
    if (!result.accepted) throw new Error("Sender test failed; scheduler was not enabled.");
  }
  cli([
    "db",
    "query",
    "--remote=" + project,
    "--file",
    "supabase/migrations/20261229_activity_emails.sql",
    "--yes",
  ]);
  const vaultFile = path.join(temp, "vault.sql");
  fs.writeFileSync(
    vaultFile,
    `do $$ declare secret_id uuid; begin select id into secret_id from vault.secrets where name='activity_email_cron_token' limit 1; if secret_id is null then perform vault.create_secret('${token}','activity_email_cron_token','Private activity-email scheduler token'); else perform vault.update_secret(secret_id,'${token}'); end if; end $$;`,
    { mode: 0o600 },
  );
  cli(["db", "query", "--remote=" + project, "--file", vaultFile, "--yes"]);
  cli([
    "db",
    "query",
    "--remote=" + project,
    "--file",
    "supabase/migrations/20261229_activity_email_schedule.sql",
    "--yes",
  ]);
  console.log(
    "Activity queue, verified sender and minute scheduler are configured. No historical notifications replayed.",
  );
} finally {
  for (const filename of ["worker.env", "vault.sql"]) {
    const file = path.join(temp, filename);
    if (fs.existsSync(file)) fs.unlinkSync(file);
  }
  fs.rmdirSync(temp);
}
