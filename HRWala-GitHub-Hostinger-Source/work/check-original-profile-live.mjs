import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const config=await readFile('src/supabase.tsx','utf8');const key=config.match(/sb_publishable_[\w-]+/)[0];
const call=async(name,args)=>{const response=await fetch('https://tuoefnaaroqhguyuwson.supabase.co/rest/v1/rpc/'+name,{method:'POST',headers:{apikey:key,'Content-Type':'application/json'},body:JSON.stringify(args)});assert.equal(response.status,200);return response.json();};
const cards=await call('hrwala_public_candidate_cards',{p_limit:3,p_offset:0});
for(const card of cards){const [profile]=await call('hrwala_candidate_profile',{p_candidate_id:card.id});assert.equal(profile.id,card.id);assert.ok(profile.payload.profileComplete);assert.equal(profile.payload.email,'');assert.equal(profile.payload.contact,'');assert.equal(profile.payload.cnic,undefined);assert.ok('experiences' in profile.payload);assert.ok('academics' in profile.payload);assert.ok(Array.isArray(profile.payload.cvSections));console.log('Anonymous original profile: '+profile.payload.cvSections.length+' CV sections; complete professional fields; contact privacy retained.');}
