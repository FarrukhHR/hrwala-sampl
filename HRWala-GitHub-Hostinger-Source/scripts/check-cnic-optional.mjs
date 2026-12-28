import assert from 'node:assert/strict';import fs from 'node:fs';import ts from 'typescript';import React from 'react';import {renderToStaticMarkup} from 'react-dom/server';
const source=fs.readFileSync('src/job-portal/CandidateDashboard.tsx','utf8');
const ast=ts.createSourceFile('dashboard.tsx',source,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);const found={};
function visit(node){if(ts.isFunctionDeclaration(node)&&['input','validateStepData'].includes(node.name?.text))found[node.name.text]=node.getText(ast);ts.forEachChild(node,visit);}visit(ast);
assert(found.input&&found.validateStepData);
const personal=fs.readFileSync('src/job-portal/personal-details.ts','utf8');const pAst=ts.createSourceFile('personal.ts',personal,ts.ScriptTarget.Latest,true);const format=pAst.statements.find(n=>ts.isFunctionDeclaration(n)&&n.name?.text==='formatCNIC').getText(pAst).replace(/^export /,'');
const js=ts.transpileModule(format+'\n'+found.input+'\n'+found.validateStepData,{compilerOptions:{target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.React,module:ts.ModuleKind.None}}).outputText;
const make=new Function('React','draft','photoUrl','isValidInternationalPhone','validateRoleEmailSync','ageFromBirthDate',js+';return {render:()=>input("cnic","CNIC"),validate:()=>validateStepData(0),requiredOther:()=>input("fullName","Full name")}');
const base={fullName:'Test Candidate',email:'candidate@example.invalid',contact:'+923001234567',whatsapp:'+923009876543',city:'Lahore',gender:'Female',dob:'1990-01-01'};
for(const cnic of ['', '   ', '35202-1234567-1']) {
 const result=make(React,{...base,cnic},'photo.png',()=>true,()=>({ok:true}),()=>36);
 assert.equal(result.validate(),null,'CNIC should be optional: '+cnic);
 assert(!renderToStaticMarkup(result.render()).includes('required=""'));
 assert(renderToStaticMarkup(result.requiredOther()).includes('required=""'));
}
const bad=make(React,{...base,cnic:'123'},'photo.png',()=>true,()=>({ok:true}),()=>36);
assert.match(bad.validate(),/valid 13-digit CNIC/);
console.log('PASS actual Personal Info form: blank CNIC accepted, optional attribute/asterisk source removed, other required fields preserved, invalid provided CNIC rejected.');
