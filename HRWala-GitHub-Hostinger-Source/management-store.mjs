import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const MANAGER_EMAIL = "farrukhchohdary@gmail.com";
const MANAGER_CRED_HASH = "97e2598ab2c09ecd232d6c1bf9557ac13fa91f79bec7eb7fe0b669cd3faed175";
const MAX_BODY = 524288;
const MAX_ACCOUNTS = 500;
const TOKEN_TTL_SECONDS = 2592000; // 30 days

const ALLOWED_ORIGINS = new Set([
  "https://hrwala.net",
  "https://www.hrwala.net",
  "http://localhost:5173",
  "http://localhost:8443",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:8443",
]);

const rootDir = path.dirname(fileURLToPath(import.meta.url));
const vaultDir = path.resolve(rootDir, ".hrwala-mgmt-private");
const vaultFile = path.join(vaultDir, "vault.enc");

const vaultKey = crypto
  .createHash("sha256")
  .update(`hrwala-mgmt-vault-key:${MANAGER_CRED_HASH}`)
  .digest();
const tokenKey = crypto
  .createHash("sha256")
  .update(`hrwala-mgmt-token-key:${MANAGER_CRED_HASH}`)
  .digest();

let writeQueue = Promise.resolve();

function base64urlEncode(buffer) {
  return Buffer.from(buffer).toString("base64url");
}

function base64urlDecode(str) {
  return Buffer.from(String(str || ""), "base64url");
}

function safeEqual(a, b) {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function verifyCredentials(email, password) {
  const normalized = String(email || "").trim().toLowerCase();
  if (normalized !== MANAGER_EMAIL) return false;
  const digest = crypto
    .createHash("sha256")
    .update(`hrwala-mgmt:${normalized}:${String(password || "")}`)
    .digest("hex");
  return safeEqual(digest, MANAGER_CRED_HASH);
}

function issueToken(email) {
  const now = Math.floor(Date.now() / 1000);
  const encoded = base64urlEncode(
    JSON.stringify({ sub: email, iat: now, exp: now + TOKEN_TTL_SECONDS }),
  );
  const sig = base64urlEncode(crypto.createHmac("sha256", tokenKey).update(encoded).digest());
  return `${encoded}.${sig}`;
}

function verifyBearerToken(authHeader) {
  const match = /^Bearer\s+([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/.exec(String(authHeader || "").trim());
  if (!match) return false;
  const [encoded, sig] = match[1].split(".");
  const expected = base64urlEncode(crypto.createHmac("sha256", tokenKey).update(encoded).digest());
  if (!safeEqual(sig, expected)) return false;
  try {
    const claims = JSON.parse(base64urlDecode(encoded).toString("utf8"));
    return (
      String(claims?.sub || "").trim().toLowerCase() === MANAGER_EMAIL &&
      Number(claims?.exp || 0) > Math.floor(Date.now() / 1000)
    );
  } catch {
    return false;
  }
}

function sanitizeStr(value, maxLen) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLen);
}

function sanitizeAccount(item) {
  if (!item || typeof item !== "object" || Array.isArray(item)) return null;
  const email = sanitizeStr(item.email, 200).toLowerCase();
  const type = String(item.type || "");
  if (!email || !["candidate", "company"].includes(type)) return null;
  const account = {
    id: sanitizeStr(item.id, 100) || crypto.randomBytes(16).toString("hex"),
    userId: sanitizeStr(item.userId, 100),
    email,
    name: sanitizeStr(item.name, 200) || email,
    type,
    createdAt: sanitizeStr(item.createdAt, 64) || new Date().toISOString(),
    secret: sanitizeStr(item.secret, 1024),
  };
  const accessToken = sanitizeStr(item.accessToken, 8192);
  const refreshToken = sanitizeStr(item.refreshToken, 2048);
  if (accessToken) account.accessToken = accessToken;
  if (refreshToken) account.refreshToken = refreshToken;
  if (typeof item.emailConfirmed === "boolean") account.emailConfirmed = item.emailConfirmed;
  return account;
}

async function readAccounts() {
  try {
    const raw = await fs.readFile(vaultFile, "utf8");
    const envelope = JSON.parse(raw);
    if (!envelope || envelope.v !== 1) return [];
    const iv = base64urlDecode(envelope.iv);
    const tag = base64urlDecode(envelope.tag);
    const ciphertext = base64urlDecode(envelope.data);
    const decipher = crypto.createDecipheriv("aes-256-gcm", vaultKey, iv);
    decipher.setAuthTag(tag);
    const plain = Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString("utf8");
    const parsed = JSON.parse(plain);
    if (!parsed || !Array.isArray(parsed.accounts)) return [];
    return parsed.accounts.map(sanitizeAccount).filter(Boolean).slice(0, MAX_ACCOUNTS);
  } catch {
    return [];
  }
}

async function writeAccounts(accounts) {
  await fs.mkdir(vaultDir, { recursive: true, mode: 0o700 });
  const trimmed = accounts.slice(0, MAX_ACCOUNTS);
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", vaultKey, iv);
  const plain = JSON.stringify({ accounts: trimmed });
  const ciphertext = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  const envelope = JSON.stringify({
    v: 1,
    iv: base64urlEncode(iv),
    tag: base64urlEncode(tag),
    data: base64urlEncode(ciphertext),
  });
  const tmpFile = `${vaultFile}.tmp.${crypto.randomBytes(6).toString("hex")}`;
  await fs.writeFile(tmpFile, envelope, { mode: 0o600 });
  await fs.rename(tmpFile, vaultFile);
}

function withVault(fn) {
  const run = writeQueue.then(async () => {
    const current = await readAccounts();
    return fn(current, writeAccounts);
  });
  writeQueue = run.catch(() => {});
  return run;
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY) {
        reject(Object.assign(new Error("Request payload too large."), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}"));
      } catch {
        reject(Object.assign(new Error("Invalid JSON payload."), { status: 400 }));
      }
    });
    req.on("error", reject);
  });
}

