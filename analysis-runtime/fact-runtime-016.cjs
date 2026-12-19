'use strict';
const F=require('./fact-understanding-v1-002.cjs'),C=require('./candidate-stage3/lib/misbar-contradict.js'),OX=require('./candidate-stage3/lib/misbar-retrieval.js'),crypto=require('crypto'),assert=require('assert/strict');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const states=['UNKNOWN','REQUESTED','DENIED','ALLEGED','STATED','STATED_NEGATIVE','DEFENSE','DOCUMENT_MENTIONED','UNCERTAIN','GAP','DISPUTE_REPORTED','UNRESOLVED_SCOPE'];
const scopes=['UNKNOWN','ORDINARY_LEASE','FINANCE_LEASE','EMPLOYMENT','SALE_CONTRACT','TORT','CRIMINAL','PROCEDURAL','OTHER'];
function prepare(input){
 const s=F.analyze(input);F.validate(s);
 const units=[];
 for(const r of s.records){
  const src=s.sources.find(x=>x.id===r.source_id),q=r.source.quote;
  // Preserve coordinator boundaries, splitting contrastive clauses only where a new clause is explicit.
  const cuts=[0,...[...q.matchAll(/(?:[،؛]\s*|\s+)(?=(?:بينما|لكن|غير أن|إلا أن|أما)\s+)/gu)].map(m=>m.index+m[0].length),q.length];
  for(let i=0;i<cuts.length-1;i++){
   let a=cuts[i],b=cuts[i+1];while(a<b&&/[\s،؛]/u.test(q[a]))a++;while(b>a&&/[\s،؛]/u.test(q[b-1]))b--;if(a===b)continue;
   const start=r.source.start+a,end=r.source.start+b,quote=src.text.slice(start,end);
   units.push({id:'U'+(units.length+1),parent:r.id,source_id:r.source_id,span:{start,end,quote},baseline:i===0?r.state:'UNKNOWN',proof:'UNKNOWN'});
  }
 }
 const mentions=[...new Set(s.sources.flatMap(z=>[...z.text.matchAll(/(?:صاحب العمل|المدعى عليه|المدعي|المدعى|المؤجر|المستأجر|المشتري|البائع|العامل|العاملة|الشركة|المصرف|البنك|المقاول|المتهم|المشتكي|الدائن|المدين|الموكل|الخصم|حارس البناية|الحارس|المالك|المورد|الموظف|النيابة)/gu)].map(x=>x[0])))].slice(0,16);
 return {case_id:s.case_id,snapshot:s,units,mentions,states,scopes};
}
function apply(p,raw){
 assert(Array.isArray(raw)&&raw.length===p.units.length+1);
 assert(Number.isInteger(raw[0])&&raw[0]>=0&&raw[0]<scopes.length);
 const scope=scopes[raw[0]],units=p.units.map((u,i)=>{
  const a=raw[i+1];assert(Array.isArray(a)&&a.length===2&&Number.isInteger(a[0])&&a[0]>=0&&a[0]<states.length&&Number.isInteger(a[1])&&a[1]>=0&&a[1]<=p.mentions.length);
  // Directly identified narrative role is a candidate, not proof; antecedent from other source prohibited.
  const proposed=p.mentions[a[1]-1]||null,src=p.snapshot.sources.find(x=>x.id===u.source_id),speaker=proposed&&src.text.includes(proposed)?proposed:null;
  const explicit=u.baseline==='DENIED'||u.baseline==='REQUESTED'||u.baseline==='DEFENSE';
  return {...u,state:explicit?u.baseline:states[a[0]],model_state:states[a[0]],speaker_candidate:speaker,attribution_verified:false,proof:'UNKNOWN',legal_approval:false};
 });
 const alerts=C.detectMany(p.snapshot.sources.map(x=>({name:x.id,text:x.text}))).map(x=>({...x,status:'REVIEW',legal_approval:false}));
 // Compare reported denial/assertion within same source and candidate speaker; no semantic equivalence asserted.
 for(const a of units.filter(x=>x.state==='DENIED'))for(const b of units.filter(x=>['ALLEGED','STATED'].includes(x.state))){
  if(a.source_id!==b.source_id||!a.speaker_candidate||a.speaker_candidate!==b.speaker_candidate)continue;
  alerts.push({type:'DENIAL_ASSERTION_REVIEW',a:a.id,b:b.id,reason:'CHECK_SAME_OBJECT_TIME_AND_PROPOSITION',status:'REVIEW',legal_approval:false,proven:false});
 }
 const issues=units.filter(x=>['REQUESTED','DENIED','ALLEGED','STATED_NEGATIVE','DEFENSE'].includes(x.state)).map(x=>({id:'I'+x.id,unit_ids:[x.id],kind:x.state,query:x.span.quote,scope,status:'REVIEW_REQUIRED',legal_approval:false}));
 return {case_id:p.case_id,scope,units,alerts,issues,model_output:raw,proof:'UNKNOWN',legal_approval:false,mode:'NEW_RUNTIME_CANDIDATE_NOT_FROZEN_008'};
}
module.exports={prepare,apply,sha,states,scopes};
