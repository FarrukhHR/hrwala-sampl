import fs from 'node:fs';import assert from 'node:assert/strict';import {randomUUID,randomBytes} from 'node:crypto';
const env = {};
for (const file of [".env", ".env.local"]) {
  for (const match of fs
    .readFileSync(new URL(`../${file}`, import.meta.url), "utf8")
    .matchAll(/^\s*([A-Z_]+)\s*=\s*(.*)$/gm))
    env[match[1]] = match[2].trim().replace(/^['"]|['"]$/g, "");
}
const base = env.SUPABASE_URL;
const publicKey = env.VITE_SUPABASE_PUBLISHABLE_KEY || env.VITE_SUPABASE_ANON_KEY;
const service = env.SUPABASE_SERVICE_ROLE_KEY;
async function call(path, body, token, admin = false, method = "POST") {
  const r = await fetch(base + path, {
    method,
    headers: {
      apikey: admin ? service : publicKey,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      "Content-Type": "application/json",
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const data = await r.json().catch(() => ({}));
  return { status: r.status, data };
}

let id;
try {
 const email=`mailer-qa-${randomUUID()}@example.invalid`;
 const created=await call('/auth/v1/admin/users',{email,password:randomBytes(32).toString('base64url'),email_confirm:true,user_metadata:{role:'candidate',full_name:'Mailer QA'}},service,true);
 assert([200,201].includes(created.status));id=created.data.id;
 const response=await call('/auth/v1/recover?redirect_to='+encodeURIComponent('https://www.hrwala.net/reset-password?intent=find'),{email},service,true);
 console.log('Recovery SMTP probe (non-deliverable reserved QA address):',JSON.stringify({status:response.status,code:response.data.code,message:response.data.msg||response.data.message||response.data.error_description||response.data.error||''}));
 console.log('No real user address was used. Inbox delivery is not verified by this probe.');
} finally {if(id){const r=await call(`/auth/v1/admin/users/${id}`,null,service,true,'DELETE');assert([200,204].includes(r.status));console.log('Temporary mailer QA account removed.');}}