export async function handleManagementStore(req, res) {
  const reply = (status, body) => {
    res.writeHead(status, {
      "Content-Type": "application/json; charset=UTF-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      Vary: "Origin",
    });
    res.end(JSON.stringify(body));
  };

  const origin = req.headers.origin || "";
  if (origin) {
    if (!ALLOWED_ORIGINS.has(origin)) {
      reply(403, { ok: false, error: "Origin not allowed." });
      return;
    }
    res.setHeader("Access-Control-Allow-Origin", origin);
  }

  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      Vary: "Origin",
    });
    res.end();
    return;
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST, OPTIONS");
    reply(405, { ok: false, error: "Method not allowed." });
    return;
  }

  let payload;
  try {
    payload = await readJsonBody(req);
  } catch (err) {
    reply(err?.status || 400, { ok: false, error: err?.message || "Invalid request." });
    return;
  }

  const action = String(payload?.action || "");

  if (action === "login") {
    if (!verifyCredentials(payload?.email, payload?.password)) {
      reply(401, { ok: false, error: "Invalid email or password." });
      return;
    }
    const token = issueToken(MANAGER_EMAIL);
    const accounts = await withVault((current) => current);
    reply(200, { ok: true, token, accounts });
    return;
  }

  if (!verifyBearerToken(req.headers.authorization)) {
    reply(401, { ok: false, error: "Session expired. Please log in again." });
    return;
  }

  if (action === "list") {
    const accounts = await withVault((current) => current);
    reply(200, { ok: true, accounts });
    return;
  }

  if (action === "upsert") {
    const incoming = sanitizeAccount(payload?.account);
    if (!incoming) {
      reply(400, { ok: false, error: "Invalid account payload." });
      return;
    }
    const accounts = await withVault(async (current, write) => {
      let existing = null;
      const filtered = [];
      for (const item of current) {
        if (item.email === incoming.email) {
          existing = item;
          continue;
        }
        filtered.push(item);
      }
      if (existing) {
        if (!incoming.userId && existing.userId) incoming.userId = existing.userId;
        if (!incoming.secret && existing.secret) incoming.secret = existing.secret;
        if (!incoming.accessToken && existing.accessToken)
          incoming.accessToken = existing.accessToken;
        if (!incoming.refreshToken && existing.refreshToken)
          incoming.refreshToken = existing.refreshToken;
      }
      const next = [incoming, ...filtered].slice(0, MAX_ACCOUNTS);
      await write(next);
      return next;
    });
    reply(200, { ok: true, accounts });
    return;
  }

  if (action === "merge") {
    if (!Array.isArray(payload?.accounts)) {
      reply(400, { ok: false, error: "Invalid accounts list." });
      return;
    }
    const accounts = await withVault(async (current, write) => {
      const byEmail = new Map();
      const order = [];
      for (const item of current) {
        byEmail.set(item.email, { ...item });
        order.push(item.email);
      }
      let changed = false;
      for (const rawItem of payload.accounts) {
        const item = sanitizeAccount(rawItem);
        if (!item) continue;
        if (!byEmail.has(item.email)) {
          byEmail.set(item.email, item);
          order.push(item.email);
          changed = true;
        } else {
          const existing = byEmail.get(item.email);
          if (!existing.userId && item.userId) {
            existing.userId = item.userId;
            changed = true;
          }
          if (!existing.secret && item.secret) {
            existing.secret = item.secret;
            changed = true;
          }
          if (!existing.accessToken && item.accessToken) {
            existing.accessToken = item.accessToken;
            changed = true;
          }
          if (!existing.refreshToken && item.refreshToken) {
            existing.refreshToken = item.refreshToken;
            changed = true;
          }
        }
      }
      const next = order.map((email) => byEmail.get(email)).slice(0, MAX_ACCOUNTS);
      if (changed) await write(next);
      return next;
    });
    reply(200, { ok: true, accounts });
    return;
  }

  if (action === "delete") {
    const id = sanitizeStr(payload?.id, 100);
    const email = sanitizeStr(payload?.email, 200).toLowerCase();
    if (!id && !email) {
      reply(400, { ok: false, error: "Account identifier required." });
      return;
    }
    const accounts = await withVault(async (current, write) => {
      const next = current.filter(
        (item) => !(id && item.id === id) && !(email && item.email === email),
      );
      if (next.length !== current.length) await write(next);
      return next;
    });
    reply(200, { ok: true, accounts });
    return;
  }

  if (action === "tokens") {
    const id = sanitizeStr(payload?.id, 100);
    const userId = sanitizeStr(payload?.userId, 100);
    const email = sanitizeStr(payload?.email, 200).toLowerCase();
    const accessToken = sanitizeStr(payload?.accessToken, 8192);
    const refreshToken = sanitizeStr(payload?.refreshToken, 2048);
    if (!refreshToken) {
      reply(200, { ok: true });
      return;
    }
    await withVault(async (current, write) => {
      let changed = false;
      const next = current.map((item) => {
        const matches =
          (id && item.id === id) ||
          (userId && item.userId && item.userId === userId) ||
          (email && item.email === email);
        if (!matches) return item;
        changed = true;
        return {
          ...item,
          ...(userId && !item.userId ? { userId } : {}),
          accessToken,
          refreshToken,
        };
      });
      if (changed) await write(next);
    });
    reply(200, { ok: true });
    return;
  }

  reply(400, { ok: false, error: "Unknown action." });
}
