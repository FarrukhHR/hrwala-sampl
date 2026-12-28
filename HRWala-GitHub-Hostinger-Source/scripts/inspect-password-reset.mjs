import {execFileSync} from 'node:child_process';
const ref='tuoefnaaroqhguyuwson';
function cli(command) { try {return execFileSync('cmd.exe',['/d','/s','/c','npx.cmd --yes supabase '+command],{encoding:'utf8',stdio:['ignore','pipe','pipe'],maxBuffer:8*1024*1024,timeout:120000});} catch(error){return JSON.stringify({inspection_error: String(error.stdout||error.stderr||error.message).replace(/sbp_[a-zA-Z0-9_]+/g,'[redacted]').slice(0,300)});} }
const raw=process.argv.includes("--logs-only")?"{}":cli(`config pull --remote=${ref} --dry-run --output-format json`);
let data;try{data=JSON.parse(raw)}catch{data={text:raw}}
console.log('Remote config output keys:',Object.keys(data));
for(const change of Array.isArray(data.changes)?data.changes:[]) {
 const setting=Array.isArray(change.path)?change.path.join('.') : String(change.path||'');
 if(/^auth\.(site_url|additional_redirect_urls|email\.smtp\.(enabled|host|port|admin_email|sender_name|user)|rate_limit\.email_sent|captcha\.(enabled|provider))$/.test(setting)) console.log('Remote setting:',setting,JSON.stringify(change.remote));
}
function inspect(value,path=''){
 if(value&&typeof value==='object'){for(const [key,item] of Object.entries(value))inspect(item,path?path+'.'+key:key);return;}
 if(typeof value==='string'&&value.includes('\n')){
  let section='';for(const line of value.split('\n')){
   if(/^\s*\[/.test(line))section=line.trim();
   if(/password|secret|token|api_key|key_id/i.test(line))continue;
   if(/auth/i.test(section)&&/smtp|email|redirect|site_url|captcha|rate_limit/.test(section+' '+line)&&/^\s*[a-zA-Z_]+\s*=/.test(line))console.log(section+' '+line.trim().slice(0,200));
  }return;
 }
 if(/password|secret|token|api_key|key_id/i.test(path))return;
 if(/auth.*(?:smtp|site_url|redirect|rate_limit|captcha|email)|inspection_error/i.test(path))console.log(path,JSON.stringify(value).slice(0,200));
}
inspect(data);
const logsRaw=cli(`logs --remote=${ref} --service auth --level error --since 15m --limit 15 --output-format json`);
let logs;try{logs=JSON.parse(logsRaw)}catch{logs={inspection_error:logsRaw.slice(0,200)}}
const messages=[];function collect(v){if(v&&typeof v==='object')for(const [key,item]of Object.entries(v)){if(['event_message','message','error','inspection_error'].includes(key)&&typeof item==='string')messages.push(item);else if(item&&typeof item==='object')collect(item);}}
collect(logs);
const categories={};for(const message of messages){for(const pattern of ['smtp','recover','email','captcha','rate limit','over_email_send_rate_limit','email_address_not_authorized','authentication failed','535','550','connection refused','timeout'])if(message.toLowerCase().includes(pattern))categories[pattern]=(categories[pattern]||0)+1;}
console.log('Auth error categories (last 24h):',JSON.stringify(categories));
if(!Object.keys(categories).length)console.log('Auth log output keys:',Object.keys(logs));
for(const msg of messages.filter(x=>/smtp|recover|email.*send|send.*email|captcha|inspection_error|rate.limit/i.test(x)).slice(0,8))console.log('Sanitized auth error:',msg.replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi,'[email]').replace(/https?:\/\/[^\s"<>]+/g,'[url]').replace(/eyJ[A-Za-z0-9_.-]+/g,'[token]').replace(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g,'[ip]').slice(0,300));


for(const msg of messages.filter(x=>/535|smtp|send.*mail|mail.*send|recover/i.test(x)).slice(0,12)) console.log('Delivery diagnostic:',msg.replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi,'[email]').replace(/https?:\/\/[^\s"<>]+/g,'[url]').replace(/eyJ[A-Za-z0-9_.-]+/g,'[token]').replace(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g,'[ip]').slice(0,700));
