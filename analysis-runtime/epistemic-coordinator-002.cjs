'use strict';
// Local candidate. Lexical/syntactic approximation, not an Arabic morphological parser.
const crypto=require('crypto'),FI=require('./candidate-stage3/lib/fact-index'),FG=require('./candidate-stage3/lib/fact-graph'),FS=require('./candidate-stage3/lib/fact-slots'),SIG=require('./candidate-stage3/lib/fact-signals');
const F=c=>({'أ':'ا','إ':'ا','آ':'ا','ٱ':'ا','ى':'ي','ؤ':'و','ئ':'ي','ة':'ه'}[c]||c);
function mapped(s){let n='',m=[];for(let i=0;i<s.length;i++){if(/[\u064b-\u065f\u0670\u0640]/u.test(s[i]))continue;n+=F(s[i]);m.push(i)}return{n,m}}
const norm=s=>mapped(String(s||'')).n.replace(/[^\p{L}\p{N}]+/gu,' ').trim().replace(/\s+/g,' ');
function span(s,m,a,b){if(b<=a||a<0||b>m.length)return null;let start=m[a],end=m[b-1]+1;while(end<s.length&&/[\u064b-\u065f\u0670]/u.test(s[end]))end++;return {start,end,quote:s.slice(start,end)}}
function subSpan(s,offset,a,b){while(a<b&&/\s|[،,؛.!؟]/.test(s[a]))a++;while(b>a&&/\s|[،,؛.!؟]/.test(s[b-1]))b--;return b>a?{start:offset+a,end:offset+b,quote:s.slice(a,b)}:null}
const PARTY='(?:صاحب العمل|المدعي عليه|المدعي|المدعى عليه|المشتري|البايع|المستاجر|الموجر|العامل|العامله|الموظف|الموظفه|الموكل|الخصم|المدين|الدائن|المتهم|المشتكي|الشركه|المنشاه|المشغل|المصرف|البنك|المقاول|المهندس|المالك|المورد|المستفيد|الساحب|المؤمن|المومن|الورثه|الزوج|الزوجه|الاداره|النيابه|المحامي)';
const VERB_GROUPS=[
 ['REQUESTED','(?:يطالب|تطالب|طالب|طالبت|يطلب|تطلب|طلب|طلبت|يريد|تريد|يرغب|ترغب|يلتمس|تلتمس|يسال|تسال|يتساءل)'],
 ['DENIED','(?:ينكر|تنكر|انكر|انكرت|ينفي|تنفي|نفي|نفت|يجحد|تجحد|جحد|جحدت)'],
 ['DEFENSE','(?:يدفع|تدفع|دفع|دفعت)(?=\\s+(?:'+PARTY+'\\s+)?(?:بان|بعدم|ببطلان|بسقوط|بوجود|بانعدام|بشرط))|(?:يتمسك|تتمسك|تمسك|تمسكت|يحتج|تحتج|احتج|احتجت)'],
 ['ALLEGED','(?:يدعي|تدعي|ادعي|ادعت|زعم|يزعم|تزعم|زعمت|قال|قالت|يقول|تقول|افاد|افادت|يفيد|تفيد|ذكر|ذكرت|يذكر|تذكر|صرح|صرحت|يصرح|تصرح|اكد|اكدت|يؤكد|يوكد|توكد|تؤكد)']
];
const vAlt=VERB_GROUPS.map(x=>'('+x[1]+')').join('|');
const cueRx=new RegExp('(?:^|[\\s،,؛.])(?:[وف])?(?:('+PARTY+')\\s+)?(?:'+vAlt+')(?=\\s|$)','u');
const splitRx=new RegExp('[،,؛.\\n]\\s*(?=(?:بينما\\s+|في حين\\s+|لكن\\s+|ولكن\\s+|الا ان\\s+|غير ان\\s+)?(?:[وف])?(?:'+PARTY+'\\s+)?(?:'+VERB_GROUPS.map(x=>x[1]).join('|')+')(?:\\s|$))|\\s+(?=(?:بينما|في حين|لكن|ولكن|غير ان|الا ان)\\s+(?:[وف])?(?:'+PARTY+'\\s+)?(?:'+VERB_GROUPS.map(x=>x[1]).join('|')+')(?:\\s|$))','gu');
function units(text){const {n,m}=mapped(text),cuts=[0];for(const x of n.matchAll(splitRx))cuts.push(m[x.index+x[0].length]??text.length);for(const x of n.matchAll(/[.!؟؛\n]+(?=\s|$)|[،,]\s*(?=(?:[وف])?(?:لم|لن|لا|ليس|ليست|تختلف الروايات|تنازع|تتنازع|ينازع|ينازعان)(?:\s|$))|\s+(?=و(?:طلب|طالبت|طلبت|يطالب|تطالب|يدعي|تدعي|انكر|انكرت|ينكر|تنكر|قال|قالت|افاد|افادت)(?:\s|$))/gu))cuts.push(m[x.index+x[0].length]??text.length);cuts.push(text.length);const ordered=[...new Set(cuts)].sort((a,b)=>a-b),out=[];for(let i=0;i<ordered.length-1;i++){const a=subSpan(text,0,ordered[i],ordered[i+1]);if(a)out.push(a)}return out}
const GAP=/^(?:[وف]?)لم\s+(?:يذكر|تذكر|يحدد|تحدد|يتضح|تتضح|يبين|تبين)\s+|(?:غير مذكور|غير محدد|لم يتضح|لم يحدد|غير معلوم)(?:\s|$)/u;
const UNCERTAIN=/(?:^|\s)(?:ربما|يحتمل|قد يكون|يظن|يعتقد|على ما يبدو|لا اذكر|لست متاكدا|اذا|لو|بفرض)(?:\s|$)/u;
const NEG=/^(?:[وف]?)\s*(?:لم|لن|لا|ليس|ليست|ما|عدم|دون|بدون|بلا)\s+/u;
const CONTRAST=/^(?:بينما|في حين|لكن|ولكن|غير ان|الا ان)\s+/u;
function classify(text,u){
 const raw=u.quote,{n,m}=mapped(raw),at=(a,b)=>{const p=span(raw,m,a,b);return p?{start:p.start+u.start,end:p.end+u.start,quote:p.quote}:null};
 let state='STATED',speaker=null,topic=u,negation=null,reason='REPORTED_NARRATIVE',act=null,subject=null;
 if(GAP.test(n)){state='GAP';reason='EXPLICIT_MISSING_INFORMATION';const x=n.match(/^(?:[وف]?)لم\s+(?:يذكر|تذكر|يحدد|تحدد|يتضح|تتضح|يبين|تبين)\s+/u);const y=n.match(/\s+(?:غير مذكور|غير محدد|غير معلوم)\s*$/u);topic=x?at(x[0].length,n.length):y?at(0,y.index):u;}
 else if(/(?:تختلف الروايات|تنازع الطرفان|يتنازع الطرفان|ينازع في|تختلف الاقوال)/u.test(n)){state='DISPUTE_REPORTED';reason='DISPUTE_MENTION_WITHOUT_BOUND_OPPOSING_PROPOSITIONS';}
 else if(/(?:بحسب روايت|وفق روايت|حسب شكوا|بحسب شكوا|وفق شكوا|بحسب قوله|على حد قوله)/u.test(n)){state='ALLEGED';reason='ATTRIBUTED_ACCOUNT_WITH_UNRESOLVED_SPEAKER';}
 else if(UNCERTAIN.test(n)){state='UNCERTAIN';reason='UNCERTAINTY_OR_HYPOTHETICAL';const x=n.match(/^(?:يحتمل|يظن|يعتقد)\s+(?:ان\s+(?:يكون|تكون)\s+)?/u);if(x)topic=at(x[0].length,n.length);}
 else if(/^(?:بحوزه|لدي|لدينا|بحوزتنا|معنا|نملك)\s/u.test(n)){state='DOCUMENT_MENTIONED';reason='DOCUMENT_MENTION_NOT_VERIFIED';const p=n.match(new RegExp('^(?:بحوزه|لدي|لدينا|بحوزتنا|معنا|نملك)\\s+('+PARTY+')\\s+','u'));if(p){const j=p[0].indexOf(p[1]);speaker=at(j,j+p[1].length);topic=at(p[0].length,n.length)}}
 else if(NEG.test(n)){state='STATED_NEGATIVE';reason='NEGATED_NARRATIVE_NOT_DISPUTE';const p=n.match(NEG);topic=at(p[0].length,n.length);negation=topic;}
 else{
 const lead=n.match(CONTRAST),shift=lead?lead[0].length:0,part=n.slice(shift),c=part.match(cueRx);
 if(c){const ci=c.slice(2).findIndex(Boolean),group=VERB_GROUPS[ci];if(group){state=group[0];reason='EXPLICIT_DISCOURSE_CUE';const start=shift+c.index;act=at(start,start+c[0].length);let b=start+c[0].length;const first=c[1];if(first){const j=start+c[0].indexOf(first);speaker=at(j,j+first.length);}
 else {const tail=n.slice(b),p=tail.match(new RegExp('^\\s+('+PARTY+')(?=\\s|$)','u'));if(p){const j=b+p[0].indexOf(p[1]);speaker=at(j,j+p[1].length);b+=p[0].length;}}
 let tail=n.slice(b);const pre=tail.match(/^\s+(?:ب?ان(?:ه|ها|هم)?|انني|اني|بانه|بانها)\s+/u);const unresolvedPronoun=!!pre&&/ان(?:ه|ها|هم)\s/u.test(pre[0]);if(pre)b+=pre[0].length;
 else {const w=tail.match(/^\s+/u);if(w)b+=w[0].length;}
 if(state==='REQUESTED'&&/^ب(?:فسخ|تخليه|رد|الزام|الحكم|دفع|وقف|الغاء|استرداد|تنفيذ|تعويض|ابطال)(?=\s|$)/u.test(n.slice(b)))b++;
 topic=at(b,n.length)||u;
 if(state==='DENIED')negation=topic;
 // Explicit subject inside proposition; grammatical pronoun resolution is not established.
 const p=norm(topic.quote).match(new RegExp('^(?:[\\p{L}]+\\s+)?('+PARTY+')(?=\\s|$)','u'));
 if(p)subject=p[1];else if(unresolvedPronoun)subject=state==='ALLEGED'&&speaker?norm(speaker.quote):null;
 // First-person or same-subject pronoun remains an unverified candidate, not an established actor.
 return {state,speaker,topic,negation,act,subject_candidate:subject,subject_verified:false,unresolved_reference:unresolvedPronoun,reason};
 }}
 }
 return {state,speaker,topic,negation,act,subject_candidate:subject,subject_verified:false,unresolved_reference:false,reason};
}
function build(text){
 if(typeof text!=='string'||!text.trim()||text.length>16000)throw Error('INVALID_TEXT');
 const fi=FI.index(text),fg=FG.build(text),slots=FS.extract(text),signals=SIG.analyze(text);
 const claims=units(text).map((u,i)=>{const c=classify(text,u);return {id:'E'+(i+1),source:u,...c,proof:'UNKNOWN',legal_approval:false,legacy_fact_ids:fg.atomic_facts.filter(f=>f.span&&f.span.start<u.end&&f.span.end>u.start).map(f=>f.fact_id)}});
 const relations=[];
 for(const a of claims)for(const b of claims){
 if(!['ALLEGED','DEFENSE'].includes(a.state)||b.state!=='DENIED'||!a.speaker||!b.speaker||norm(a.speaker.quote)===norm(b.speaker.quote))continue;
 const same=norm(a.topic.quote)===norm(b.topic.quote);
 // Exact same proposition with separate speakers is a candidate dispute. Pronouns or distinct predicates/dates prevent promotion.
 const subjectSame=a.subject_candidate&&b.subject_candidate&&a.subject_candidate===b.subject_candidate&&!a.unresolved_reference&&!b.unresolved_reference;
 const state=same&&subjectSame?'DISPUTED':same?'POSSIBLE_DISPUTE_UNRESOLVED_SUBJECT':'NO_EXACT_TOPIC_MATCH';
 relations.push({assertion:a.id,denial:b.id,state,topic_identity:same?'TRUE':'UNKNOWN',subject_identity:subjectSame?'TRUE':'UNKNOWN',proof:'UNKNOWN'});
 }
 const coverage=claims.map(c=>({id:c.id,source:c.source,kind:c.state,unverified:true}));
 const missing=slots.missing.map(label=>({label,state:'UNKNOWN',source:null,reason:'EXISTING_SLOT_MISSING_CANDIDATE_NOT_LEGAL_ELEMENT'}));
 return {schema:'misbar.epistemic-understanding.v1',input_sha256:crypto.createHash('sha256').update(text).digest('hex'),legal_approval:false,retrieval_started:false,claims,relations,missing,coverage,legacy:{fi,fg,slots,signals},model_policy:'SHADOW_ONLY_NOT_DECISION_ELIGIBLE'};
}
module.exports={build,norm};
