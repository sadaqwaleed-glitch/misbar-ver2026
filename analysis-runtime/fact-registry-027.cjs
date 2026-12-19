'use strict';(function mod(){
const crypto=require('crypto'),Party=require('./party-registry-027.cjs'),Identity=require('./central-identity-027.cjs'),Understanding=require('./fact-understanding-v1-002.cjs');
const sha=x=>crypto.createHash('sha256').update(x).digest('hex'),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),need=(b,m)=>{if(!b)throw Error('FACT_REGISTRY:'+m)};
const digits=s=>s.replace(/[٠-٩۰-۹]/gu,c=>String(c.charCodeAt(0)-(c.charCodeAt(0)>=0x06f0?0x06f0:0x0660)));
const datePattern='[0-9٠-٩۰-۹]{4}[-/][0-9٠-٩۰-۹]{1,2}(?:[-/][0-9٠-٩۰-۹]{1,2})?';
const label='(?:هـ|[أإآابتثجحخدذرزسشصضطظعغفقكلمنهوي])(?:[-‐‑–][0-9٠-٩۰-۹]+)?';
const role='(?:المدعى عليه|صاحب العمل|حارس البناية|المؤجر|المستأجر|المشتري|البائع|العامل|العاملة|الشركة|المصرف|البنك|المقاول|المتهم|المشتكي|الدائن|المدين|الموكل|الخصم|المالك|المورد|الموظف|النيابة|المدعي|الشاهد)';
const subject='(?:\\('+label+'\\)|'+role+')';
const report='(?:قال|قالت|يقول|تقول|ذكر|ذكرت|يذكر|تذكر|ادعى|ادعت|يدعي|تدعي|أفاد|أفادت|زعم|زعمت|أنكر|أنكرت|ينكر|تنكر|نفى|نفت|يشهد|تشهد|شهد|شهدت|يطلب|تطلب|طلب|طلبت|يطالب|تطالب|طالب|طالبت)';
const action='(?:يوقّع|يوقع|توقع|وقّع|وقع|وقعت|تبيع|يبيع|باع|باعت|تؤجر|يؤجر|أجر|أجرت|توكل|يوكل|وكّل|وكل|تعزل|يعزل|عزل|عزلت|ترهن|يرهن|رهن|رهنت|تؤمن|يؤمن|أمّن|أمنت|تفسخ|يفسخ|فسخ|فسخت|تسدد|يسدد|سدد|سددت|يدفع|تدفع|دفع|دفعت|يستلم|تستلم|استلم|استلمت|يسلم|تسلم|سلّم|سلم|سلمت|يقدم|تقدم|قدم|قدمت|يقدّم|تقدّم|تفحص|يفحص|فحص|فحصت|يتحقق|تتحقق|ترفض|يرفض|رفض|رفضت|توقف|يوقف|يكتشف|تكتشف|اكتشف|اكتشفت|ترفع|يرفع|رفع|رفعت|تعدل|يعدل|تعدّل|يعدّل|تدير|يدير|كان|كانت|يعمل|تعمل|عمل|عملت|وصل|وصلت|استأجر|استأجرت)';
const verbs='(?:'+report+'|'+action+')';
const neg='(?:لم|لن|لا|ليس|ليست)';
function dateValue(raw){
 const m=digits(raw).match(/^(\d{4})[-/](\d{1,2})(?:[-/](\d{1,2}))?$/);if(!m)return null;
 const y=Number(m[1]),mo=Number(m[2]),day=m[3]===undefined?null:Number(m[3]);if(y<1||mo<1||mo>12)return null;
 const ym=m[1]+'-'+String(mo).padStart(2,'0');if(day===null)return {value:ym,precision:'MONTH'};
 const d=ym+'-'+String(day).padStart(2,'0'),t=new Date(d+'T00:00:00.000Z');return Number.isFinite(+t)&&t.toISOString().slice(0,10)===d?{value:d,precision:'DAY'}:null;
}
function derive(snapshot,items,registry){
 Understanding.validate(snapshot);Party.validate(registry,snapshot);
 const srcs=new Map(snapshot.sources.map(s=>[s.id,s])),parties=new Map(registry.parties.map(p=>[p.party_id,p])),ids=new Set(),out=[];
 const makeSpan=(s,a,b)=>({source_id:s.id,start:a,end:b,quote:s.text.slice(a,b),source_sha256:s.sha256,offset_unit:'UTF-16'});
 const unset=()=>({value:null,status:'UNRESOLVED',span:null});
 const literal=(s,a,b,value=s.text.slice(a,b),status='LITERAL_CANDIDATE')=>({value,status,span:makeSpan(s,a,b)});
 const rolesFor=pid=>pid?parties.get(pid).roles.map(r=>r.role_id):[];
 function identify(s,a,b){
  const raw=s.text.slice(a,b),par=/^\((.+)\)$/u.exec(raw),lo=par?a+1:a,hi=par?b-1:b;
  const matches=registry.mentions.filter(m=>m.span.source_id===s.id&&m.span.start===lo&&m.span.end===hi);
  const resolved=[...new Set(matches.filter(m=>m.party_id).map(m=>m.party_id))];need(resolved.length<=1,'PARTY_COLLISION');
  const pid=resolved[0]||null;return {value:raw,status:pid?'LITERAL_PARTY_REFERENCE':'UNRESOLVED_IDENTITY',span:makeSpan(s,a,b),party_id:pid,role_at_event:null,role_status:'UNRESOLVED',declared_role_ids:rolesFor(pid)};
 }
 const emptyActor=()=>({...unset(),party_id:null,role_at_event:null,role_status:'UNRESOLVED',declared_role_ids:[]});
 function parse(s,start,end){
  const text=s.text.slice(start,end);
  const subjectFirst=new RegExp('^(?:[وف](?=\\()|(?:لكن|بينما|ثم)\\s+)?('+subject+')\\s+(?:('+neg+')\\s+)?('+verbs+')(?=\\s|$)\\s*(.*)$','du');
  const verbFirst=new RegExp('^(?:[وف])?(?:('+neg+')\\s+)?('+verbs+')\\s+('+subject+')(?=\\s|$)\\s*(.*)$','du');
  let m=subjectFirst.exec(text),si=1,ni=2,vi=3,oi=4;
  if(!m){
   m=verbFirst.exec(text);si=3;ni=1;vi=2;oi=4;
   // Coordinated verb-first clauses may place an object immediately after a verb with an implicit subject.
   if(m&&/^[وف]/u.test(text)&&m[vi]&&text.slice(1).startsWith(m[vi])&&!/^(?:أن|إن)\s/u.test(m[oi]||''))m=null;
  }
  if(!m){
   const r=new RegExp('^(?:[وف])?(?:('+neg+')\\s+)?('+report+')(?=\\s|$)\\s*(.*)$','du').exec(text);
   if(r){const n=r.indices[1],v=r.indices[2],o=r.indices[3],tail=o&&o[1]>o[0]?literal(s,start+o[0],start+o[1],undefined,'LITERAL_COMPLEMENT_NOT_SEMANTIC_OBJECT'):null;return {actor:emptyActor(),act:literal(s,start+v[0],start+v[1]),object:unset(),polarity:n?literal(s,start+n[0],start+n[1],'NEGATIVE_CUE','EXPLICIT_CUE_ONLY'):{value:'UNMARKED',status:'NO_EXPLICIT_MAIN_NEGATION',span:null},tail,report:true};}
  }
  if(!m)return {actor:emptyActor(),act:unset(),object:unset(),polarity:{value:'UNKNOWN',status:'UNRESOLVED',span:null},tail:null,report:false};
  const [a,b]=m.indices[si],[v,w]=m.indices[vi],n=m.indices[ni],o=m.indices[oi];
  const isReport=new RegExp('^'+report+'$','u').test(m[vi]),tail=o&&o[1]>o[0]?literal(s,start+o[0],start+o[1],undefined,'LITERAL_COMPLEMENT_NOT_SEMANTIC_OBJECT'):null;
  const isCompound=tail&&/(?:[،؛]|\s+(?:لكن|بينما|رغم|إذا|لو|أو|و(?:توكل|تعزل|تبيع|يبيع|تطالب|يطالب|توقع|يوقع|تسدد|يسدد))(?=\s|$))/u.test(tail.value);
  return {actor:identify(s,start+a,start+b),act:literal(s,start+v,start+w),object:!isReport&&tail&&!isCompound?tail:unset(),polarity:n?literal(s,start+n[0],start+n[1],'NEGATIVE_CUE','EXPLICIT_CUE_ONLY'):{value:'UNMARKED',status:'NO_EXPLICIT_MAIN_NEGATION',span:null},tail,report:isReport};
 }
 for(const f of items){
  const s=srcs.get(f.source_id);need(s&&s.sha256===sha(s.text)&&f.span.quote===f.text&&s.text.slice(f.span.start,f.span.end)===f.text&&f.proof==='UNKNOWN'&&f.legal_approval===false,'SOURCE');
  need(!ids.has(f.fact_uid)&&/^fact-[a-f0-9]{64}$/.test(f.fact_uid),'ID');ids.add(f.fact_uid);
  const t=f.text,at=f.span.start,ln=s.text.lastIndexOf('\n',at-1)+1;
  const lineEnd=s.text.indexOf('\n',at),line=s.text.slice(ln,lineEnd<0?s.text.length:lineEnd);
  const structural=/^\s*#{1,6}\s/u.test(line)||/^\s*\d+\s*$/u.test(t);
  const roster=/^\s*\d+\.\s+[^()\n]+?\s+\([^()\n]+\)\s+[—–-]\s+/u.test(line);
  const rowKind=structural?'STRUCTURAL_CONTEXT':roster||new RegExp('^الطرف\\s+'+label+'$','u').test(t)?'PARTY_DESCRIPTION':f.kind==='question'?'QUESTION':'FACT_CANDIDATE';
  const prefix=new RegExp('^\\s*[-* ]*?(?:ع[0-9٠-٩۰-۹]+\\s+\\(('+datePattern+')\\)|('+datePattern+'))\\s*:\\**\\s*','du').exec(t);
  const date=prefix?(prefix.indices[1]||prefix.indices[2]):null;
  const dateMentions=[];
  const drx=new RegExp('(?<![0-9٠-٩۰-۹/-])'+datePattern+'(?![0-9٠-٩۰-۹/-])','gu');
  for(const m of t.matchAll(drx)){
   const dv=dateValue(m[0]),isPrefix=date&&m.index===date[0]&&m.index+m[0].length===date[1];
   dateMentions.push({span:makeSpan(s,at+m.index,at+m.index+m[0].length),value:dv?.value||null,precision:dv?.precision||null,role:isPrefix?'EXPLICIT_DATE_PREFIX':'DATE_MENTION_SCOPE_UNRESOLVED',status:dv?'LITERAL_DATE_CANDIDATE':'UNRESOLVED'});
  }
  const subjectStart=at+(prefix?.[0].length||0),parsed=rowKind==='FACT_CANDIDATE'?parse(s,subjectStart,f.span.end):parse(s,at,at);
  const act=parsed.act.value||'',isTestimony=/^(?:يشهد|تشهد|شهد|شهدت)$/u.test(act),isDenial=/^(?:أنكر|أنكرت|ينكر|تنكر|نفى|نفت)$/u.test(act),isRequest=/^(?:يطلب|تطلب|طلب|طلبت|يطالب|تطالب|طالب|طالبت)$/u.test(act);
  const reportKind=parsed.report?(parsed.polarity.value==='NEGATIVE_CUE'?'NEGATED_REPORTING_ACT':isTestimony?'REPORTED_TESTIMONY':isDenial?'REPORTED_DENIAL':isRequest?'REPORTED_REQUEST':'REPORTED_ASSERTION'):null;
  let attributed=null;
  if(parsed.report&&parsed.tail){
   const tail=parsed.tail.span,lead=/^(?:في الجلسة\s+)?(?:أن\s+)?/u.exec(tail.quote)[0],nested=parse(s,tail.start+lead.length,tail.end);
   // A quoted pronoun or implicit subject does not inherit the reporting party.
   attributed={text:parsed.tail,actor:nested.report?emptyActor():nested.actor,action:nested.report?unset():nested.act,object:nested.report?unset():nested.object,polarity:nested.report?{value:'UNKNOWN',status:'UNRESOLVED',span:null}:nested.polarity,state:parsed.polarity.value==='NEGATIVE_CUE'?'NEGATED_REPORT_NOT_ASSERTION':isDenial?'DENIED_PROPOSITION':isRequest?'REQUESTED_PROPOSITION':'ATTRIBUTED_PROPOSITION',proof:'UNKNOWN',legal_approval:false};
  }
  const first=dateMentions.find(x=>x.role==='EXPLICIT_DATE_PREFIX')||null;
  const parent=snapshot.records.find(x=>x.source_id===f.source_id&&x.source.start<=f.span.start&&x.source.end>=f.span.end),discourseCandidate=parent?.state||'UNKNOWN';
  const type=s.kind==='DOCUMENT_TEXT'?'DOCUMENT_TEXT_UNVERIFIED':s.kind==='EVIDENCE_MENTION'?'EVIDENCE_MENTION_NOT_DOCUMENT':isTestimony?'TESTIMONY_REPORTED_NOT_AUTHENTICATED':s.kind==='PARTY_ACCOUNT'||s.kind==='OPPONENT_ACCOUNT'||parsed.report||['ALLEGED','DENIED','DEFENSE','REQUESTED'].includes(discourseCandidate)?'ALLEGATION_OR_REPORTED_SPEECH':s.kind==='NARRATIVE'?'UNVERIFIED_NARRATIVE':'UNKNOWN';
  const q={fact_id:f.fact_uid,legacy_id:f.id,unit_id:f.central_id,source_id:s.id,source_sha256:s.sha256,source_kind:s.kind,source_type:type,span:makeSpan(s,at,f.span.end),row_kind:rowKind,discourse_candidate:discourseCandidate,legacy_state:f.central_state,legacy_guard_state:f.guard_state,reading_status:parsed.act.value?'LITERAL_GRAMMAR_CANDIDATE':'UNRESOLVED',actor:parsed.actor,action:parsed.act,object:parsed.object,polarity:parsed.polarity,date:first?{value:first.value,precision:first.precision,span:first.span,status:first.status,role:parsed.report?'REPORT_DATE_PREFIX':'DATE_PREFIX_NOT_VERIFIED_EVENT_DATE'}:{value:null,precision:null,span:null,status:'UNRESOLVED',role:null},date_mentions:dateMentions,reporting:parsed.report?{kind:reportKind,speaker:parsed.actor,action:parsed.act,polarity:parsed.polarity,attributed}:null,epistemic_state:rowKind!=='FACT_CANDIDATE'?'NON_FACT_CONTEXT':reportKind|| (parsed.act.value?'UNVERIFIED_STATEMENT':'UNRESOLVED'),proof:'UNKNOWN',legal_approval:false,downstream_basis_authorized:false};
  out.push(q);
 }
 const re=Identity.assign(snapshot,items);need(eq(re.map(x=>[x.id,x.central_id,x.fact_uid]),items.map(x=>[x.id,x.central_id,x.fact_uid])),'FACT_IDENTITY');
 return {schema:'misbar.fact-registry.v1',case_id:snapshot.case_id,snapshot_id:snapshot.snapshot_id,rows:out,legal_approval:false,proof:'UNKNOWN',limitations:['FINITE_EXPLICIT_GRAMMAR','NO_PRONOUN_COREFERENCE','LITERAL_COMPLEMENT_NOT_SEMANTIC_CERTIFICATION','NO_ROLE_AT_EVENT_CERTIFICATION','NO_PROOF_PROMOTION','NO_CHANGE_TO_LEGACY_DECISION_BASIS']};
}
function validate(r,s,items,p){need(eq(r,derive(s,items,p)),'DERIVATION_MISMATCH');return true}
module.exports={build:derive,validate};
})();
