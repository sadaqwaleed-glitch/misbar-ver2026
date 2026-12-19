'use strict';
// Shared factual-understanding contract. No statutes, retrieval, legal conclusions, or network.
const crypto=require('node:crypto');
const C=require('./epistemic-coordinator-002.cjs'),FI=require('./candidate-stage3/lib/fact-index.js'),FS=require('./candidate-stage3/lib/fact-slots.js');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const clone=x=>JSON.parse(JSON.stringify(x)),norm=C.norm;
const KINDS=new Set(['NARRATIVE','PARTY_ACCOUNT','OPPONENT_ACCOUNT','DOCUMENT_TEXT','EVIDENCE_MENTION']);
const ID=/^[A-Za-z0-9_.:-]{1,100}$/;
const deepFreeze=o=>{if(o&&typeof o==='object'&&!Object.isFrozen(o)){for(const v of Object.values(o))deepFreeze(v);Object.freeze(o)}return o};
const span=(s,start,end)=>({start,end,quote:s.slice(start,end)});
const pick=(text,from,to)=>{while(from<to&&/[\s،؛,.!?؟]/u.test(text[from]))from++;while(to>from&&/[\s،؛,.!?؟]/u.test(text[to-1]))to--;return to>from?span(text,from,to):null};
const PARTIES=/(?:صاحب العمل|المدعى عليه|المدعي عليه|الطرف الآخر|الطرف المتضرر|الطرف الأخر|المشتري|البائع|المستأجر|المؤجر|العامل|العاملة|الموظف|الموظفة|الموكل|الخصم|المدين|الدائن|المتهم|المشتكي|الشركة|المنشأة|المشغل|المصرف|البنك|المقاول|المهندس|المالك|المورد|المستفيد|الساحب|الورثة|الزوجة|الزوج|الإدارة|النيابة|المحامي)(?![\p{L}\p{M}])/gu;
const PRETEXT=/(?:^|\s)(بدعوى|بحجة|بزعم|بذريعة|متذرعاً|متذرعة|مبرراً|مبررة)(?=\s)/gu;
const OMISSION=/(?:^|\s)(?:و)?(?:دون|بدون|بلا)(?=\s)/gu;
const REPORT=/(?:^|\s)(?:و)?(?:ذكر|ذكرت|قال|قالت|أفاد|أفادت|ادعى|ادعت|يدعي|تدعي)(?=\s)/u;
function sourceInputs(input){
 if(!input||typeof input!=='object'||Array.isArray(input))throw Error('INVALID_INPUT');
 if(input.sources!==undefined&&!Array.isArray(input.sources))throw Error('INVALID_SOURCES');
 const rows=input.sources??[
 {id:'narrative',kind:'NARRATIVE',text:input.facts},
 {id:'opponent',kind:'OPPONENT_ACCOUNT',text:input.opponent_defenses},
 {id:'document',kind:'DOCUMENT_TEXT',text:input.document},
 {id:'evidence',kind:'EVIDENCE_MENTION',text:input.evidence}
 ].filter(x=>x.text!==undefined&&x.text!==null&&x.text!=='');
 if(!rows.length||rows.length>16)throw Error('SOURCE_COUNT');
 let size=0;const ids=new Set();
 return rows.map(x=>{if(!x||!ID.test(x.id||'')||!KINDS.has(x.kind)||typeof x.text!=='string'||!x.text.trim()||x.text.length>16000||ids.has(x.id))throw Error('INVALID_SOURCE');ids.add(x.id);size+=x.text.length;if(size>64000)throw Error('INPUT_TOO_LARGE');return {id:x.id,kind:x.kind,text:x.text,sha256:sha(x.text),verification:'UNVERIFIED',offset_unit:'UTF-16'}});
}
function mentions(text,sourceId){return [...text.matchAll(PARTIES)].filter(x=>x.index===0||!/\p{L}|\p{M}/u.test(text[x.index-1])).map((x,i)=>({id:sourceId+':M'+(i+1),source_id:sourceId,span:span(text,x.index,x.index+x[0].length),role_candidate:x[0],identity:'UNKNOWN'}));}
function shifted(p,offset,text){if(!p)return null;const start=p.start+offset,end=p.end+offset;if(text.slice(start,end)!==p.quote)return null;return {start,end,quote:p.quote};}
function splitNarrative(text,u){
 // Existing epistemic unit first; only split direct narration, not the contents of a claim.
 if(u.state!=='STATED')return [{source:u.source,state:u.state,old:u,origin:'EXISTING_COORDINATOR'}];
 const p=u.source,raw=p.quote,markers=[{at:0,kind:'STATED'}];
 for(const x of raw.matchAll(PRETEXT)){const at=x.index+x[0].indexOf(x[1]);if(at>0)markers.push({at,kind:'DEFENSE'});}
 for(const x of raw.matchAll(OMISSION)){let at=x.index+(x[0][0]===' '?1:0);if(at<=0)continue;const pre=markers.filter(y=>y.kind==='DEFENSE'&&y.at<at).at(-1);const enclosed=pre&&/(?:"[^"\n]+"|«[^»\n]+»)/u.test(raw.slice(pre.at,at));markers.push({at,kind:pre&&!enclosed?'UNRESOLVED_SCOPE':'STATED_NEGATIVE'});}
 // Preserve source boundary and ordering; connector cues are proposals, not proof of clause dependency.
 for(const x of raw.matchAll(/[،,]\s*(?=(?:و)?(?:بعد|ثم|تم|تلقى|تسلم|التزم|امتنع|رفض|أخطر|سدد|دفع|تأخر|قدّم|قدم|استلم|سلّم|سلم)(?:\s|[هتها]))|\s+(?=مع بقاء\s)/gu)){
 const at=x.index+x[0].length;if(at>0&&!markers.some(m=>m.kind!=='STATED'&&m.at<at))markers.push({at,kind:'STATED'});}
 const sorted=[...new Map(markers.sort((a,b)=>a.at-b.at).map(x=>[x.at,x])).values()],out=[];
 for(let i=0;i<sorted.length;i++){
  const a=sorted[i],q=pick(text,p.start+a.at,p.start+(sorted[i+1]?.at??raw.length));if(!q)continue;
  out.push({source:q,state:a.kind,old:sorted.length===1?u:null,origin:sorted.length===1?'EXISTING_COORDINATOR':'CLAUSE_BOUNDARY_CANDIDATE'});
 }
 return out;
}
function localFields(text,p,kind){
 const raw=p.quote,m=raw.match(/^(?:بدعوى|بحجة|بزعم|بذريعة|متذرعاً|متذرعة|مبرراً|مبررة)\s*/u);
 const n=raw.match(/^(?:و)?(?:دون|بدون|بلا)\s*/u);
 const topic=m?pick(text,p.start+m[0].length,p.end):n?pick(text,p.start+n[0].length,p.end):p;
 return {topic:topic||p,act:m?span(text,p.start,p.start+m[0].trimEnd().length):null,negation:n?topic:null};
}
function buildSource(s){
 const parsed=C.build(s.text),ms=mentions(s.text,s.id),records=[],warnings=[];
 for(const u of parsed.claims)for(const part of splitNarrative(s.text,u)){
  const q=part.source,old=part.old,fields=old?{topic:old.topic,act:old.act,negation:old.negation}:localFields(s.text,q,part.state);
  let speaker=old?.speaker||null;
  // Explicit surface role after reporting/asking verb, including relative labels.
  if(!speaker&&['ALLEGED','DEFENSE','DENIED','REQUESTED'].includes(part.state)&&old?.act){
   const tail=s.text.slice(old.act.end,q.end),a=tail.match(/^\s+(?:الطرف الآخر|الطرف الأخر|الطرف المتضرر)(?=\s|$)/u);
   if(a){const start=old.act.end+a[0].search(/\S/u);speaker=span(s.text,start,old.act.end+a[0].length);fields.topic=pick(s.text,speaker.end,q.end)||fields.topic;}
  }
  const inUnit=ms.filter(m=>m.span.start>=q.start&&m.span.end<=q.end),prior=records.at(-1);
  let speaker_candidate=null;
  if(!speaker&&['ALLEGED','DEFENSE','DENIED','REQUESTED'].includes(part.state)&&prior&&(part.state==='DEFENSE'||REPORT.test(q.quote))){
   const candidates=ms.filter(m=>m.span.start>=prior.source.start&&m.span.end<=prior.source.end);
   const kinds=new Set(candidates.map(x=>norm(x.span.quote)));
   if(kinds.size===1&&candidates.length)speaker_candidate={mention_id:candidates.at(-1).id,span:candidates.at(-1).span,status:'UNRESOLVED_COREFERENCE'};
  }
  const id=s.id+':U'+(records.length+1);
  const state=part.state,discourse=state==='REQUESTED'?'REQUEST':state==='DENIED'?'DENY':state==='DEFENSE'?'DEFEND':state==='ALLEGED'?'REPORT':state==='DOCUMENT_MENTIONED'?'DOCUMENT_MENTION':state==='GAP'?'GAP':state==='UNCERTAIN'?'UNCERTAIN':state==='DISPUTE_REPORTED'?'DISPUTE_REPORTED':state==='UNRESOLVED_SCOPE'?'UNKNOWN_SCOPE':'NARRATION';
  const nestedNegative=[];
  if(['ALLEGED','DEFENSE','REQUESTED','STATED'].includes(state))for(const x of q.quote.matchAll(/(?:^|\s)(?:و)?(?:لم|لن|لا|دون|بدون|بلا)\s+[^،؛.!؟]+/gu)){
   const start=q.start+x.index+(x[0].startsWith(' ')?1:0);nestedNegative.push({span:span(s.text,start,q.start+x.index+x[0].length),scope:'UNKNOWN',polarity:'NEGATIVE_CUE_NOT_SEPARATE_FACT'});
  }
  records.push({id,source_id:s.id,source:q,state,discourse,topic:fields.topic||q,act:fields.act||null,negation:fields.negation||null,speaker,speaker_candidate,subject_candidate:old?.subject_candidate||null,subject_verified:false,attribution:speaker?'EXPLICIT_MENTION':speaker_candidate?'CANDIDATE':'UNKNOWN',proof:'UNKNOWN',mention_ids:inUnit.map(m=>m.id),nested_negative_cues:nestedNegative,legacy_unit_ids:old?[old.id]:[],origin:part.origin,legal_approval:false});
 }
 const events=parsed.legacy.fg.atomic_facts.filter(f=>f.span&&s.text.slice(f.span.start,f.span.end)===f.text).map((f,i)=>{
  const supporting=records.filter(x=>x.source.start<f.span.end&&x.source.end>f.span.start);
  return {id:s.id+':F'+(i+1),source_id:s.id,span:span(s.text,f.span.start,f.span.end),candidate_action:f.act||null,candidate_actor:f.actor||null,candidate_object:f.object||null,actor_verified:false,proof:'UNKNOWN',record_ids:supporting.map(x=>x.id),role:'EVENT_CANDIDATE',legal_approval:false};
 });
 // A role mention does not establish identity, a reported date is not a computed legal deadline.
 const dates=FS.dates(s.text).map((d,i)=>({id:s.id+':D'+(i+1),normalized:d.iso,raw_normalized:d.raw,role:'DATE_MENTION',verified:false}));
 const amountCandidates=FS.amounts(s.text).map((x,i)=>({id:s.id+':A'+(i+1),value:x.value,currency:x.currency,role_candidate:x.role||null,verified:false,source_description:x.source||null}));
 const gaps=records.filter(r=>r.state==='GAP').map(r=>({id:s.id+':G:'+r.id,kind:'EXPLICIT_INFORMATION_GAP',record_id:r.id,source_id:s.id,span:r.topic,required_for_legal_issue:'UNKNOWN',status:'UNKNOWN'}));
 for(const label of parsed.legacy.slots.missing)gaps.push({id:s.id+':G'+(gaps.length+1),kind:'FIELD_NOT_EXTRACTED',record_id:null,source_id:s.id,span:null,label,required_for_legal_issue:'UNKNOWN',status:'UNKNOWN'});
 if(records.some(x=>['ALLEGED','DENIED','DEFENSE','REQUESTED'].includes(x.state)&&!x.speaker))warnings.push('UNRESOLVED_SPEAKER');
 if(records.some(x=>x.nested_negative_cues.length||x.state==='UNRESOLVED_SCOPE'))warnings.push('NESTED_NEGATION_SCOPE_UNRESOLVED');
 if(records.some(x=>x.origin==='CLAUSE_BOUNDARY_CANDIDATE'))warnings.push('CLAUSE_BOUNDARIES_REQUIRE_REVIEW');
 return {records,mentions:ms,events,dates,amountCandidates,gaps,warnings};
}
function validate(snapshot){
 if(!snapshot||snapshot.schema!=='misbar.fact-understanding.v1'||snapshot.legal_approval!==false||snapshot.retrieval_started!==false||!Array.isArray(snapshot.legal_references)||snapshot.legal_references.length!==0)throw Error('CONTRACT');
 const by=new Map(snapshot.sources.map(s=>[s.id,s])),ids=new Set(),rec=new Map(snapshot.records.map(r=>[r.id,r])),men=new Map(snapshot.mentions.map(r=>[r.id,r]));
 if(by.size!==snapshot.sources.length||!ID.test(snapshot.case_id)||snapshot.snapshot_id!==sha(JSON.stringify([snapshot.case_id,snapshot.sources.map(s=>[s.id,s.kind,s.sha256]) ])))throw Error('SNAPSHOT_INTEGRITY');
 const sameSource=(m,id,sid)=>m.has(id)&&m.get(id).source_id===sid;
 const check=(sid,p)=>{if(!p)return;const s=by.get(sid);if(!s||!Number.isInteger(p.start)||!Number.isInteger(p.end)||p.start<0||p.end<=p.start||p.end>s.text.length||s.text.slice(p.start,p.end)!==p.quote)throw Error('SPAN_MISMATCH '+sid)};
 for(const s of snapshot.sources)if(s.sha256!==sha(s.text)||s.verification!=='UNVERIFIED')throw Error('SOURCE_INTEGRITY');
 for(const x of [...snapshot.records,...snapshot.mentions,...snapshot.events,...snapshot.gaps]){if(ids.has(x.id))throw Error('DUPLICATE_ID');ids.add(x.id);if(!by.has(x.source_id))throw Error('SOURCE_MISSING');}
 for(const r of snapshot.records){for(const k of ['source','topic','act','negation','speaker'])check(r.source_id,r[k]);if(r.speaker_candidate){check(r.source_id,r.speaker_candidate.span);if(!sameSource(men,r.speaker_candidate.mention_id,r.source_id))throw Error('MENTION_LINK');}
 for(const n of r.nested_negative_cues)check(r.source_id,n.span);for(const id of r.mention_ids)if(!sameSource(men,id,r.source_id))throw Error('MENTION_LINK');if(r.proof!=='UNKNOWN'||r.legal_approval!==false)throw Error('PROOF_PROMOTION');}
 for(const m of snapshot.mentions)check(m.source_id,m.span);
 for(const e of snapshot.events){check(e.source_id,e.span);if(e.proof!=='UNKNOWN'||e.actor_verified!==false||e.record_ids.some(x=>!sameSource(rec,x,e.source_id)))throw Error('EVENT_LINK');}
 for(const g of snapshot.gaps){check(g.source_id,g.span);if(g.record_id&&!sameSource(rec,g.record_id,g.source_id))throw Error('GAP_LINK');}
 for(const p of snapshot.relations){if(!rec.has(p.left)||!rec.has(p.right)||p.proof!=='UNKNOWN'||p.status!=='POSSIBLE_CONFLICT_REQUIRES_STRUCTURED_REVIEW')throw Error('RELATION_LINK');}
 return true;
}
function analyze(input){
 const sources=sourceInputs(input),caseId=input.case_id??'case-'+sha(JSON.stringify(sources.map(s=>[s.id,s.kind,s.sha256]))).slice(0,16);
 if(typeof caseId!=='string'||!ID.test(caseId))throw Error('INVALID_CASE_ID');
 const parts=sources.map(buildSource),records=parts.flatMap(p=>p.records);
 const relations=[];
 for(let i=0;i<records.length;i++)for(let j=i+1;j<records.length;j++){
 const a=records[i],b=records[j];if(!(['ALLEGED','DEFENSE'].includes(a.state)&&b.state==='DENIED'||['ALLEGED','DEFENSE'].includes(b.state)&&a.state==='DENIED'))continue;
 if(norm(a.topic.quote)!==norm(b.topic.quote))continue;
 const speakerIdentity=a.speaker&&b.speaker?(norm(a.speaker.quote)===norm(b.speaker.quote)?'SAME_SURFACE_LABEL':'DIFFERENT_SURFACE_LABEL'):'UNKNOWN';
 relations.push({id:'R'+(relations.length+1),left:a.id,right:b.id,topic_identity:'EXACT_SURFACE_TEXT',speaker_identity:speakerIdentity,subject_identity:'UNKNOWN',time_identity:'UNKNOWN',scope_identity:'UNKNOWN',status:'POSSIBLE_CONFLICT_REQUIRES_STRUCTURED_REVIEW',proof:'UNKNOWN'});
 }
 const out={schema:'misbar.fact-understanding.v1',case_id:caseId,snapshot_id:sha(JSON.stringify([caseId,sources.map(s=>[s.id,s.kind,s.sha256])])),sources,records,mentions:parts.flatMap(x=>x.mentions),events:parts.flatMap(x=>x.events),date_mentions:parts.flatMap(x=>x.dates),amount_candidates:parts.flatMap(x=>x.amountCandidates),gaps:parts.flatMap(x=>x.gaps),relations,warnings:[...new Set(parts.flatMap(x=>x.warnings))],legal_approval:false,retrieval_started:false,legal_references:[],model_policy:'NO_MODEL_DECISION',status:'CANDIDATE_UNDERSTANDING',limitations:['ROLE_MENTIONS_NOT_RESOLVED_IDENTITIES','NO_FULL_MORPHOSYNTACTIC_PARSER','NO_LEGAL_PROOF','NO_VERIFIED_COREFERENCE','NORMALIZED_DATES_AND_AMOUNTS_ARE_CANDIDATES']};
 validate(out);return deepFreeze(out);
}
function readView(snapshot,name){
 validate(snapshot);
 const base={case_id:snapshot.case_id,snapshot_id:snapshot.snapshot_id,schema:snapshot.schema,legal_approval:false,retrieval_started:false};
 const all=snapshot.records;
 const views={
  issues:()=>({...base,records:all,events:snapshot.events,gaps:snapshot.gaps,mentions:snapshot.mentions}),
  evidence:()=>({...base,records:all.filter(x=>x.state!=='REQUESTED'),gaps:snapshot.gaps,mentions:snapshot.mentions,sources:snapshot.sources.map(({id,kind,sha256,verification})=>({id,kind,sha256,verification}))}),
  contradictions:()=>({...base,records:all.filter(x=>['ALLEGED','DENIED','DEFENSE','DISPUTE_REPORTED'].includes(x.state)),relations:snapshot.relations}),
  timeline:()=>({...base,events:snapshot.events,date_mentions:snapshot.date_mentions}),
  demands:()=>({...base,records:all.filter(x=>x.state==='REQUESTED'),amount_candidates:snapshot.amount_candidates}),
  gaps:()=>({...base,gaps:snapshot.gaps,warnings:snapshot.warnings})
 };
 if(!Object.hasOwn(views,name))throw Error('UNKNOWN_VIEW');return deepFreeze(clone(views[name]()));
}
module.exports={analyze,validate,readView};
