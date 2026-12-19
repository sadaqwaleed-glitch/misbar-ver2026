'use strict';
const R=require('./fact-runtime-016.cjs'),T=require('./t01-structured-extension-022.cjs'),S=require('./issue-scope-retrieval-016b.cjs');
const states={REQUESTED:'طلب|طلبت|طالب|طالبت|يطالب|تطالب|يطلب|تطلب|التمس|تلتمس|يلتمس',DENIED:'أنكر|أنكرت|ينكر|تنكر|نفى|نفت|ينفي|تنفي|جحد|جحدت',ALLEGED:'قال|قالت|ذكر|ذكرت|ادعى|ادعت|يدعي|تدعي|أفاد|أفادت|زعم|زعمت',STATED_NEGATIVE:'لم\\s+(?:يقدم|تقدم|يسلم|تسلم|يدفع|تدفع|يستلم|تستلم|يرسل|ترسل)'};
const norm=s=>String(s).normalize('NFC').replace(/[\u064b-\u065f\u0670\u0640]/gu,'');
const esc=s=>s.replace(/[.*+?^\${}()|[\]\\]/g,'\\$&');
function analyze(input){
 const p=R.prepare(input),local={case_id:p.case_id,units:[]},model={scope:'UNKNOWN',units:[],review_pairs:[]};
 const names=[...p.mentions].sort((a,b)=>b.length-a.length);
 for(const u of p.units){
  const raw=u.span.quote,q=norm(raw),parent=p.snapshot.records.find(x=>x.id===u.parent);
  const state=u.baseline==='UNKNOWN'&&/^(?:بينما|لكن|غير أن|أما)\s+لم\s/u.test(q)?'STATED_NEGATIVE':u.baseline;
  local.units.push({...u,state,legal_approval:false});
  const z={id:u.id,state,speaker:0,actor:0,action:null,object:null,antecedent_unit:null,search_terms:[]};
  if(names.length&&states[state]){
   const rx=new RegExp('^(?:(?:بينما|لكن|في حين)\\s+)?[وف]?('+states[state]+')\\s+('+names.map(esc).join('|')+')\\s+(.+)$','u');
   const m=q.match(rx);
   if(m&&raw.includes(m[1])&&raw.includes(m[2])){
    const tail=m[3].replace(/^في الجلسة\s+/u,'');
    if(raw.includes(tail)){
     z.actor=p.mentions.indexOf(m[2])+1;z.action=m[1];z.object=tail;
     if(state!=='STATED_NEGATIVE'&&parent?.speaker?.quote===m[2]&&parent.speaker.start>=u.span.start&&parent.speaker.end<=u.span.end)z.speaker=z.actor;
    }
   }
  }
  model.units.push(z);
 }
 const index=T.structured(p,local,model);
 // Query branch only for literal-source readings accepted by the existing guard.
 const whole=p.snapshot.sources.map(s=>s.text).join('\n'),eligible=index.items.filter(x=>['REQUESTED','DENIED','ALLEGED','STATED_NEGATIVE'].includes(x.state));
 const issues=eligible.slice(0,16).map(x=>({id:'I'+x.id,unit_ids:[x.id],kind:x.state,query:x.text,scope:'UNKNOWN',retrieval:S.search({unit_ids:[x.id],query:x.text,scope:'UNKNOWN'},whole),legal_approval:false,proof:'UNKNOWN'}));
 return {mode:'LOCAL_EXPLICIT_SOURCE_REVIEW_NOT_LANGUAGE_MODEL',structured:index,issues,issue_count:eligible.length,issue_search_truncated:eligible.length>16,legal_approval:false,downstream_allowed:false};
}
module.exports={analyze,close:S.close};
