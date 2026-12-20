import { xn as e } from "./index-CNEeGKrp.js";
var t = {
    phoneDisplay: `+92 300 8523878`,
    phoneHref: `tel:+923008523878`,
    whatsappDisplay: `+92 305 5243737`,
    whatsappHref: `https://wa.me/923055243737`,
    email: `hello@hrwala.net`,
    emailHref: `mailto:hello@hrwala.net`,
  },
  n = [
    `Account & Login`,
    `Job Applications & Alerts`,
    `Job Posting & Candidates`,
    `Profile & CV`,
    `Messages & Notifications`,
    `HRwala Services & Certifications`,
    `Technical Issue`,
    `Other`,
  ],
  r = [
    `HRwala Job Portal`,
    `HRwala Software`,
    `HR All-in-One`,
    `Brand Standards`,
    `HR Certification`,
    `Your Advisor`,
    `Head Hunting`,
    `Hospitality Talent`,
    `Website & Mobile Experience`,
    `General Suggestion`,
  ],
  i = `hrwala-support-updated`,
  a = `hrwala-support-read`,
  o = `hrwala-read-support-tickets`;
function s(e) {
  return {
    id: e.id,
    userId: e.user_id,
    portalRole: e.portal_role,
    userName: e.user_name || ``,
    userEmail: e.user_email || ``,
    category: e.category || `General Support`,
    subject: e.subject || `Support Query`,
    status: e.status,
    lastSender: e.last_sender,
    lastMessageAt: e.last_message_at,
    createdAt: e.created_at,
    updatedAt: e.updated_at,
  };
}
function c(e) {
  return {
    id: e.id,
    ticketId: e.ticket_id,
    senderType: e.sender_type,
    senderId: e.sender_id,
    senderName: e.sender_name || (e.sender_type === `admin` ? `HRwala Support` : `User`),
    body: e.body,
    createdAt: e.created_at,
  };
}
function l(e) {
  return {
    id: e.id,
    userId: e.user_id,
    portalRole: e.portal_role,
    userName: e.user_name || ``,
    userEmail: e.user_email || ``,
    serviceTopic: e.service_topic || `HRwala Platform`,
    message: e.message,
    createdAt: e.created_at,
  };
}
function u(e, t) {
  let n = e?.code || ``,
    r = (e?.message || ``).toLowerCase();
  return n === `PGRST205` || n === `42P01` || r.includes(`could not find the table`)
    ? Error(
        `Help & Feedback is temporarily unavailable. Please contact hello@hrwala.net or use the contact options below.`,
      )
    : Error(e?.message || t);
}
async function d(t) {
  try {
    let { data: n, error: r } = await e.functions.invoke(`support-notify`, { body: t });
    return r ? { ok: !1, error: r.message } : n || { ok: !0 };
  } catch (e) {
    return { ok: !1, error: e instanceof Error ? e.message : `Email notification skipped.` };
  }
}
async function f() {
  let {
    data: { user: t },
    error: n,
  } = await e.auth.getUser();
  if (n || !t) return [];
  let { data: r, error: i } = await e
    .from(`hrwala_support_tickets`)
    .select(`*`)
    .eq(`user_id`, t.id)
    .order(`last_message_at`, { ascending: !1 });
  if (i) throw u(i, `Unable to load your support queries right now.`);
  return (r || []).map(s);
}
async function p(t) {
  if (!t) return [];
  let { data: n, error: r } = await e
    .from(`hrwala_support_messages`)
    .select(`*`)
    .eq(`ticket_id`, t)
    .order(`created_at`, { ascending: !0 });
  if (r) throw u(r, `Unable to load conversation messages.`);
  return (n || []).map(c);
}
async function m(t) {
  let n = t.subject.trim(),
    r = t.body.trim(),
    a = t.category.trim() || `General Support`;
  if (!n) throw Error(`Please enter a subject for your query.`);
  if (n.length > 240) throw Error(`Subject must be 240 characters or fewer.`);
  if (!r) throw Error(`Please describe how HRwala can help you.`);
  if (r.length > 5e3) throw Error(`Message must be 5,000 characters or fewer.`);
  let {
    data: { user: o },
    error: l,
  } = await e.auth.getUser();
  if (l || !o) throw Error(`Please sign in again to submit your query.`);
  let f = (o.email || ``).trim().toLowerCase(),
    p = (
      t.userName ||
      o.user_metadata?.full_name ||
      o.user_metadata?.name ||
      f.split(`@`)[0] ||
      `HRwala User`
    ).trim(),
    { data: m, error: h } = await e
      .from(`hrwala_support_tickets`)
      .insert({
        user_id: o.id,
        portal_role: t.role,
        user_name: p,
        user_email: f,
        category: a,
        subject: n,
        status: `open`,
        last_sender: `user`,
      })
      .select(`*`)
      .single();
  if (h || !m) throw u(h, `Could not create your support query. Please try again.`);
  let { data: g, error: _ } = await e
    .from(`hrwala_support_messages`)
    .insert({ ticket_id: m.id, sender_type: `user`, sender_id: o.id, sender_name: p, body: r })
    .select(`*`)
    .single();
  if (_ || !g) throw u(_, `Your query was created, but the message failed to save.`);
  let v = s(m),
    y = c(g);
  return (
    C(v.id, y.createdAt),
    window.dispatchEvent(new CustomEvent(i)),
    d({ event: `user_query`, ticketId: v.id, messageId: y.id }),
    { ticket: v, message: y }
  );
}
async function h(t) {
  let n = t.body.trim();
  if (!n) throw Error(`Please write a reply before sending.`);
  if (n.length > 5e3) throw Error(`Reply must be 5,000 characters or fewer.`);
  let {
    data: { user: r },
    error: a,
  } = await e.auth.getUser();
  if (a || !r) throw Error(`Please sign in again to send a reply.`);
  let o =
      t.senderName.trim() ||
      (t.senderType === `admin` ? `HRwala Support` : r.email?.split(`@`)[0] || `HRwala User`),
    { data: s, error: l } = await e
      .from(`hrwala_support_messages`)
      .insert({
        ticket_id: t.ticketId,
        sender_type: t.senderType,
        sender_id: r.id,
        sender_name: o,
        body: n,
      })
      .select(`*`)
      .single();
  if (l || !s) throw u(l, `Reply could not be sent. Please try again.`);
  let f = c(s);
  return (
    t.senderType === `user` && C(t.ticketId, f.createdAt),
    window.dispatchEvent(new CustomEvent(i)),
    {
      message: f,
      emailResult: await d({
        event: t.senderType === `admin` ? `admin_reply` : `user_reply`,
        ticketId: t.ticketId,
        messageId: f.id,
      }),
    }
  );
}
async function g(t, n) {
  let { error: r } = await e
    .from(`hrwala_support_tickets`)
    .update({ status: n, updated_at: new Date().toISOString() })
    .eq(`id`, t);
  if (r) throw u(r, `Unable to update ticket status.`);
  window.dispatchEvent(new CustomEvent(i));
}
async function _() {
  let {
    data: { user: t },
    error: n,
  } = await e.auth.getUser();
  if (n || !t) return [];
  let { data: r, error: i } = await e
    .from(`hrwala_feedback`)
    .select(`*`)
    .eq(`user_id`, t.id)
    .order(`created_at`, { ascending: !1 });
  if (i) throw u(i, `Unable to load your submitted feedback.`);
  return (r || []).map(l);
}
async function v(t) {
  let n = t.serviceTopic.trim() || `General Suggestion`,
    r = t.message.trim();
  if (!r) throw Error(`Please write your feedback or suggestion before sending.`);
  if (r.length > 5e3) throw Error(`Feedback must be 5,000 characters or fewer.`);
  let {
    data: { user: i },
    error: a,
  } = await e.auth.getUser();
  if (a || !i) throw Error(`Please sign in again to send feedback.`);
  let o = (i.email || ``).trim().toLowerCase(),
    s = (
      t.userName ||
      i.user_metadata?.full_name ||
      i.user_metadata?.name ||
      o.split(`@`)[0] ||
      `HRwala User`
    ).trim(),
    { data: c, error: f } = await e
      .from(`hrwala_feedback`)
      .insert({
        user_id: i.id,
        portal_role: t.role,
        user_name: s,
        user_email: o,
        service_topic: n,
        message: r,
      })
      .select(`*`)
      .single();
  if (f || !c) throw u(f, `Unable to send feedback right now. Please try again.`);
  let p = l(c);
  return (d({ event: `feedback`, feedbackId: p.id }), p);
}
async function y() {
  let { data: t, error: n } = await e.rpc(`is_hrwala_support_admin`);
  return !n && !!t;
}
async function b() {
  let { data: t, error: n } = await e
    .from(`hrwala_support_tickets`)
    .select(`*`)
    .order(`last_message_at`, { ascending: !1 });
  if (n) throw u(n, `Unable to load support desk tickets.`);
  return (t || []).map(s);
}
async function x() {
  let { data: t, error: n } = await e
    .from(`hrwala_feedback`)
    .select(`*`)
    .order(`created_at`, { ascending: !1 });
  if (n) throw u(n, `Unable to load submitted feedback.`);
  return (t || []).map(l);
}
function S() {
  try {
    let e = JSON.parse(localStorage.getItem(o) || `{}`);
    return e && typeof e == `object` && !Array.isArray(e) ? e : {};
  } catch {
    return {};
  }
}
function C(e, t) {
  if (!e) return;
  let n = t || new Date().toISOString();
  try {
    let t = S();
    if ((t[e] || ``) >= n) return;
    ((t[e] = n),
      localStorage.setItem(o, JSON.stringify(t)),
      window.dispatchEvent(new CustomEvent(a)));
  } catch {}
}
function w(e, t = S()) {
  return e.lastSender === `admin` && e.lastMessageAt > (t[e.id] || ``);
}
function T(e) {
  let t = S();
  return e.some((e) => w(e, t));
}
function E(t) {
  let n = crypto.randomUUID(),
    r = e
      .channel(`hrwala-support-${n}`)
      .on(
        `postgres_changes`,
        { event: `INSERT`, schema: `public`, table: `hrwala_support_messages` },
        t,
      )
      .on(`postgres_changes`, { event: `*`, schema: `public`, table: `hrwala_support_tickets` }, t)
      .subscribe(),
    o = () => t(),
    s = window.setInterval(() => {
      document.hidden || o();
    }, 2e4);
  return (
    window.addEventListener(i, o),
    window.addEventListener(a, o),
    () => {
      (window.clearInterval(s),
        e.removeChannel(r),
        window.removeEventListener(i, o),
        window.removeEventListener(a, o));
    }
  );
}
export {
  E as _,
  m as a,
  x as c,
  _ as d,
  f,
  v as g,
  h,
  y as i,
  b as l,
  S as m,
  n,
  T as o,
  C as p,
  t as r,
  w as s,
  r as t,
  p as u,
  g as v,
};
