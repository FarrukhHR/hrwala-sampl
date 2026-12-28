import ts from 'typescript';import fs from 'node:fs';import assert from 'node:assert/strict';
const moduleFrom=(file)=>ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const nameUrl='data:text/javascript;base64,'+Buffer.from(moduleFrom('src/job-portal/roomi-name.ts')).toString('base64');
const code=moduleFrom('supabase/functions/_shared/roomi-memory.ts').replace('../../../src/job-portal/roomi-name.ts',nameUrl);
const {roomiShortName,readRoomiMemory,updateRoomiMemory,roomiSearchQuery}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
assert.equal(roomiShortName('Dr. Ayesha Demo'),'Ayesha');assert.equal(roomiShortName('Muhammad Arif Rana'),'Arif');assert.equal(roomiShortName('test@example.com'),'');
const career={roles:['Graphic Designer'],skills:['Illustrator'],sectors:['Design'],city:'Lahore',experience:['2 Years'],interests:[]};
let memory=updateRoomiMemory({},career,'Mujhe Lahore mein designer jobs chahiye',{keyword_query:'Graphic Designer',city:'Lahore',work_mode:null,job_type:null});
assert.equal(memory.preferred_city,'Lahore');assert.equal(memory.language,'Roman Urdu');assert.deepEqual(memory.search_terms,['Graphic Designer']);assert.deepEqual(memory.topics,['job_search']);
memory=updateRoomiMemory(memory,career,'Help me improve my CV. My email is private@example.invalid');
assert(memory.topics.includes('cv_help'));assert(!JSON.stringify(memory).includes('private@'));assert(!JSON.stringify(memory).includes('Help me improve'));assert.equal(memory.career.roles[0],'Graphic Designer');
assert.deepEqual(readRoomiMemory({search_terms:['Female','private@example.invalid','Designer'],topics:['cv_help','unknown']}).search_terms,['Designer']);
assert.equal(readRoomiMemory({}).search_terms.length,0);console.log('PASS Roomi compact memory: short profile names, career topics/preferences only, bounded values, no raw messages/contact data and safe defaults.');

assert.equal(roomiSearchQuery('Recommend jobs for me',career),'Graphic Designer jobs in Lahore');
assert.equal(roomiSearchQuery('Find cashier jobs in Karachi',career),'Find cashier jobs in Karachi');
