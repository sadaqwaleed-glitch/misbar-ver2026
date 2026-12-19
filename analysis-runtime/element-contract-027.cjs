'use strict';(function mod(){
const crypto=require('crypto'),fs=require('fs'),path=require('path'),G=require('./candidate-stage3/lib/element-narrative-guard.js');
const sha=x=>crypto.createHash('sha256').update(x).digest('hex'),digest=x=>sha(JSON.stringify(x));
const copy=x=>JSON.parse(JSON.stringify(x)),need=(ok,msg)=>{if(!ok)throw Error('ELEMENT_CONTRACT:'+msg)};
const provenance=['element-contract-027.cjs','candidate-stage3/lib/element-narrative-guard.js','candidate-stage3/lib/article-elements.js'].map(file=>({file,sha256:sha(fs.readFileSync(path.join(__dirname,file)))}));
function input(c,record){
 const by=new Map(record.items.map(x=>[x.fact_uid,x])),pending=c.input_audit.pending,seen=new Set();
 c.evidence_register=c.evidence_register.map(e=>{
  if(!e||typeof e!=='object'||Array.isArray(e))return e;
  const supplied=Array.isArray(e.fact_uids)?e.fact_uids:[],ids=[],bad=[];
  for(const uid of supplied){
   const f=by.get(uid);
   if(!c.input_audit.snapshot_bound||!f||f.kind==='question'||f.guard_state!=='ACCEPTED_LITERAL')bad.push(uid);
   else ids.push(f.id);
  }
  if(bad.length)pending.push({type:'CENTRAL_EVIDENCE_LINK_HELD',evidence_id:String(e.evidence_id||''),fact_uids:bad,reason:'UNBOUND_OR_HELD_FACT'});
  if((e.proves||[]).length||(e.proves_quotes||[]).length)pending.push({type:'LEGACY_EVIDENCE_LINK_HELD',evidence_id:String(e.evidence_id||''),reason:'STABLE_ID_REQUIRED'});
  const eid=String(e.evidence_id||'').slice(0,40);if(eid&&seen.has(eid))throw Error('DUPLICATE_EVIDENCE_ID');seen.add(eid);
  return {...e,proves:[...new Set(ids)],proves_quotes:[],authenticity:e.authenticity==='verified'?'unverified':e.authenticity,probative:'unknown'};
 });
 if(c.element_confirmations.length)pending.push({type:'ELEMENT_CONFIRMATION_HELD',reason:'AUTHENTICATED_REVIEW_REQUIRED'});
 c.element_confirmations=[];
}
function prepare(card,record){
 const by=new Map(record.snapshot.sources.map(s=>[s.id,s])),rows=[],answers=[];
 for(const el of card.elements){
  const candidates=[];
  for(const f of record.items){
   if(f.kind==='question')continue;
   const s=by.get(f.source_id);need(s&&s.text.slice(f.span.start,f.span.end)===f.text,'SOURCE');
   // Existing linguistic screen only. It does not certify source meaning or legal applicability.
   const sides=['yes','no'].filter(v=>G.check(el,v,f.text,s.text));
   if(sides.length!==1)continue;
   candidates.push({fact_id:f.id,fact_uid:f.fact_uid,source_id:f.source_id,span:copy(f.span),candidate_value:sides[0],guard_state:f.guard_state,role:f.guard_state==='ACCEPTED_LITERAL'?'CONDITIONAL_NARRATIVE_CANDIDATE':'HELD_REVIEW_ONLY',proof:'UNKNOWN',legal_approval:false});
  }
  const eligible=candidates.filter(x=>x.guard_state==='ACCEPTED_LITERAL');
  // A unique candidate can go to the existing T06 matcher, never to proof automatically.
  if(eligible.length===1)answers.push({id:el.id,v:eligible[0].candidate_value,quote:eligible[0].span.quote});
  rows.push({id:el.id,candidates,eligible_count:eligible.length});
 }
 return {answers,rows,eligible_text:record.items.filter(x=>x.guard_state==='ACCEPTED_LITERAL'&&x.kind!=='question').map(x=>x.text).join('\n')};
}
function finish(card,ref,prepared,native,record,evidence){
 need(ref&&ref.source_sha256&&Array.isArray(native.rows),'REF_OR_ROWS');
 const by=new Map(record.items.map(x=>[x.id,x])),src=new Map(record.snapshot.sources.map(s=>[s.id,s])),evs=evidence?.list||[],rows=[];
 for(const r of native.rows){
  const pre=prepared.rows.find(x=>x.id===r.id);need(pre,'ROW');
  // Bind native yes/no only if T06 quote is exact in one accepted source and the same candidate passed screening.
  const matches=pre.candidates.filter(x=>x.guard_state==='ACCEPTED_LITERAL'&&x.candidate_value===r.v&&r.quote&&by.get(x.fact_id).text.includes(r.quote));
  const links=matches.length===1?[matches[0]]:[];
  const candidates=pre.candidates.map(x=>{
   const f=by.get(x.fact_id),s=src.get(f.source_id);need(f.fact_uid===x.fact_uid&&s.text.slice(x.span.start,x.span.end)===x.span.quote,'LINK');
   const linked=evs.filter(e=>e.proves.includes(f.id)).map(e=>({evidence_id:e.evidence_id,existence:e.existence,authenticity:e.authenticity,probative:e.probative}));
   need(linked.every(e=>e.authenticity!=='verified'&&e.probative==='unknown'),'PROOF_PROMOTION');
   return {...x,evidence:linked,proof:'UNKNOWN'};
  });
  const element_uid='element-'+digest([ref.key,ref.source_sha256,String(r.id),r.text]);
  rows.push({...r,element_uid,source_id:ref.source_id,article:ref.article,source_sha256:ref.source_sha256,fact_ids:links.map(x=>x.fact_id),fact_uids:links.map(x=>x.fact_uid),candidate_links:candidates,link_state:links.length?'CONDITIONAL_NARRATIVE_LINK':candidates.length?'REVIEW_REQUIRED':'UNRESOLVED',evidence_ids:[...new Set(links.flatMap(x=>evs.filter(e=>e.proves.includes(x.fact_id)).map(e=>e.evidence_id)))],proof_value:null,legal_approval:false,produced_by:provenance});
 }
 return {...native,rows,proof_value:null,link_contract:{schema:'misbar.element-links.v1',card_status:card.status||'LEGACY_STATUS_ABSENT',source_id:ref.source_id,article:ref.article,source_sha256:ref.source_sha256,rows:rows.length,bound_rows:rows.filter(r=>r.fact_ids.length).length,review_candidates:rows.reduce((n,r)=>n+r.candidate_links.length,0),legal_approval:false,limitations:['EXISTING_CARD_COVERAGE_ONLY','LINGUISTIC_CANDIDATES_NOT_ENTAILMENT','NO_AUTHENTICATED_EVIDENCE_REVIEW','NO_RULE_BINDING']}};
}
module.exports={input,prepare,finish};
})();
