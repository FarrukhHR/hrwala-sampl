import {spawnSync} from 'node:child_process';
const result=spawnSync('cmd.exe',['/d','/s','/c','npx.cmd --yes supabase logs --remote=tuoefnaaroqhguyuwson --service auth --search recover --since 2h --limit 50 --output-format json'],{encoding:'utf8',maxBuffer:12*1024*1024,timeout:120000});
let logs;try{logs=JSON.parse(result.stdout)}catch{logs=null}
console.log('Recovery-log read:',JSON.stringify({status:result.status,stdoutBytes:result.stdout?.length,stderr:result.status?String(result.stderr||'').slice(0,350):''}));
const events=[];
function collect(v){if(!v||typeof v!=='object')return;for(const [key,item]of Object.entries(v)){if(['event_message','message','error'].includes(key)&&typeof item==='string'){let row;try{row=JSON.parse(item)}catch{row={message:item}}; if(/recover|smtp|email|mail/i.test(item))events.push(row);}else if(item&&typeof item==='object')collect(item)}}
collect(logs);
for(const event of events){const auth=event.auth_event||{};console.log('Recovery event:',JSON.stringify({time:event.time,path:event.path,status:event.status,error_code:event.error_code,action:auth.action,known_account:Boolean(auth.actor_id),qa:auth.actor_name==='Mailer QA',message:String(event.error||event.msg||event.message||'').replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi,'[email]').replace(/https?:\/\/[^\s"<>]+/g,'[url]').replace(/eyJ[A-Za-z0-9_.-]+/g,'[token]').slice(0,450)}));}
if(!events.length&&logs&&typeof logs==='object')console.log('Log envelope keys:',Object.keys(logs));
