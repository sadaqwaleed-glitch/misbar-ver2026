'use strict';
const crypto=require('node:crypto');
const A=require('./candidate-stage3/lib/article-index.js');
const Scope=require('./candidate-stage3/lib/ask-opinion-scope.js');
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
const key=a=>String(a.doc_id)+':'+String(a.article_no);
const need=(b,m)=>{if(!b)throw Error('AUTHORITY_TRACE:'+m)};
const generic=new Set(A.tokens('\u0642\u0627\u0646\u0648\u0646 \u0645\u0627\u062f\u0629 \u062d\u0643\u0645 \u062d\u0642 \u062f\u0639\u0648\u0649 \u0645\u062d\u0643\u0645\u0629 \u0645\u0628\u0644\u063a \u0634\u062e\u0635 \u0634\u064a\u0621 \u0633\u0646\u0629 \u0637\u0631\u0641 \u0645\u0648\u0636\u0648\u0639 \u0637\u0644\u0628 \u0642\u0627\u0644 \u062f\u0641\u0639'));
const terms=x=>[...new Set(A.tokens(x).filter(t=>t.length>=3&&!generic.has(t)))];
// Narrow screening only: no absence-of-cue is a finding of legal inapplicability.
const domains=[
 ['LABOR',/\u0642\u0627\u0646\u0648\u0646 (?:\u0627\u0644)?\u0639\u0645\u0644|\u0627\u0644\u0639\u0645\u0627\u0644|\u0627\u0635\u0627\u0628\u0627\u062a \u0627\u0644\u0639\u0645\u0644/,/\u0639\u0642\u062f \u0639\u0645\u0644|\u0635\u0627\u062d\u0628 \u0627\u0644\u0639\u0645\u0644|\u0627\u062c\u0631\u0647|\u0627\u062c\u0648\u0631|\u0631\u0627\u062a\u0628|\u0641\u0635\u0644 \u062a\u0639\u0633\u0641\u064a|\u0645\u0643\u0627\u0641\u0627\u0647 \u0646\u0647\u0627\u064a\u0647|\u0627\u0635\u0627\u0628\u0647 \u0639\u0645\u0644/],
 ['MUNICIPAL',/\u0628\u0644\u062f\u064a\u0647|\u0627\u0644\u0628\u0644\u062f\u064a\u0627\u062a|\u0645\u062c\u0644\u0633 \u0642\u0631\u0648\u064a|\u0647\u064a\u064a\u0627\u062a \u0645\u062d\u0644\u064a\u0647/,/\u0628\u0644\u062f\u064a\u0647|\u0627\u0644\u0628\u0644\u062f\u064a\u0627\u062a|\u0645\u062c\u0644\u0633 \u0642\u0631\u0648\u064a|\u0647\u064a\u064a\u0647 \u0645\u062d\u0644\u064a\u0647|\u0631\u062e\u0635\u0647 \u0628\u0646\u0627\u0621|\u062a\u0631\u062e\u064a\u0635 \u0628\u0646\u0627\u0621/],
 ['INSURANCE',/\u0642\u0627\u0646\u0648\u0646 \u0627\u0644\u062a\u0627\u0645\u064a\u0646|\u0634\u0631\u0643\u0627\u062a \u0627\u0644\u062a\u0627\u0645\u064a\u0646/,/\u062a\u0627\u0645\u064a\u0646|\u0628\u0648\u0644\u064a\u0635\u0647|\u0627\u0644\u0645\u0648\u0645\u0646|\u0635\u0646\u062f\u0648\u0642 \u062a\u0639\u0648\u064a\u0636/],
 ['FAMILY',/\u0627\u0644\u0627\u062d\u0648\u0627\u0644 \u0627\u0644\u0634\u062e\u0635\u064a\u0647|\u0627\u0644\u0645\u0648\u0627\u0631\u064a\u062b/,/\u0637\u0644\u0627\u0642|\u062d\u0636\u0627\u0646\u0647|\u0646\u0641\u0642\u0647|\u0645\u064a\u0631\u0627\u062b|\u062a\u0631\u0643\u0647|\u062d\u0635\u0631 \u0627\u0631\u062b|\u0645\u0647\u0631|\u0648\u0631\u062b\u0647/],
 ['LAND',/\u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u0627\u0631\u0627\u0636\u064a|\u062a\u0633\u0648\u064a\u0647 \u0627\u0644\u0627\u0631\u0627\u0636\u064a|\u0627\u0644\u0627\u0645\u0648\u0627\u0644 \u063a\u064a\u0631 \u0627\u0644\u0645\u0646\u0642\u0648\u0644\u0647/,/\u0639\u0642\u0627\u0631|\u0642\u0637\u0639\u0647 \u0627\u0631\u0636|\u0637\u0627\u0628\u0648|\u0627\u0644\u0627\u0631\u0627\u0636\u064a|\u0627\u0645\u0648\u0627\u0644 \u063a\u064a\u0631 \u0645\u0646\u0642\u0648\u0644\u0647/]
];
const rankOf=(xs,k)=>Array.isArray(xs)&&xs.includes(k)?xs.indexOf(k)+1:null;
function build({record,refs,rank,live,guard,lookup}){
 const whole=record.snapshot.sources.map(s=>s.text).join('\n'),normalized=A.norm(whole);
 const sourceBy=new Map(record.snapshot.sources.map(s=>[s.id,s]));
 const factBy=new Map(record.items.map(f=>[f.id,f]));
 const issues=new Map();
 for(const i of record.issues){
  const f=factBy.get(i.legacy_fact_id),s=f&&sourceBy.get(f.source_id);
  need(f&&s&&f.guard_state==='ACCEPTED_LITERAL'&&f.text===i.query&&s.text.slice(f.span.start,f.span.end)===f.text&&hash(s.text)===s.sha256,'ISSUE_SOURCE');
  const g=guard.issues.find(x=>x.issue_uid===i.issue_uid);
  need(g&&g.fact_uid===f.fact_uid,'ISSUE_GUARD');
  issues.set(i.id,{issue:i,fact:f,allowed:new Set(g.eligible_keys)});
 }
 const entries=[];
 for(const a of refs){
  const k=key(a),original=lookup(a.doc_id,a.article_no);
  need(original&&original.text===a.text&&original.law_title===a.law_title&&hash(a.text)===a.source_sha256,'ARTICLE_IDENTITY');
  const rank_trace={final:rankOf(rank,k),base:rankOf(live.base_rank||live.rank,k),lexical:rankOf(live.lex,k),dense:rankOf(live.dense,k),graph:rankOf(live.graph?.rank,k),issue_added:rankOf(live.central_issue_candidates,k)};
  const domain_holds=domains.filter(([id,t,c])=>t.test(A.norm(a.law_title))&&!c.test(normalized)).map(([id])=>id);
  const legacyScope=Scope.scope(whole,{source_id:'M'+a.doc_id,article:a.article_no,law:a.law_title,text:a.text});
  const body=new Set(terms(a.text)),links=[];
  for(const {issue:i,fact:f,allowed} of issues.values()){
   if(!allowed.has(k))continue;
   const pos=i.retrieval.candidates.findIndex(c=>c.key===k),hit=i.retrieval.candidates[pos];
   need(pos>=0&&hit.article_sha256===a.source_sha256&&hit.quote===a.text,'ISSUE_HIT');
   const overlap=terms(i.query).filter(t=>body.has(t));
   links.push({issue_id:i.id,issue_uid:i.issue_uid,fact_uid:f.fact_uid,source_id:f.source_id,source_span:f.span,query:i.query,query_sha256:hash(i.query),issue_rank:pos+1,matched_terms:overlap,role:'RESEARCH_QUERY_LINK',relevance:overlap.length>=2?'LEXICAL_CORROBORATION':'UNRESOLVED'});
  }
  const supported=links.filter(l=>l.relevance==='LEXICAL_CORROBORATION');
  const holds=[];
  if(!supported.length)holds.push(links.length?'NO_DISTINCTIVE_TEXT_CORROBORATION':'NO_VERIFIED_ISSUE_RETRIEVAL_LINK');
  if(domain_holds.length)holds.push('SPECIALIZED_DOMAIN_CUE_MISSING');
  if(legacyScope.status==='OUT_OF_SCOPE')holds.push('EXISTING_SCOPE_SCREEN_MISMATCH');
  if(A.generic(a.text))holds.push('GENERIC_ARTICLE_REQUIRES_REVIEW');
  const eligible=holds.length===0;
  const ranking_reason=Object.entries(rank_trace).filter(([,v])=>v!==null).map(([n,v])=>n+':'+v).concat(links.map(l=>'issue '+l.issue_id+':'+l.issue_rank)).join('; ')||'KNOWLEDGE_EXPANSION_ONLY';
  entries.push({key:k,source_id:'M'+a.doc_id,article:String(a.article_no),law:a.law_title,source_sha256:a.source_sha256,rank_trace,ranking_reason,issue_links:links,linked_issue_ids:eligible?supported.map(l=>l.issue_id):[],domain_holds,scope_screen:legacyScope,holds,status:eligible?'RESEARCH_LINKED':'HELD_RESEARCH_ONLY',candidate_for_conditional_review:eligible,applicability:'UNRESOLVED',legal_approval:false});
 }
 return {schema:'misbar.authority-retrieval-trace.v1',entries,issue_count:issues.size,linked_count:entries.filter(e=>e.candidate_for_conditional_review).length,held_count:entries.filter(e=>!e.candidate_for_conditional_review).length,legal_approval:false,scope_certified:false};
}
module.exports={build};
