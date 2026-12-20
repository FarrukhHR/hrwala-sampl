import { On as e, xn as t } from "./index-CNEeGKrp.js";
var n = `[HRWALA_POLICY_BLOCKED:`,
  r = {
    contact: `Sharing or requesting WhatsApp numbers, phone numbers, or email addresses is not permitted.`,
    external_link: `Sharing external messaging links or social media handles is not permitted.`,
    sensitive: `Sharing or requesting CNIC numbers, passwords, or verification codes (OTP) is not permitted.`,
    payment: `Requesting payments, fees, or mobile wallet / bank account transfers is not permitted.`,
  },
  i = {
    zero: `0`,
    oh: `0`,
    sifar: `0`,
    sifr: `0`,
    one: `1`,
    ek: `1`,
    aik: `1`,
    two: `2`,
    do: `2`,
    three: `3`,
    teen: `3`,
    four: `4`,
    char: `4`,
    chaar: `4`,
    five: `5`,
    panch: `5`,
    paanch: `5`,
    six: `6`,
    cheh: `6`,
    chay: `6`,
    chhe: `6`,
    seven: `7`,
    saat: `7`,
    eight: `8`,
    aath: `8`,
    ath: `8`,
    nine: `9`,
    nau: `9`,
  },
  a = { double: 2, triple: 3 };
