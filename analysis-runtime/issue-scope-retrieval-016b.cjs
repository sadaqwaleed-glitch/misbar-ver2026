'use strict';
const fs=require('fs'),crypto=require('crypto'),assert=require('assert/strict'),{DatabaseSync}=require('node:sqlite');
const A=require('./candidate-stage3/lib/article-index.js'),OX=require('./candidate-stage3/lib/misbar-retrieval.js'),F=require('./fact-runtime-016b.cjs');
const root=__dirname,sha=s=>crypto.createHash('sha256').update(s).digest('hex'),norm=A.norm;
const read=new DatabaseSync(root+'/retrieval-snapshot-current.db',{readOnly:true}),v4=new DatabaseSync(root+'/legal-segment-metadata-v4-colab-verified-001.db',{readOnly:true});
const raw=read.prepare('select a.*,bm25(arts_fts,1.0,2.5) as score from arts_fts join arts a on a.id=arts_fts.rowid where arts_fts match ? order by score,a.id limit 300');
const scopedRaw=read.prepare('select a.*,bm25(arts_fts,1.0,2.5) as score from arts_fts join arts a on a.id=arts_fts.rowid where arts_fts match ? and instr(a.law_title,?)>0 order by score,a.id limit 300');
const verify=v4.prepare('select source_sha256,state,metadata from articles where doc_id=? and article_no=?');
const DF=read.prepare('select doc from arts_vocab where term=?');
const special=[
 {id:'FINANCE_LEASE',title:/التاجير التمويلي/,cue:/تاجير تمويلي|تمويل ايجاري|ايجار تمويلي|التاجير التمويلي/},
 {id:'WAQF_PROPERTY',title:/العقارات الوقفيه|الاوقاف|عقار وقفي/,cue:/وقف|وقفي|اوقاف/},
 {id:'PUBLIC_HOUSING',title:/وحدات العقاريه التي تحصل عليها وزاره الاسكان|وحدات سكنيه حكوميه/,cue:/وزاره الاسكان|اسكان حكومي|وحده حكوميه/},
 {id:'FOREIGN_OWNERSHIP',title:/ايجار وبيع الاموال غير المنقوله من الاجانب/,cue:/اجنبي|اجانب|غير فلسطيني/}
];
function scopeGate(title,scope,facts){
 const t=norm(title),q=norm(facts);
 for(const r of special)if(r.title.test(t)){
  if(r.cue.test(q))return {status:'CANDIDATE',reason:'SPECIAL_REGIME_EXPLICIT_CUE',regime:r.id};
  return {status:'SCOPE_REVIEW',reason:'SPECIAL_REGIME_NOT_ESTABLISHED',regime:r.id};
 }
 return {status:'CANDIDATE',reason:'GENERAL_SOURCE_SCOPE_NOT_YET_CERTIFIED',regime:null};
}
function queryFor(issue,whole){
 const local=[...OX.detectConcepts(issue.query)],global=[...OX.detectConcepts(whole)];
 const expansion=OX.expandQueries(new Set(local),6,issue.query),context=global.filter(k=>['rent','rescission'].includes(k));
 // Generic concept expansions remain independent from the case text, and cannot add a fact.
 const common=OX.expandQueries(new Set(context),4,whole);
 return {local,global,query:issue.query+' '+[...new Set([...expansion,...common])].join(' '),expansion:[...new Set([...expansion,...common])]};
}
function search(issue,whole){
 const p=queryFor(issue,whole),terms=[...new Set(A.tokens(p.query))].filter(x=>DF.get(x)).sort((a,b)=>DF.get(a).doc-DF.get(b).doc||a.localeCompare(b)).slice(0,24);
 if(!terms.length)return {...p,raw:[],candidates:[],withheld:[]};
 const match=terms.map(t=>'"'+t.replace(/"/g,'')+'"').join(' OR '); const hits=issue.lawTitleContains?scopedRaw.all(match,issue.lawTitleContains):raw.all(match),candidate=[],withheld=[],perLaw=new Map(),original=[];
 for(const a of hits){
  const k=a.law+':'+a.no,meta=verify.get(a.law,a.no);assert(meta&&sha(a.text)===meta.source_sha256);
  const gate=scopeGate(a.law_title,issue.scope,whole),row={key:k,law:a.law_title,article:a.no,article_sha256:meta.source_sha256,force:JSON.parse(meta.metadata).force,scope_gate:gate,proof:'UNKNOWN',legal_approval:false};
  if(original.length<40)original.push(row);
  if(meta.state!=='done'||gate.status==='SCOPE_REVIEW'){if(withheld.length<40)withheld.push({...row,reason:meta.state!=='done'?'STRUCTURE_REVIEW':gate.reason});continue;}
  if(candidate.length>=12)continue;
  if((perLaw.get(a.law)||0)>=4)continue;
  perLaw.set(a.law,(perLaw.get(a.law)||0)+1);
  candidate.push({...row,quote:a.text,query_unit_ids:issue.unit_ids});
 }
 return {...p,raw:original,candidates:candidate,withheld};
}
function analyze(p,model){
 const x=F.apply(p,model),whole=p.snapshot.sources.map(s=>s.text).join('\n');
 return {...x,issues:x.issues.map(i=>({...i,retrieval:search(i,whole),result:{status:'REVIEW_REQUIRED',answer:'المسألة محل البحث: '+i.query,missing:['السند المنطبق والساري غير متحقق','عناصر الواقعة والإثبات غير محسومة'],legal_approval:false}}))};
}
module.exports={scopeGate,search,analyze,close:()=>{read.close();v4.close()}};
