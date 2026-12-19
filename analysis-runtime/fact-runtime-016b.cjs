'use strict';
const base=require('./fact-runtime-016.cjs'),A=require('./candidate-stage3/lib/article-index.js'),assert=require('assert/strict');
function apply(p,raw){
 const x=base.apply(p,raw),text=p.snapshot.sources.map(s=>s.text).join('\n'),n=A.norm(text);
 const originalScope=x.scope;
 // Explicit special-regime cues are a precondition for admitting the model's special-regime classification.
 if(x.scope==='FINANCE_LEASE'&&!/تاجير تمويلي|تمويل ايجاري|ايجار تمويلي/.test(n)){
  x.scope='UNKNOWN';
  if(/الموجر|المؤجر/.test(n)&&/المستاجر/.test(n)&&/عين|بناي|عقار|ماجور|مفاتيح/.test(n))x.scope='ORDINARY_LEASE_CANDIDATE';
 }
 x.model_scope=originalScope;x.scope_review_required=true;
 const units=x.units.map((u,i)=>{
  const q=A.norm(u.span.quote),parent=p.snapshot.records.find(r=>r.id===u.parent);
  let state=u.baseline==='UNKNOWN'?'UNKNOWN':u.baseline,reason='PRESERVED_COORDINATOR';
  if(u.baseline==='UNKNOWN'&&/^(بينما|لكن|غير ان|اما)\s+(?:لم|لا|ليس|ما)\s/.test(q)){state='STATED_NEGATIVE';reason='CONTRASTIVE_NEGATIVE_CANDIDATE'}
  let speaker=parent?.speaker?.quote||null;
  if(!speaker&&u.baseline==='UNKNOWN'){const m=p.mentions.filter(m=>u.span.quote.includes(m));if(m.length===1)speaker=m[0]}
  if(speaker&&!u.span.quote.includes(speaker))speaker=null;
  // A model selection unsupported by an explicit attribution stays unverified, never establishes identity.
  return {...u,state,speaker_candidate:speaker,model_speaker_candidate:u.speaker_candidate,model_conflict:u.model_state!==state,attribution_verified:false,reason,proof:'UNKNOWN'};
 });
 const alerts=x.alerts.filter(a=>a.type!=='DENIAL_ASSERTION_REVIEW');
 for(let i=0;i<units.length-1;i++){const a=units[i],b=units[i+1];if(a.source_id===b.source_id&&a.state==='DENIED'&&b.state==='ALLEGED')alerts.push({type:'ADJACENT_DENIAL_AND_ASSERTION',a:a.id,b:b.id,status:'REVIEW',reason:'ATTRIBUTION_OBJECT_TIME_AND_PREDICATE_NOT_ESTABLISHED',proven:false,legal_approval:false});}
 x.units=units;x.alerts=alerts;x.issues=units.filter(u=>['REQUESTED','DENIED','ALLEGED','STATED_NEGATIVE','DEFENSE'].includes(u.state)).map(u=>({id:'I'+u.id,unit_ids:[u.id],kind:u.state,query:u.span.quote,scope:x.scope,status:'REVIEW_REQUIRED',legal_approval:false}));
 x.model_accepted_for_proof=false;x.mode='GUARDED_HYBRID_RESEARCH_ONLY';return x;
}
module.exports={...base,apply};