function o(e) {
  let t = e.trim().split(/\s+/).filter(Boolean).slice(0, 22);
  return t.length === 0
    ? `•••••••• ••••••• ••••••`
    : t
        .map((e) => {
          let t = Math.max(4, Math.min(12, e.length));
          return `•`.repeat(t);
        })
        .join(` `)
        .slice(0, 140);
}
function s(e) {
  return e
    .replace(/\b\d{4}[-/.]\d{1,2}[-/.]\d{1,2}\b/g, ` `)
    .replace(/\b\d{1,2}[-/.]\d{1,2}[-/.]\d{2,4}\b/g, ` `)
    .replace(/\b\d{1,3}(?:,\d{3})+(?:\.\d+)?\b/g, ` `);
}
function c(e) {
  let t = e
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ` `)
      .split(/\s+/)
      .filter(Boolean),
    n = [],
    r = ``,
    o = !1,
    s = () => {
      (r.length > 0 && o && n.push(r), (r = ``), (o = !1));
    };
  for (let e = 0; e < t.length; e++) {
    let n = t[e],
      c = a[n];
    if (c && e + 1 < t.length) {
      let n = t[e + 1],
        a = i[n] ?? (/^\d$/.test(n) ? n : ``);
      if (a) {
        ((r += a.repeat(c)), (o = !0), e++);
        continue;
      }
    }
    if (i[n]) {
      ((r += i[n]), (o = !0));
      continue;
    }
    let l = /^[0-9ol]{2,}$/.test(n) && /\d/.test(n) ? n.replace(/o/g, `0`).replace(/l/g, `1`) : n;
    /^\d+$/.test(l) ? (l !== n && (o = !0), (r += l)) : s();
  }
  return (s(), n);
}
function l(e) {
  let t = e.toLowerCase();
  if (
    /\b(?:wa\.me|whatsapp\.com|chat\.whatsapp\.com)\b/i.test(t) ||
    /\bwhatsapp\s*(?:number|num|no\.?|#|id|account|pe|per|pr|par|pay)\b/i.test(t) ||
    /\b(?:apna|mera|apne|apni|send|share|give|drop|bhej\w*|dein|do|batayen|batao)\b[^.\n]{0,36}\bwhatsapp\b/i.test(
      t,
    ) ||
    /\b(?:whatsapp)\b[^.\n]{0,36}\b(?:share|send|give|drop|bhej\w*|kr\w*|kar\w*|kro|number|num|no\.?|#)\b/i.test(
      t,
    ) ||
    /\b(?:share|send|give|drop|apna|mera|bhej\w*)\s+(?:your\s+)?(?:phone|mobile|cell|contact|whatsapp)\s*(?:number|num|no\.?|#)\b/i.test(
      t,
    ) ||
    /\bapna\s+(?:phone|mobile|cell|contact)?\s*(?:number|num|no\.?)\s*(?:bhej\w*|send|share|do|dein|likh\w*|batayen|batao)\b/i.test(
      t,
    ) ||
    /\b(?:call|text|msg|message|contact|reach|ping)\s+me\s+(?:at|on)\s+(?:whatsapp|my\s+(?:phone|mobile|cell|number)|0?3\d{2}|\+?\d{2,})/i.test(
      t,
    )
  )
    return !0;
  let n = s(e);
  if (/(?:(?:\+|00)\s*92|(?:\b92)|(?:\b0))[\s().-]*3\d{2}(?:[\s().-]*\d){7}\b/.test(n)) return !0;
  let r = n.match(/\+\s*\d(?:[\s().-]*\d){8,14}/g);
  if (r && r.some((e) => e.replace(/\D/g, ``).length >= 9)) return !0;
  let i = n.match(/\b\d(?:[\s.-]*\d){9,14}\b/g);
  if (i)
    for (let e of i) {
      let t = e.replace(/\D/g, ``);
      if (t.length >= 10 && t.length <= 15) return !0;
    }
  let a = c(n);
  for (let e of a)
    if (e.length >= 8 || (e.length >= 7 && (e.startsWith(`03`) || e.startsWith(`923`)))) return !0;
  return !1;
}
function u(e) {
  return !!(
    /\b[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}\b/i.test(e) ||
    /\b[a-z0-9._%+-]+\s*(?:\(|\[)?\s*(?:at|@)\s*(?:\)|\])?\s*(?:gmail|yahoo|outlook|hotmail|live|icloud|proton|protonmail|ymail)\s*(?:\(|\[)?\s*(?:dot|\.)\s*(?:\)|\])?\s*[a-z]{2,}\b/i.test(
      e,
    ) ||
    /\b(?:gmail|yahoo|outlook|hotmail)\s+(?:dot)\s+(?:com|net|org|pk)\b/i.test(e)
  );
}
function d(e) {
  return (
    /\b(?:wa\.me|t\.me|telegram\.me|signal\.me|discord\.gg|instagram\.com|facebook\.com|fb\.com|snapchat\.com|tiktok\.com|twitter\.com|x\.com)\/\S*/i.test(
      e,
    ) ||
    /\bskype\s*[:\-]\s*\S+/i.test(e) ||
    /\b(?:dm|message|add|reach|follow|inbox|contact)\s+(?:me\s+)?(?:on|at)\s+(?:insta|instagram|fb|facebook|telegram|snapchat|discord|signal|tiktok)\b/i.test(
      e,
    )
  );
}
function f(e) {
  return !!(
    /\b\d{5}-\d{7}-\d\b/.test(e) ||
    /\b(?:cnic|id\s*card|national\s*id|nic)\b[^.\n]{0,24}\b\d{13}\b/i.test(e) ||
    /\b(?:share|send|give|enter|provide|tell|bhej\w*|do|dein)\b[^.\n]{0,28}\b(?:otp|verification\s*code|password|pin\s*code)\b/i.test(
      e,
    ) ||
    /\b(?:my\s+(?:otp|password)|otp\s*(?:is|:))\b/i.test(e)
  );
}
function p(e) {
  return /\b(?:jazzcash|easypaisa|sadapay|nayapay|iban|bank\s*account|account\s*(?:number|no\.?|#)|registration\s*fee|security\s*fee|processing\s*fee|pay\s*(?:a\s*)?fee|transfer\s*money|send\s*money|advance\s*payment)\b/i.test(
    e,
  );
}
function m(e) {
  let t = (e || ``).trim();
  if (!t) return { blocked: !1 };
  if (t.startsWith(`[HRWALA_POLICY_BLOCKED:`)) {
    let e = t.indexOf(`]`),
      n = e > 23 ? t.slice(23, e).trim() : `contact`,
      i = n === `external_link` || n === `sensitive` || n === `payment` ? n : `contact`,
      a = e > -1 ? t.slice(e + 1).trim() : ``;
    return { blocked: !0, category: i, reason: r[i], blurredMask: a || `•••••••• ••••••• ••••••` };
  }
  return l(t) || u(t)
    ? { blocked: !0, category: `contact`, reason: r.contact, blurredMask: o(t) }
    : d(t)
      ? { blocked: !0, category: `external_link`, reason: r.external_link, blurredMask: o(t) }
      : f(t)
        ? { blocked: !0, category: `sensitive`, reason: r.sensitive, blurredMask: o(t) }
        : p(t)
          ? { blocked: !0, category: `payment`, reason: r.payment, blurredMask: o(t) }
          : { blocked: !1 };
}
function h(e) {
  let t = e.trim(),
    r = m(t);
  return r.blocked
    ? { textToStore: `${n}${r.category || `contact`}] ${r.blurredMask || o(t)}`, policy: r }
    : { textToStore: t, policy: r };
}
var g = `hrwala-messages-updated`;
function _(e) {
  return (e || []).map((e) => ({
    id: e.id,
    applicationId: e.application_id,
    senderId: e.sender_id,
    body: e.body.replace(/\bhrwala\s+hiring team\b/gi, `HRwala Team`),
    createdAt: e.created_at,
    applicationStatus: e.application_status,
  }));
}
async function v(e) {
  let n = [...new Set(e.filter((e) => e.startsWith(`direct:`)).map((e) => e.slice(7)))],
    r = [];
  for (let e = 0; e < n.length; e += 100)
    for (let i = 0; ; i += 500) {
      let { data: a, error: o } = await t
        .from(`hrwala_direct_messages`)
        .select(`id,thread_id,sender_id,body,created_at`)
        .in(`thread_id`, n.slice(e, e + 100))
        .order(`created_at`)
        .order(`id`)
        .range(i, i + 499);
      if (o) throw Error(`Direct messages could not be loaded.`);
      if (
        (r.push(
          ...(a || []).map((e) => ({
            id: e.id,
            applicationId: `direct:${e.thread_id}`,
            senderId: e.sender_id,
            body: e.body,
            createdAt: e.created_at,
          })),
        ),
        !a || a.length < 500)
      )
        break;
    }
  let i = [...new Set(e.filter((e) => e && !e.startsWith(`direct:`)))];
  if (!i.length) return r;
  let a = [...r];
  for (let e = 0; e < i.length; e += 100)
    for (let n = 0; ; n += 500) {
      let r = (r) =>
          t
            .from(`hrwala_messages`)
            .select(
              r
                ? `id,application_id,sender_id,body,created_at,application_status`
                : `id,application_id,sender_id,body,created_at`,
            )
            .in(`application_id`, i.slice(e, e + 100))
            .order(`created_at`, { ascending: !0 })
            .order(`id`)
            .range(n, n + 499),
        { data: o, error: s } = await r(!0);
      if (
        (s &&
          (s.code === `42703` || s.message?.includes(`application_status`)) &&
          ({ data: o, error: s } = await r(!1)),
        s)
      )
        throw Error(`Messages could not be loaded. Please try again.`);
      if ((a.push(..._(o)), !o || o.length < 500)) break;
    }
  return a.sort((e, t) => e.createdAt.localeCompare(t.createdAt) || e.id.localeCompare(t.id));
}
async function y(e, n, r = crypto.randomUUID()) {
  let i = n.trim();
  if (!i) throw Error(`Please enter a message.`);
  if (i.length > 5e3) throw Error(`Messages must be 5,000 characters or fewer.`);
  let {
    data: { user: a },
    error: o,
  } = await t.auth.getUser();
  if (o || !a) throw Error(`Please sign in again to send a message.`);
  let { textToStore: s } = h(i),
    c = e.startsWith(`direct:`),
    { data: l, error: u } = await t
      .from(c ? `hrwala_direct_messages` : `hrwala_messages`)
      .insert({
        id: r,
        ...(c ? { thread_id: e.slice(7) } : { application_id: e }),
        sender_id: a.id,
        body: s,
      })
      .select(
        c
          ? `id,thread_id,sender_id,body,created_at`
          : `id,application_id,sender_id,body,created_at`,
      )
      .single();
  if (u || !l) throw Error(`Your message could not be sent. Please try again.`);
  window.dispatchEvent(new CustomEvent(g));
  let d = l;
  return _([{ ...d, application_id: c ? `direct:${d.thread_id}` : d.application_id }])[0];
}
function b(e) {
  let n = t
      .channel(`hrwala-messages-${crypto.randomUUID()}`)
      .on(`postgres_changes`, { event: `INSERT`, schema: `public`, table: `hrwala_messages` }, e)
      .on(
        `postgres_changes`,
        { event: `INSERT`, schema: `public`, table: `hrwala_direct_messages` },
        e,
      )
      .subscribe(),
    r = () => e(),
    i = (e) => {
      (e.key && e.key !== `hrwala-messages-last-sent`) || r();
    },
    a = window.setInterval(() => {
      document.hidden || r();
    }, 15e3);
  return (
    window.addEventListener(g, r),
    window.addEventListener(`storage`, i),
    () => {
      (window.clearInterval(a),
        t.removeChannel(n),
        window.removeEventListener(g, r),
        window.removeEventListener(`storage`, i));
    }
  );
}
var x = `hrwala-notified-messages:`;
function S(e) {
  if (!e) return new Set();
  try {
    let t = JSON.parse(localStorage.getItem(`${x}${e}`) || `[]`);
    return Array.isArray(t) ? new Set(t.filter((e) => typeof e == `string`)) : new Set();
  } catch {
    return new Set();
  }
}
function C(e, t) {
  if (e && t)
    try {
      let n = S(e);
      n.add(t);
      let r = [...n].slice(-200);
      localStorage.setItem(`${x}${e}`, JSON.stringify(r));
    } catch {}
}
function w(e, t = 3e5) {
  let n = Date.parse(e);
  return Number.isFinite(n) && Date.now() - n <= t;
}
var T = e({ startEmployeeConversation: () => E });
async function E(e, n) {
  let { data: r, error: i } = await t.rpc(`hrwala_start_employee_conversation`, { employee_id: e });
  if (i || !r)
    throw Error(
      i?.code === `42501`
        ? `Please sign in to a verified employer account to message employees.`
        : `Messaging is unavailable. Please try again.`,
    );
  let a = `direct:${r}`;
  return (await y(a, n), a);
}
async function D() {
  let { data: e, error: n } = await t.rpc(`hrwala_list_direct_conversations`);
  if (n?.code === `PGRST202` || n?.code === `42883`) return [];
  if (n) throw Error(`Direct conversations could not be loaded. Please try again.`);
  return (e || []).map((e) => ({
    id: `direct:${e.id}`,
    jobId: ``,
    jobTitle: `Direct conversation`,
    jobCategory: ``,
    companyName: e.company_name,
    jobLocation: ``,
    appliedDate: ``,
    appliedAt: e.created_at,
    status: `Viewed`,
    candidateSource: `self`,
    candidateName: e.candidate_name,
    candidateEmail: ``,
    candidateCity: ``,
    candidateHeadline: ``,
    avatarUrl: e.photo_url,
    candidateId: e.candidate_id,
    employerId: e.employer_id,
    profile: {
      draft: { fullName: e.candidate_name },
      photoUrl: e.photo_url,
      academics: [],
      certifications: [],
      professions: [],
      experiences: [],
      expertise: [],
      skills: [],
      sector: ``,
      experienceYears: 0,
      educationLevel: ``,
      license: ``,
    },
  }));
}
export { C as a, b as c, v as i, m as l, D as n, S as o, w as r, y as s, T as t };
