'use strict';
const crypto=require('crypto'),R=require('./fact-runtime-016.cjs'),T=require('./t01-structured-extension-022.cjs'),S=require('./issue-scope-retrieval-016b.cjs'),F=require('./fact-review-027.cjs');
const sha=x=>crypto.createHash('sha256').update(x).digest('hex'),copy=x=>JSON.parse(JSON.stringify(x));
const Identity=require('./central-identity-027.cjs'),Party=require('./party-registry-027.cjs'),Facts=require('./fact-registry-027.cjs');
const K={REQUESTED:'party_allegation',DENIED:'denial',ALLEGED:'party_allegation',STATED_NEGATIVE:'client_account'};
const labels={party_allegation:'ادعاء أو طلب منسوب',denial:'إنكار منسوب',client_account:'رواية غير مثبتة',document_statement:'قول عن مستند',question:'سؤال'};
function build(c,proposal=null){
 const p=R.prepare(c.source_input),local={case_id:p.case_id,units:p.units.map(u=>({...u,state:u.baseline==='UNKNOWN'&&/^(?:بينما|لكن|غير أن|أما)\s+لم\s/u.test(u.span.quote)?'STATED_NEGATIVE':u.baseline,legal_approval:false}))};
 const base=F.analyze(c.source_input);
 let guarded=base.structured,proposalStatus='NOT_REQUESTED';
 if(proposal){guarded=T.structured(p,local,proposal);proposalStatus=guarded.status==='REJECTED'?'REJECTED_LOCAL_FALLBACK':guarded.status;if(guarded.status==='REJECTED')guarded=base.structured;}
 const accepted=new Map((guarded.items||[]).map(x=>[x.id,x])),held=new Map((guarded.held||[]).map(x=>[x.id,x]));
 const rawItems=p.units.map((u,i)=>{
  const a=accepted.get(u.id),src=p.snapshot.sources.find(s=>s.id===u.source_id);
  if(!src||src.text.slice(u.span.start,u.span.end)!==u.span.quote)throw Error('CENTRAL_SOURCE_MISMATCH');
  const kind=a?K[a.state]||'client_account':/[؟?]$/.test(u.span.quote)?'question':src.kind==='DOCUMENT_TEXT'||src.kind==='EVIDENCE_MENTION'?'document_statement':'client_account';
  return {id:'و'+(i+1),central_id:u.id,text:u.span.quote,kind,kind_ar:labels[kind],party:a?.party||null,source_id:u.source_id,span:u.span,guard_state:a?'ACCEPTED_LITERAL':'HELD_UNVERIFIED',central_state:a?.state||'UNKNOWN',actor:a?.actor||null,proof:'UNKNOWN',legal_approval:false};
 });
 const party_registry=Party.build(p.snapshot);Party.validate(party_registry,p.snapshot);
 const items=Identity.assign(p.snapshot,rawItems);if(!items.length)throw Error('CENTRAL_EMPTY');
 const fact_registry=Facts.build(p.snapshot,items,party_registry);Facts.validate(fact_registry,p.snapshot,items,party_registry);
 // Only the accepted literal readings generate issue queries. Held units remain present as unproven context.
 const whole=p.snapshot.sources.map(s=>s.text).join('\n');
 const issues=items.filter(x=>x.guard_state==='ACCEPTED_LITERAL'&&['REQUESTED','DENIED','ALLEGED','STATED_NEGATIVE'].includes(x.central_state)).slice(0,16).map(x=>({id:'I'+x.central_id,...Identity.issue(x),unit_ids:[x.central_id],legacy_fact_id:x.id,kind:x.central_state,query:x.text,scope:'UNKNOWN',retrieval:S.search({unit_ids:[x.central_id],query:x.text,scope:'UNKNOWN'},whole),proof:'UNKNOWN',legal_approval:false}));
 return {schema:'misbar.central-facts.v1',party_registry,fact_registry,case_id:p.case_id,run_id:c.id,identity_scope:c.identity_scope||{case_id:p.case_id,mode:'SUPPLIED_SOURCE_NAMESPACE',authenticated:false},snapshot_id:p.snapshot.snapshot_id,snapshot:p.snapshot,structured:guarded,items,questions:items.filter(x=>x.kind==='question'),issues,proposal_status:proposalStatus,legal_approval:false,proof:'UNKNOWN',facts_sha256:sha(c.facts),blocked_evidence_binding:true};
}
function view(s){return {items:copy(s.items).map(x=>({...x,party:x.party===null?'غير محدد':x.party})),questions:copy(s.questions),fact_registry:copy(s.fact_registry)}}
function graph(s,original,slots){
 const atoms=s.items.filter(x=>x.kind!=='question').map((x,i)=>{const a=slots.extract(x.text);return {fact_id:'F'+(i+1),fact_uid:x.fact_uid,parent_id:x.id,central_id:x.central_id,text:x.text,span:null,source_span:x.span,source_id:x.source_id,actor:x.actor,act:null,object:null,dates:(a.dates||[]).map(d=>d.iso).filter(Boolean),amounts:a.amounts||[],obligation:false,claim:null,negation:null,evidence:[],source_kind:x.kind,source_kind_ar:x.kind_ar,asserted_by:x.party,assertion:x.central_state==='REQUESTED'?'request':x.kind==='denial'?'disputed':x.kind==='party_allegation'?'allegation':'asserted',epistemic_status:x.guard_state!=='ACCEPTED_LITERAL'?'UNKNOWN':x.central_state==='REQUESTED'?null:x.kind==='denial'?'ASSERTED_DISPUTED':'ASSERTED_UNVERIFIED',guard_state:x.guard_state,proof:'UNKNOWN'}});
 return {...original,atomic_facts:atoms,entities:original.entities.map(e=>({...e,identity_verified:false})),questions:s.questions.map(x=>x.text),extraction_meta:{method:'CENTRAL_SOURCE_BOUND',sentence_count:s.items.length,atomic_fact_count:atoms.length,unknown_count:original.unknown_facts.length}};
}
module.exports={build,view,graph,close:F.close};
