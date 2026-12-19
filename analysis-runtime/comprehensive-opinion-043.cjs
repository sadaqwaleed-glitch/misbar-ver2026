'use strict';
const crypto=require('node:crypto'),A=require('./candidate-stage3/lib/article-index.js');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex'),need=(x,m)=>{if(!x)throw Error('OPINION_043:'+m)},flags={legal_approval:false,final_basis:false,proof:'UNKNOWN'};
const leaves=n=>!n?[]:Array.isArray(n)?n.flatMap(leaves):n.type==='LEAF'?[n]:(n.children||[n.child]).flatMap(leaves);
const tokens=s=>[...new Set(A.tokens(s).filter(t=>t.length>=3))];
function build({record,w04,bundle,conditional,cards,lookup,guard,official}){
 const text=record.snapshot.sources.find(s=>s.id==='narrative')?.text;
 need(text===bundle.record.text&&sha(text)===bundle.source_sha256,'NARRATIVE');
 const units=new Map(bundle.record.items.map(u=>[u.id,u.span]));
 const full=x=>{const s=units.get(x.unit_id);need(s&&text.slice(s.start,s.end)===s.quote&&s.start<=x.span.start&&s.end>=x.span.end,'FACT_SPAN');return s};
 const refs=new Map(conditional.topics.flatMap(t=>t.references).map(h=>[h.key,h]));
 const issues=w04.queries.map(q=>{
  const unit=full(q.anchor),terms=tokens(q.query),candidates=[],unresolved=[];
  const pool=new Map([...refs,...q.references.map(h=>[h.key,h])]);
  for(const [key,h] of pool){
   const card=cards.find(c=>c.key===key);if(!card)continue;
   for(const r of card.rules||[]){
    const ls=leaves(r.antecedent),es=leaves(r.exceptions),ruleTerms=new Set(tokens([r.title,...ls.flatMap(l=>[l.label,...(l.terms||[])])].join(' ')));
    if(!terms.length||!terms.every(t=>ruleTerms.has(t)))continue;
    const a=lookup(...key.split(':')),g=guard.inspect(key,'OPINION_RULE_043');
    need(a&&sha(a.text)===a.source_sha256&&a.source_sha256===h.source_sha256&&r.source.key===key&&r.source.sha256===a.source_sha256&&r.source.text===a.text,'RULE_SOURCE');
    if(!g.pass||official(a.doc_id,a.article_no)?.repealSignal||a.meta.force!=='UNRESOLVED'||r.partial_source||r.source.possible_truncation){unresolved.push({rule_id:r.rule_id,reason:'SOURCE_REVIEW'});continue;}
    const clause=l=>{need(typeof l.quote==='string'&&a.text.slice(l.start,l.end)===l.quote,'CLAUSE');return {label:l.label,quote:l.quote,start:l.start,end:l.end,terms:l.terms||[]}};
    if(!r.effect?.quote||a.text.slice(r.effect.start,r.effect.end)!==r.effect.quote){unresolved.push({rule_id:r.rule_id,reason:'EFFECT_SOURCE'});continue;}
    let conditions,exceptions;
    try{conditions=ls.map(clause);exceptions=es.map(clause)}catch(e){unresolved.push({rule_id:r.rule_id,reason:e.message});continue}
    if(!conditions.length)continue;
    const linked=conditions.map(l=>{const lt=tokens(l.terms.join(' ')),ut=new Set(tokens(unit.quote+' '+q.query));return {...l,matched_terms:lt.filter(t=>ut.has(t)),fact_span:unit,state:'UNKNOWN',semantic_verified:false}});
    candidates.push({rule_id:r.rule_id,title:r.title,key,source_id:h.source_id,article:h.article,law:h.law,source_sha256:h.source_sha256,effect:r.effect,conditions:linked,exceptions,evidence_questions:r.evidence_questions||[],force:'UNRESOLVED',applicability:'UNRESOLVED',rule_review_status:r.authority_meta.review_status,...flags});
   }
  }
  return {id:q.id,question:q.query,anchor:q.anchor.span,context:unit,rule_candidates:candidates,research_reference_keys:q.references.map(h=>h.key),status:candidates.length?'CONDITIONAL_RULE_REVIEW':q.references.length?'TEXT_REVIEW_ONLY':'UNRESOLVED',unresolved,...flags};
 });
 const events=w04.events.map((e,i)=>({id:i+1,kind:e.kind_candidate,quote:e.span,context:full(e),speaker_candidate:e.speaker_candidate,actor_candidate:e.actor_candidate,attribution_verified:false,...flags}));
 const questions=[...new Set(issues.flatMap(i=>i.rule_candidates.flatMap(r=>r.evidence_questions)))];
 const resolved=issues.filter(i=>i.rule_candidates.length).length;
 return {schema:'misbar.comprehensive-opinion.v043',source_sha256:bundle.source_sha256,mode:'DRAFT_CONDITIONAL',issues,events,evidence_questions:questions,counts:{issues:issues.length,rule_linked:resolved,unresolved:issues.length-resolved,rule_links:issues.reduce((n,i)=>n+i.rule_candidates.length,0)},contract:w04.contract,amounts:w04.amounts,final_status:'REVIEW_REQUIRED',...flags};
}
module.exports={build};