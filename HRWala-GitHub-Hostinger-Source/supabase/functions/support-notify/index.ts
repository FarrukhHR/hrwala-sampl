import { createClient } from "npm:@supabase/supabase-js@2";
import nodemailer from "npm:nodemailer@10.6.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

type NotifyEvent = "admin_reply" | "user_query" | "user_reply" | "feedback";

type NotifyPayload = {
  event: NotifyEvent;
  ticketId?: string;
  messageId?: string;
  feedbackId?: string;
};

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function escapeHtml(value: unknown): string {
  return String(value ?? "").replace(
    /[&<>"']/g,
    (ch) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[ch] || ch,
  );
}

function formatMultilineHtml(value: unknown): string {
  return escapeHtml(value).replace(/\r\n|\r|\n/g, "<br/>");
}

function renderEmailShell(options: {
  preheader: string;
  heading: string;
  intro: string;
  blocks: Array<{ label: string; content: string; accent?: "blue" | "gold" }>;
  ctaLabel?: string;
  ctaHref?: string;
  footerNote?: string;
}) {
  const blocksHtml = options.blocks
    .map((block) => {
      const borderColor = block.accent === "gold" ? "#f6ac04" : "#0144ab";
      const bgColor = block.accent === "gold" ? "#fffdf5" : "#f5f9ff";
      return `
        <tr>
          <td style="padding:8px 36px;">
            <div style="padding:14px 18px;background:${bgColor};border:1px solid #d9e5f5;border-left:4px solid ${borderColor};border-radius:12px;">
              <div style="font-size:11px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#506177;margin-bottom:6px;">
                ${escapeHtml(block.label)}
              </div>
              <div style="font-size:14px;line-height:1.65;color:#101928;word-break:break-word;">
                ${formatMultilineHtml(block.content)}
              </div>
            </div>
          </td>
        </tr>`;
    })
    .join("");

  const ctaHtml =
    options.ctaLabel && options.ctaHref
      ? `
        <tr>
          <td align="center" style="padding:20px 36px 24px;">
            <a href="${escapeHtml(options.ctaHref)}" style="display:inline-block;background:#0144ab;border-radius:10px;color:#ffffff;font-size:15px;font-weight:700;line-height:1.2;padding:14px 24px;text-decoration:none;">
              ${escapeHtml(options.ctaLabel)}
            </a>
            <p style="margin:12px 0 0;color:#7b889b;font-size:12px;line-height:1.5;">
              If the button doesn&apos;t work, open: <a href="${escapeHtml(options.ctaHref)}" style="color:#0144ab;word-break:break-all;">${escapeHtml(options.ctaHref)}</a>
            </p>
          </td>
        </tr>`
      : "";

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="x-apple-disable-message-reformatting">
    <title>${escapeHtml(options.heading)}</title>
  </head>
  <body style="margin:0;padding:0;background:#eff5ff;color:#173352;font-family:Arial,Helvetica,sans-serif;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">
      ${escapeHtml(options.preheader)}
    </div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;background:#eff5ff;">
      <tr>
        <td align="center" style="padding:28px 14px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:580px;width:100%;background:#ffffff;border:1px solid #d9e5f5;border-radius:20px;">
            <tr>
              <td style="padding:28px 32px 10px;text-align:center;">
                <div style="color:#0144ab;font-size:28px;font-weight:800;line-height:1.2;">
                  HR<span style="color:#f6ac04;">wala</span><span style="color:#0144ab;font-size:14px;">.net</span>
                </div>
                <div style="width:56px;height:4px;margin:14px auto 0;background:#f6ac04;border-radius:999px;"></div>
              </td>
            </tr>
            <tr>
              <td style="padding:16px 36px 8px;">
                <h1 style="margin:0 0 10px;color:#101928;font-size:22px;font-weight:700;line-height:1.3;text-align:center;">
                  ${escapeHtml(options.heading)}
                </h1>
                <p style="margin:0;color:#506177;font-size:14.5px;line-height:1.65;text-align:center;">
                  ${escapeHtml(options.intro)}
                </p>
              </td>
            </tr>
            ${blocksHtml}
            ${ctaHtml}
            <tr>
              <td style="padding:18px 36px;background:#f8fbff;border-top:1px solid #e3ebf6;border-radius:0 0 20px 20px;">
                <p style="margin:0;color:#66768a;font-size:12px;line-height:1.6;text-align:center;">
                  ${escapeHtml(options.footerNote || "Need more help? Visit your HRwala dashboard Help tab or email hello@hrwala.net.")}
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

async function sendEmailMessage(params: {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}): Promise<{ sent: boolean; skipped?: boolean; provider?: string; reason?: string }> {
  const resendKey = Deno.env.get("RESEND_API_KEY") || "";
  const fromEmail =
    Deno.env.get("SUPPORT_FROM_EMAIL") ||
    Deno.env.get("INQUIRY_NOTIFY_FROM") ||
    "HRwala Support <hello@hrwala.net>";

  if (resendKey) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [params.to],
        subject: params.subject,
        html: params.html,
        text: params.text,
        ...(params.replyTo ? { reply_to: params.replyTo } : {}),
      }),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      throw new Error(`Resend error (${res.status}): ${errText}`);
    }
    return { sent: true, provider: "resend" };
  }

  const smtpHost = Deno.env.get("SMTP_HOST") || "";
  const smtpUser = Deno.env.get("SMTP_USER") || "";
  const smtpPass = Deno.env.get("SMTP_PASS") || "";
  const smtpPort = Number(Deno.env.get("SMTP_PORT") || "465");

  if (smtpHost && smtpUser && smtpPass) {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    await transporter.sendMail({
      from: fromEmail,
      to: params.to,
      subject: params.subject,
      html: params.html,
      text: params.text,
      ...(params.replyTo ? { replyTo: params.replyTo } : {}),
    });

    return { sent: true, provider: "smtp" };
  }

  return {
    sent: false,
    skipped: true,
    reason: "Email provider not configured (set RESEND_API_KEY or SMTP_* secrets).",
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return jsonResponse({ ok: false, error: "Method not allowed" }, 405);
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY") || "";
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
    if (!supabaseUrl || !anonKey || !serviceKey) {
      return jsonResponse({ ok: false, error: "Missing Supabase server credentials." }, 500);
    }

    const authHeader = req.headers.get("Authorization") || "";
    const callerClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const {
      data: { user },
      error: authError,
    } = await callerClient.auth.getUser();

    if (authError || !user || !user.email_confirmed_at || !user.email) {
      return jsonResponse({ ok: false, error: "Unauthorized" }, 401);
    }

    if (Number(req.headers.get("content-length") || 0) > 8192)
      return jsonResponse({ ok: false, error: "Request too large." }, 413);
    const body = await req.text();
    if (body.length > 8192) return jsonResponse({ ok: false, error: "Request too large." }, 413);
    let payload: NotifyPayload;
    try {
      payload = JSON.parse(body);
    } catch {
      return jsonResponse({ ok: false, error: "Invalid request." }, 400);
    }
    if (
      !payload ||
      typeof payload !== "object" ||
      !["admin_reply", "user_query", "user_reply", "feedback"].includes(payload.event)
    )
      return jsonResponse({ ok: false, error: "Invalid notification event." }, 400);
    const serviceClient = createClient(supabaseUrl, serviceKey);
    async function deliverOnce(
      deliveryKey: string,
      options: Parameters<typeof sendEmailMessage>[0],
    ) {
      const { data: claimed, error } = await serviceClient.rpc(
        "hrwala_claim_support_notification",
        { delivery_key: deliveryKey },
      );
      if (error) throw new Error("Notification protection is unavailable.");
      if (!claimed)
        return { sent: false, skipped: true, reason: "Notification already processed." };
      try {
        const delivery = await sendEmailMessage(options);
        if (!delivery.sent)
          await serviceClient.rpc("hrwala_release_support_notification", {
            delivery_key: deliveryKey,
          });
        return delivery;
      } catch (error) {
        await serviceClient.rpc("hrwala_release_support_notification", {
          delivery_key: deliveryKey,
        });
        throw error;
      }
    }
    const siteOrigin = (Deno.env.get("SITE_ORIGIN") || "https://www.hrwala.net").replace(/\/$/, "");
    const supportInbox = Deno.env.get("SUPPORT_NOTIFY_EMAIL") || "hello@hrwala.net";

    if (payload.event === "admin_reply") {
      if (!payload.ticketId) {
        return jsonResponse({ ok: false, error: "ticketId is required." }, 400);
      }

      const { data: isAdmin, error: adminError } =
        await callerClient.rpc("is_hrwala_support_admin");

      if (adminError || isAdmin !== true) {
        return jsonResponse({ ok: false, error: "Forbidden: admin privileges required." }, 403);
      }

      const { data: ticket, error: ticketError } = await serviceClient
        .from("hrwala_support_tickets")
        .select("*")
        .eq("id", payload.ticketId)
        .single();

      if (ticketError || !ticket) {
        return jsonResponse({ ok: false, error: "Support ticket not found." }, 404);
      }

      const { data: messages } = await serviceClient
        .from("hrwala_support_messages")
        .select("*")
        .eq("ticket_id", ticket.id)
        .order("created_at", { ascending: true });

      const firstUserMessage =
        (messages || []).find((m) => m.sender_type === "user")?.body || ticket.subject;
      const adminMessage =
        (payload.messageId
          ? (messages || []).find((m) => m.id === payload.messageId && m.sender_type === "admin")
          : null) || [...(messages || [])].reverse().find((m) => m.sender_type === "admin");

      if (!adminMessage || adminMessage.sender_id !== user.id) {
        return jsonResponse({ ok: false, error: "Admin reply message not found." }, 404);
      }

      const dashboardPath =
        ticket.portal_role === "employer" ? "/employer-dashboard" : "/dashboard";
      const deepLink = `${siteOrigin}${dashboardPath}?tab=help&ticket=${encodeURIComponent(ticket.id)}`;

      const html = renderEmailShell({
        preheader: `HRwala Support replied to: ${ticket.subject}`,
        heading: "New Reply from HRwala Support",
        intro: `Hi ${ticket.user_name || "there"}, the HRwala team has replied to your Help query (${ticket.category}).`,
        blocks: [
          {
            label: "Your Query",
            content: `${ticket.subject}\n\n${firstUserMessage}`,
            accent: "blue",
          },
          {
            label: "HRwala Support Reply",
            content: adminMessage.body,
            accent: "gold",
          },
        ],
        ctaLabel: "Open Conversation & Reply",
        ctaHref: deepLink,
        footerNote:
          "Click the button above to jump directly to this Help conversation in your HRwala dashboard and write a reply.",
      });

      const text = [
        `HRwala Support replied to your query: ${ticket.subject}`,
        "",
        `Your Query:\n${firstUserMessage}`,
        "",
        `HRwala Support Reply:\n${adminMessage.body}`,
        "",
        `Open conversation & reply: ${deepLink}`,
      ].join("\n");

      const { data: recipient, error: recipientError } = await serviceClient.auth.admin.getUserById(
        ticket.user_id,
      );
      if (recipientError || !recipient.user?.email_confirmed_at || !recipient.user.email)
        return jsonResponse({ ok: false, error: "Verified recipient is unavailable." }, 400);
      const delivery = await deliverOnce(`message:${adminMessage.id}`, {
        to: recipient.user.email,
        subject: `HRwala Support replied: ${ticket.subject}`,
        html,
        text,
        replyTo: supportInbox,
      });

      return jsonResponse({ ok: delivery.sent, ...delivery });
    }

    if (payload.event === "user_query" || payload.event === "user_reply") {
      if (!payload.ticketId) {
        return jsonResponse({ ok: false, error: "ticketId is required." }, 400);
      }

      const { data: ticket, error: ticketError } = await serviceClient
        .from("hrwala_support_tickets")
        .select("*")
        .eq("id", payload.ticketId)
        .single();

      if (ticketError || !ticket || ticket.user_id !== user.id) {
        return jsonResponse({ ok: false, error: "Support ticket not found." }, 404);
      }

      const { data: messages } = await serviceClient
        .from("hrwala_support_messages")
        .select("*")
        .eq("ticket_id", ticket.id)
        .order("created_at", { ascending: true });

      const latestUserMessage =
        (payload.messageId ? (messages || []).find((m) => m.id === payload.messageId) : null) ||
        [...(messages || [])].reverse().find((m) => m.sender_type === "user");

      if (
        !latestUserMessage ||
        latestUserMessage.sender_type !== "user" ||
        latestUserMessage.sender_id !== user.id
      ) {
        return jsonResponse({ ok: false, error: "Your support message was not found." }, 404);
      }
      const roleLabel = ticket.portal_role === "employer" ? "Employer" : "Employee";
      const adminLink = `${siteOrigin}/support-admin?ticket=${encodeURIComponent(ticket.id)}`;
      const heading =
        payload.event === "user_query"
          ? `New ${roleLabel} Help Query`
          : `${roleLabel} Replied on Help Ticket`;

      const html = renderEmailShell({
        preheader: `${ticket.user_name || ticket.user_email}: ${ticket.subject}`,
        heading,
        intro: `${ticket.user_name || "User"} (${ticket.user_email} · ${roleLabel}) sent a message in ${ticket.category}.`,
        blocks: [
          {
            label: "Subject",
            content: ticket.subject,
            accent: "blue",
          },
          {
            label: "Message",
            content: latestUserMessage?.body || ticket.subject,
            accent: "gold",
          },
        ],
        ctaLabel: "Open & Reply in Support Desk",
        ctaHref: adminLink,
        footerNote: `Account ID: ${ticket.user_id} · Reply inside Support Desk to email the user directly.`,
      });

      const text = [
        `${heading}: ${ticket.subject}`,
        `From: ${ticket.user_name || "User"} <${ticket.user_email}> (${roleLabel})`,
        `Category: ${ticket.category}`,
        "",
        latestUserMessage?.body || "",
        "",
        `Open in Support Desk: ${adminLink}`,
      ].join("\n");

      const delivery = await deliverOnce(`message:${latestUserMessage.id}`, {
        to: supportInbox,
        subject: `[HRwala Help] ${roleLabel}: ${ticket.subject}`,
        html,
        text,
        replyTo: user.email,
      });

      return jsonResponse({ ok: delivery.sent, ...delivery });
    }

    if (payload.event === "feedback") {
      if (!payload.feedbackId) {
        return jsonResponse({ ok: false, error: "feedbackId is required." }, 400);
      }

      const { data: fb, error: fbError } = await serviceClient
        .from("hrwala_feedback")
        .select("*")
        .eq("id", payload.feedbackId)
        .single();

      if (fbError || !fb || fb.user_id !== user.id) {
        return jsonResponse({ ok: false, error: "Feedback entry not found." }, 404);
      }

      const roleLabel = fb.portal_role === "employer" ? "Employer" : "Employee";
      const adminLink = `${siteOrigin}/support-admin`;

      const html = renderEmailShell({
        preheader: `New ${roleLabel} feedback on ${fb.service_topic}`,
        heading: "New Feedback & Suggestion",
        intro: `${fb.user_name || "User"} (${fb.user_email} · ${roleLabel}) submitted one-way feedback regarding ${fb.service_topic}.`,
        blocks: [
          {
            label: "HRwala Service / Topic",
            content: fb.service_topic,
            accent: "blue",
          },
          {
            label: "Feedback Message",
            content: fb.message,
            accent: "gold",
          },
        ],
        ctaLabel: "View Feedback in Support Desk",
        ctaHref: adminLink,
        footerNote: "Submitted via Dashboard Feedback & Suggestions.",
      });

      const text = [
        `New Feedback (${roleLabel}) — ${fb.service_topic}`,
        `From: ${fb.user_name || "User"} <${fb.user_email}>`,
        "",
        fb.message,
      ].join("\n");

      const delivery = await deliverOnce(`feedback:${fb.id}`, {
        to: supportInbox,
        subject: `[HRwala Feedback] ${fb.service_topic} (${roleLabel})`,
        html,
        text,
        replyTo: user.email,
      });

      return jsonResponse({ ok: delivery.sent, ...delivery });
    }

    return jsonResponse({ ok: false, error: "Unsupported notification event." }, 400);
  } catch (error) {
    return jsonResponse(
      { ok: false, error: "Notification could not be delivered. Please try again later." },
      500,
    );
  }
});
