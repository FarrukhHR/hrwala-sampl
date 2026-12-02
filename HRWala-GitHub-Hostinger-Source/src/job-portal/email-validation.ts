import type { PortalRole } from "./auth-role";

export const PERSONAL_EMAIL_DOMAINS = new Set<string>([
  "gmail.com",
  "googlemail.com",
  "outlook.com",
  "hotmail.com",
  "hotmail.co.uk",
  "hotmail.fr",
  "live.com",
  "live.co.uk",
  "msn.com",
  "yahoo.com",
  "yahoo.co.uk",
  "yahoo.co.in",
  "yahoo.ca",
  "yahoo.com.pk",
  "yahoo.pk",
  "ymail.com",
  "rocketmail.com",
  "icloud.com",
  "me.com",
  "mac.com",
  "proton.me",
  "protonmail.com",
  "pm.me",
  "aol.com",
  "gmx.com",
  "gmx.net",
  "mail.com",
  "fastmail.com",
  "zoho.com",
  "zohomail.com",
  "yandex.com",
  "yandex.ru",
  "rediffmail.com",
  "tutanota.com",
  "tuta.io",
  "hey.com",
]);

export const DISPOSABLE_OR_FAKE_DOMAINS = new Set<string>([
  "example.com",
  "example.org",
  "example.net",
  "test.com",
  "test.org",
  "test.net",
  "fake.com",
  "fake.org",
  "dummy.com",
  "sample.com",
  "demo.com",
  "invalid.com",
  "localhost",
  "foo.com",
  "bar.com",
  "none.com",
  "abc.com",
  "xyz.com",
  "mailinator.com",
  "guerrillamail.com",
  "guerrillamail.org",
  "guerrillamail.net",
  "sharklasers.com",
  "grr.la",
  "tempmail.com",
  "temp-mail.org",
  "temp-mail.io",
  "10minutemail.com",
  "10minutemail.net",
  "yopmail.com",
  "yopmail.fr",
  "yopmail.net",
  "trashmail.com",
  "trashmail.net",
  "throwawaymail.com",
  "dispostable.com",
  "getnada.com",
  "nada.email",
  "fakeinbox.com",
  "mohmal.com",
  "emailondeck.com",
  "mintemail.com",
  "spamgourmet.com",
  "maildrop.cc",
  "harakirimail.com",
  "mailnesia.com",
  "mytemp.email",
  "tempail.com",
  "tmpmail.org",
  "tmpmail.net",
  "burnermail.io",
  "inboxkitten.com",
  "getairmail.com",
  "crazymailing.com",
  "discard.email",
  "tempr.email",
  "dropmail.me",
  "moakt.com",
  "mailcatch.com",
  "spam4.me",
]);

const EMAIL_FORMAT_RE =
  /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;

function isDisposableOrFake(domain: string): boolean {
  for (const blocked of DISPOSABLE_OR_FAKE_DOMAINS) {
    if (domain === blocked || domain.endsWith(`.${blocked}`)) {
      return true;
    }
  }
  return false;
}

export function validateRoleEmailSync(
  email: string,
  role: PortalRole,
): { ok: true; domain: string } | { ok: false; message: string } {
  const normalized = email.trim().toLowerCase();
  if (!normalized || !EMAIL_FORMAT_RE.test(normalized)) {
    return { ok: false, message: "Please enter a valid, original email address." };
  }

  const atIndex = normalized.lastIndexOf("@");
  const local = normalized.slice(0, atIndex);
  const domain = normalized.slice(atIndex + 1);
  const labels = domain.split(".");
  const tld = labels[labels.length - 1] || "";

  if (
    !local ||
    local.startsWith(".") ||
    local.endsWith(".") ||
    local.includes("..") ||
    !/^[a-z]{2,}$/i.test(tld)
  ) {
    return { ok: false, message: "Please enter a valid, original email address." };
  }

  if (isDisposableOrFake(domain)) {
    return {
      ok: false,
      message:
        "Temporary, fake, or disposable email addresses are not allowed. Please use an original email address.",
    };
  }

  if (role === "candidate" && !PERSONAL_EMAIL_DOMAINS.has(domain)) {
    return {
      ok: false,
      message:
        "Employees must use an original personal email address (e.g., Gmail, Outlook, Yahoo, or iCloud). Business emails are not allowed here.",
    };
  }

  if (role === "employer" && PERSONAL_EMAIL_DOMAINS.has(domain)) {
    return {
      ok: false,
      message:
        "Employers must use an original business email address (e.g., name@yourcompany.com). Personal emails like Gmail, Yahoo, or Outlook are not allowed.",
    };
  }

  return { ok: true, domain };
}

type DnsJsonResponse = {
  Status?: number;
  Answer?: Array<{ type?: number; data?: string }>;
};

async function queryDnsMx(endpoint: string, signal: AbortSignal): Promise<boolean | null> {
  const response = await fetch(endpoint, {
    headers: { Accept: "application/dns-json" },
    signal,
  });
  if (!response.ok) return null;
  const payload = (await response.json()) as DnsJsonResponse;
  if (payload.Status === 3) return false;
  if (payload.Status === 0) {
    const records = Array.isArray(payload.Answer) ? payload.Answer : [];
    const hasActiveMx = records.some(record => {
      if (record.type !== 15) return false;
      const data = String(record.data || "").trim();
      return Boolean(data) && data !== "0 .";
    });
    return hasActiveMx;
  }
  return null;
}

export async function verifyDomainHasMailServer(domain: string): Promise<boolean | null> {
  const encoded = encodeURIComponent(domain);
  const endpoints = [
    `https://cloudflare-dns.com/dns-query?name=${encoded}&type=MX`,
    `https://dns.google/resolve?name=${encoded}&type=MX`,
  ];

  for (const endpoint of endpoints) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 3500);
    try {
      const result = await queryDnsMx(endpoint, controller.signal);
      window.clearTimeout(timer);
      if (result !== null) return result;
    } catch {
      window.clearTimeout(timer);
    }
  }

  return null;
}

export async function validateRoleEmail(
  email: string,
  role: PortalRole,
): Promise<{ ok: true } | { ok: false; message: string }> {
  const sync = validateRoleEmailSync(email, role);
  if (!sync.ok) return sync;

  if (role === "employer") {
    const hasMx = await verifyDomainHasMailServer(sync.domain);
    if (hasMx === false) {
      return {
        ok: false,
        message:
          "This business email domain could not be verified as an active mail domain. Please enter an original company email address.",
      };
    }
  }

  return { ok: true };
}
