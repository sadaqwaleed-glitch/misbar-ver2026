'use strict';(function module027(){
const crypto=require('crypto'),fs=require('fs'),path=require('path');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex'),digest=x=>sha(JSON.stringify(x));
const need=(ok,why)=>{if(!ok)throw Error('CENTRAL_IDENTITY:'+why)};
const pin=n=>({file:n,sha256:sha(fs.readFileSync(path.join(__dirname,n)))});
const producers=[pin('fact-runtime-016.cjs'),pin('t01-structured-extension-022.cjs'),pin('understanding-guard-acceptance-021.cjs'),pin('central-contract-027.cjs'),pin('central-identity-027.cjs')];
function scope(sources,caseHint){
 need(Array.isArray(sources)&&sources.length,'SOURCES');
 if(caseHint!==undefined&&caseHint!==null&&caseHint!==''){
  need(typeof caseHint==='string'&&/^[A-Za-z0-9_.:-]{1,100}$/.test(caseHint),'CASE_ID');
  return {case_id:'case-'+digest(['case-label.v1',caseHint]),mode:'SUPPLIED_CASE_LABEL',authenticated:false};
 }
 const canonical=sources.map(s=>[s.id,s.kind,sha(s.text)]).sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);
 return {case_id:'case-'+digest(['anonymous-content.v1',canonical]),mode:'ANONYMOUS_CONTENT',authenticated:false};
}
function assign(snapshot,items){
 const by=new Map(snapshot.sources.map(s=>[s.id,s])),seen=new Map(),uids=new Set();
 return items.map(x=>{
  const s=by.get(x.source_id);
  need(s&&s.text.slice(x.span.start,x.span.end)===x.text&&x.span.quote===x.text,'SOURCE_SPAN');
  const tuple=[snapshot.case_id,s.id,s.kind,x.text],key=JSON.stringify(tuple),occurrence=(seen.get(key)||0)+1;seen.set(key,occurrence);
  const fact_uid='fact-'+digest(['fact-identity.v1',...tuple,occurrence]);
  need(!uids.has(fact_uid),'DUPLICATE_UID');uids.add(fact_uid);
  return {...x,fact_uid,source_sha256:s.sha256,occurrence,field_states:{text:'PRESENT',source_id:'PRESENT',span:'PRESENT',party:x.party===null?'UNRESOLVED':'PRESENT',actor:x.actor===null?'UNRESOLVED':'PRESENT',proof:'UNRESOLVED',semantic_slot:'ABSENT'},produced_by:producers.map(y=>({...y}))};
 });
}
function issue(x){
 need(typeof x.fact_uid==='string','ISSUE_FACT');
 return {issue_uid:'issue-'+digest(['issue-identity.v1',x.fact_uid,x.central_state]),fact_uids:[x.fact_uid]};
}
function audit(record,output){
 const aliases=new Map(),byUid=new Map(),links=[],issues=[];
 for(const f of record.items){
  need(!aliases.has(f.id)&&!byUid.has(f.fact_uid),'ALIAS_COLLISION');aliases.set(f.id,f);byUid.set(f.fact_uid,f);
 }
 const resolve=(id,at,role,eligible=false)=>{
  const f=aliases.get(id);need(f,'ORPHAN:'+at+':'+id);
  if(eligible)need(f.guard_state==='ACCEPTED_LITERAL','HELD_BASIS:'+at);
  links.push({path:at,legacy_id:id,fact_uid:f.fact_uid,role,guard_state:f.guard_state});
  return f;
 };
 for(const [i,a] of (output.facts||[]).entries()){
  const f=resolve(a.parent_id,'/facts/'+i+'/parent_id','GRAPH_PARENT');need(a.fact_uid===f.fact_uid&&a.central_id===f.central_id&&a.text===f.text,'GRAPH_IDENTITY');
 }
 for(const [i,f] of output.ledger.facts.entries()){
  const a=resolve(f.fact_id,'/ledger/facts/'+i+'/fact_id','LEDGER_RECORD');need(a.text===f.text,'LEDGER_TEXT');
 }
 for(const [i,q] of output.direct.questions.entries()){
  for(const [j,id] of (q.facts||[]).entries())resolve(id,'/direct/questions/'+i+'/facts/'+j,'DECLARED_BASIS_NOT_PROOF',true);
  for(const [j,b] of (q.fact_basis||[]).entries())resolve(b.id,'/direct/questions/'+i+'/fact_basis/'+j+'/id','FACT_GATE_BASIS',true);
  for(const [j,f] of (q.proof_chain?.facts||[]).entries())resolve(f.fact_id,'/direct/questions/'+i+'/proof_chain/facts/'+j+'/fact_id','PROOF_CHAIN_REFERENCE',true);
  for(const [j,s] of (q.proof_chain?.steps||[]).entries())for(const [k,id] of (s.facts||[]).entries())resolve(id,'/direct/questions/'+i+'/proof_chain/steps/'+j+'/facts/'+k,'PROOF_STEP_REFERENCE',true);
 }
 for(const [i,q] of output.ledger.questions.entries()){
  for(const [j,id] of (q.facts||[]).entries())resolve(id,'/ledger/questions/'+i+'/facts/'+j,'LEDGER_QUESTION_BASIS',true);
  for(const [j,r] of (q.records||[]).entries())for(const [k,id] of (r.fact_ids||[]).entries())resolve(id,'/ledger/questions/'+i+'/records/'+j+'/fact_ids/'+k,'LEDGER_REASONING_REFERENCE',true);
 }
 for(const [i,t] of (output.trace||[]).entries()){
  const v=t.return_capture?.value;
  if(t.id==='T01'&&t.fn==='index.central')for(const [j,x] of (v?.items||[]).entries()){
   const f=resolve(x.id,'/trace/'+i+'/return_capture/value/items/'+j+'/id','T01_INDEX');need(f.fact_uid===x.fact_uid,'T01_UID');
  }
  if(t.id==='T05')for(const [j,x] of (v?.basis||[]).entries())resolve(x.id,'/trace/'+i+'/return_capture/value/basis/'+j+'/id','T05_FACT_GATE',true);
 }
 for(const [i,x] of record.issues.entries()){
  const f=resolve(x.legacy_fact_id,'/central_contract/issues/'+i+'/legacy_fact_id','ISSUE_QUERY',true);
  need(x.unit_ids.length===1&&x.unit_ids[0]===f.central_id&&x.fact_uids.length===1&&x.fact_uids[0]===f.fact_uid&&x.issue_uid===issue(f).issue_uid,'ISSUE_IDENTITY');
  issues.push({issue_uid:x.issue_uid,fact_uid:f.fact_uid,candidate_keys:x.retrieval.candidates.map(c=>c.key),role:'RETRIEVAL_QUERY_NOT_LEGAL_PROOF'});
 }
 return {schema:'misbar.central-identity.v1',case_id:record.case_id,run_id:record.run_id,snapshot_id:record.snapshot_id,identity_mode:record.identity_scope.mode,case_authentication:false,aliases:record.items.map(x=>({legacy_id:x.id,unit_id:x.central_id,fact_uid:x.fact_uid,source_id:x.source_id,source_sha256:x.source_sha256,span:x.span,guard_state:x.guard_state})),links,issues,field_states:{stable_fact_identity:'PRESENT',semantic_slot_identity:'ABSENT',element_fact_links:'ABSENT',approved_rule_links:'ABSENT',legal_proof:'UNRESOLVED'},produced_by:producers,limitations:['ALIASES_ARE_RUN_LOCAL','EXACT_TEXT_IDENTITY_NOT_SEMANTIC_EQUIVALENCE','DUPLICATE_OCCURRENCE_ORDER_MATTERS','ANONYMOUS_CASES_SAME_CONTENT_SHARE_NAMESPACE','CASE_LABEL_NOT_AUTHORIZATION','NO_LEGAL_APPROVAL'],legal_approval:false};
}
module.exports={scope,assign,issue,audit};
})();
