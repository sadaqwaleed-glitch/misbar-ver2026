'use strict';
const crypto=require('node:crypto'),CF=require('../lib/central-facts-060.cjs'),FS=require('../lib/fact-slots.js');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex'),digest=o=>sha(JSON.stringify(o)),copy=o=>JSON.parse(JSON.stringify(o));
const need=(v,m)=>{if(!v)throw Error('TOOL_CONTRACT_061:'+m)};
const ids=Array.from({length:20},(_,i)=>'T'+String(i+1).padStart(2,'0'));
const freeze=o=>{if(o&&typeof o==='object'&&!Object.isFrozen(o)){Object.values(o).forEach(freeze);Object.freeze(o)}return o};
const key=(l,n)=>String(l??'').replace(/^M/,'')+':'+String(n??'');
const label={criminal:'الجزاء',labor:'العمل',civil:'المدني والتجاري',sale:'المدني والتجاري',cheque:'الأوراق التجارية',lease:'الإيجارات والملكية',land:'الملكية والعقار',personal:'الأحوال الشخصية والمواريث',admin:'الإداري'};
function normalizedMap(text){
 const chars=[],starts=[],ends=[];let ws=null;
 for(let i=0;i<text.length;i++){const ch=text[i];if(/\s/u.test(ch)){if(chars.length)ws=ws||{start:i,end:i+1};if(ws)ws.end=i+1;continue;}const n=FS.norm(ch);if(!n)continue;if(ws){chars.push(' ');starts.push(ws.start);ends.push(ws.end);ws=null;}for(let j=0;j<n.length;j++){chars.push(n[j]);starts.push(i);ends.push(i+1)}}
 const t=chars.join('');need(t===FS.norm(text),'NORMALIZATION_MAP');const skip=new Set([...t.matchAll(/(\d)[,،٬](?=\d{3}(?:\D|$))/g)].map(m=>m.index+1));
 const out={text:'',starts:[],ends:[]};for(let i=0;i<chars.length;i++)if(!skip.has(i)){out.text+=chars[i];out.starts.push(starts[i]);out.ends.push(ends[i]);}return out;
}
function build(record,branch){
 const src=record.snapshot.sources,by=new Map(src.map(x=>[x.id,x]));need(by.size===src.length,'DUPLICATE_SOURCE');
 for(const s of src)need(sha(s.text)===s.sha256,'SOURCE_HASH');
 for(const f of record.items){const s=by.get(f.source_id);need(s&&s.text.slice(f.span.start,f.span.end)===f.text&&s.sha256===f.source_sha256,'FACT_SPAN')}
 const narrative=by.get('narrative')?.text||'',document=by.get('document')?.text||'';
 // Opponent and evidence mentions stay in separate sources; they cannot become the client's paid amounts.
 const semantic=CF.create({facts:narrative,document:''},branch),rows=[],held_amounts=[];
 for(const s of src){const map=normalizedMap(s.text),amounts=s.id==='narrative'?semantic.slots.amounts:FS.amounts(s.text);for(const a of amounts){const at=a.normalized_offset,end=at+a.raw.length;need(map.text.slice(at,end)===a.raw,'AMOUNT_SPAN');const start=map.starts[at],stop=map.ends[end-1],span={start,end:stop,quote:s.text.slice(start,stop)};const matches=record.items.filter(f=>f.source_id===s.id&&f.span.start<=start&&f.span.end>=stop);const base={...a,span,source_id:s.id,source_sha256:s.sha256,source_role:s.kind,proof:'UNKNOWN',legal_approval:false};if(matches.length!==1){held_amounts.push({...base,reason:'AMOUNT_FACT_LINK_UNRESOLVED'});continue;}const f=matches[0];rows.push({...base,fact_uid:f.fact_uid,fact_id:f.id,guard_state:f.guard_state})}}
 const slots=copy(semantic.slots);slots.amounts=rows;slots.held_amounts=held_amounts;slots.amount=null;
 const claims=rows.filter(a=>a.source_id==='narrative'&&a.role==='claim'&&a.guard_state==='ACCEPTED_LITERAL');
 if(claims.length===1)slots.amount={value:claims[0].value,currency:claims[0].currency,raw:claims[0].raw,role:'claim',fact_uid:claims[0].fact_uid};
 // A whole-text role may be lost when splitting at a quote; never promote a partial amount.
 if(slots.amount&&!semantic.slots.amount)slots.amount=null;
 const data={schema:'misbar.central-tool-input.v1',case_id:record.case_id,snapshot_id:record.snapshot_id,branch:semantic.branch,branch_confirmed:semantic.branch_confirmed,branch_label:label[semantic.branch]||'',narrative_sha256:sha(narrative),slots,meaning:semantic.meaning,legal_approval:false};
 return freeze({...data,sha256:digest(data)})
}
function factsCheck(r,items){need(Array.isArray(items),'FACTS_NOT_STRUCTURED');const by=new Map(r.items.map(x=>[x.id,x]));return items.map(f=>{const x=by.get(f.id);need(x&&x.fact_uid===f.fact_uid&&x.text===f.text&&x.kind===f.kind&&x.guard_state===f.guard_state,'FACT_ID_OR_MEANING');return x.fact_uid})}
function refsCheck(r,list){const by=new Map(r.items.map(x=>[x.id,x]));return (list||[]).map(id=>{const x=by.get(String(id));need(x&&x.guard_state==='ACCEPTED_LITERAL'&&x.kind!=='question','UNKNOWN_OR_HELD_FACT');return x.fact_uid})}
function graphCheck(r,g){need(Array.isArray(g?.atomic_facts),'GRAPH_REQUIRED');const by=new Map(r.items.map(x=>[x.id,x]));return g.atomic_facts.map(a=>{const f=by.get(a.parent_id);need(f&&a.fact_uid===f.fact_uid&&a.text===f.text&&a.guard_state===f.guard_state&&a.proof==='UNKNOWN','GRAPH_IDENTITY');return f.fact_uid})}
function sourceCheck(lookup,l,n,text){const k=key(l,n),a=lookup(Number(String(l).replace(/^M/,'')),Number(n));need(a&&a.state==='done'&&sha(a.text)===a.source_sha256,'SOURCE_UNAVAILABLE:'+k);if(text!==undefined)need(text===a.text,'SOURCE_TEXT:'+k);return {key:k,source_sha256:a.source_sha256}}
function contract(ctx,id,fn,args,lookup){
 need(ids.includes(id),'TOOL_ID');const r=ctx.record,s=ctx.toolInput;need(s&&s.snapshot_id===r.snapshot_id,'RECORD');
 const f=[],sources=[],fields=[];let state='BOUND',why='';
 const hold=m=>{state='REVIEW_ONLY';why=m};
 const factRows=x=>{f.push(...factsCheck(r,x?.items));fields.push('central.items')};
 const frefs=x=>{f.push(...refsCheck(r,x));fields.push('accepted_fact_ids')};
 const literal=x=>{need(typeof x==='string'&&(x===ctx.text||x===r.items.map(a=>a.text).join('\n')||x===ctx.text.split(/(?<=[.!؛])\s+(?=\S)/).join('\n')),'LITERAL_SOURCE');fields.push('literal_text');};
 const src=(l,n,t)=>sources.push(sourceCheck(lookup,l,n,t));
 const cites=q=>{for(const a of q?.cites||[]){if(a.source_id&&a.article)src(a.source_id,a.article)}fields.push('citation_keys');};
 const questions=q=>{for(const x of q?.questions||[]){frefs(x.facts||[]);cites(x)}};
 switch(id){
 case 'T01': if(fn==='index.central'){need(args[0]===r,'INDEX_RECORD');f.push(...r.items.map(x=>x.fact_uid));fields.push('central.items')}else {hold('LEGACY_DIAGNOSTIC_INDEX');}break;
 case 'T02': if(fn==='build.central'){need(args[0]===r,'GRAPH_RECORD');f.push(...r.items.map(x=>x.fact_uid));fields.push('central.items','source_spans')}else hold('LEGACY_DIAGNOSTIC_GRAPH');break;
 case 'T03': if(fn==='extract.central'){need(args[0]===s.slots,'SLOTS_RECORD');f.push(...s.slots.amounts.map(a=>a.fact_uid));fields.push('central.slots','amount_roles')}else hold('LEGACY_TEXT_EXTRACTION');break;
 case 'T04': need(args[0]===ctx.text,'TRACK_TEXT');need(args[1]===s.branch,'TRACK_BRANCH');fields.push('confirmed_branch','literal_text');hold('TRACK_CANDIDATES_NOT_SEMANTICALLY_VERIFIED');break;
 case 'T05': factRows(args[1]);frefs(args[0]||[]);break;
 case 'T06': if(fn==='candidates'){for(const a of args[0]||[])src(a.source_id,a.article,a.text);fields.push('source_keys');}else {const a=args[0];src(a.source_id,a.article);for(const x of args[1]||[]){const hit=r.items.filter(y=>y.guard_state==='ACCEPTED_LITERAL'&&y.text.includes(x.quote));need(hit.length===1,'ELEMENT_QUOTE');f.push(hit[0].fact_uid)}fields.push('element_answers','source_keys');hold('ELEMENT_MATCH_NOT_PROOF')}break;
 case 'T07': f.push(...graphCheck(r,args[1]));fields.push('rule_tree','central_graph');hold('RULE_REQUIRES_LEGAL_APPROVAL');break;
 case 'T08': need(args[0]===ctx.normalized,'EVIDENCE_RECORD');for(const e of args[0].evidence_register||[])if(e&&typeof e==='object'){need(e.authenticity!=='verified'&&e.probative==='unknown','EVIDENCE_PROMOTION');frefs(e.proves||[])}fields.push('evidence_register');break;
 case 'T09': if(fn==='link.central'){need(args[0]===ctx.proofInputs,'PROOF_RECORD');fields.push('proof_inputs')}else{factRows(args[1]?.facts);frefs(args[0]?.facts||[]);cites(args[0])}break;
 case 'T10': if(fn==='link.central'){need(args[0]===ctx.proofInputs,'LEDGER_RECORD');fields.push('proof_inputs')}else{literal(args[0]?.text);questions(args[0]?.decision);fields.push('decision')}break;
 case 'T11': factRows(args[1]?.facts);frefs(args[0]?.facts||[]);cites(args[0]);hold('LEXICAL_SEMANTICS_NOT_LEGAL_ENTAILMENT');break;
 case 'T12': factRows(args[1]?.facts);questions(args[0]);break;
 case 'T13': factRows(args[1]?.facts);frefs(args[0]?.facts||[]);cites(args[0]);hold('REASONING_REQUIRES_INDEPENDENT_LEGAL_REVIEW');break;
 case 'T14': if(fn==='annotate'){questions(args[1]);fields.push('decision')}else{for(const p of [...(args[0]?.opinion?.framework||[]),...(args[0]?.opinion?.analysis||[]),args[0]?.opinion?.conclusion,args[0]?.opinion?.recommendation].filter(Boolean))for(const a of p.articles||[])src(a.source_id,a.no);fields.push('opinion_sources');hold('RAW_OPINION_IS_PROPOSAL')}break;
 case 'T15': for(const a of args[0]||[]){const m=String(a.excerpt||'').match(/^المادة (\d+)\n([\s\S]+)$/);need(m,'VERIFIER_EXCERPT');src(a.id,m[1],m[2])}fields.push('full_source_text');break;
 case 'T16': src(args[0],args[1]);fields.push('source_key');hold('LOCAL_SYNC_NOT_CURRENT_FORCE');break;
 case 'T17': frefs(args[0]?.facts||[]);cites(args[0]);fields.push('prior_gate_decisions');hold('JUDICIAL_REVIEW_NOT_LEGAL_APPROVAL');break;
 case 'T18': need(args[0]?.slots===s.slots,'JURISDICTION_SLOTS');need(args[0]?.branch===s.branch,'JURISDICTION_BRANCH');fields.push('central.slots','confirmed_branch');hold('JURISDICTION_REQUIRES_LEGAL_REVIEW');break;
 case 'T19': {const text=args[0]?.facts;if(text===ctx.text||text===r.items.map(a=>a.text).join('\n'))literal(text);else{const hits=r.items.filter(a=>typeof text==='string'&&text.length>0&&a.text.includes(text));need(hits.length===1,'IRAC_LITERAL_ANCHOR');f.push(hits[0].fact_uid);fields.push('literal_fact_uid');}}need((args[0]?._local?.branch||'')===s.branch_label,'IRAC_BRANCH');for(const a of args[0]?.refs||[])src(a.id,a.articles?.[0],a.article_text);fields.push('literal_text','confirmed_branch','source_keys');hold('TEMPLATE_NOT_STRUCTURED_LEGAL_INFERENCE');break;
 case 'T20': for(const a of args[0]||[])src(a.source_id,a.no,a.text);fields.push('source_keys');hold('ELEMENT_DEFINITION_NOT_FACT_APPLICATION');break;
 }
 return {schema:'misbar.tool-input-receipt.v1',tool:id,fn,snapshot_id:r.snapshot_id,central_sha256:s.sha256,state,reason:why,fields:[...new Set(fields)],fact_uids:[...new Set(f)],sources:[...new Map(sources.map(x=>[x.key,x])).values()],legal_approval:false};
}
function tracks(native,s){const tracks=native.tracks.map(x=>({...x,primary:false,scope_status:'CANDIDATE_ONLY'}));const primary=tracks.find(x=>x.branch===s.branch||(s.branch==='sale'&&x.id==='contract')||(s.branch==='lease'&&x.id==='lease'));if(primary)primary.primary=true;else if(s.branch_confirmed)tracks.unshift({id:'confirmed-'+s.branch,branch:s.branch,label:s.branch_label,primary:true,why:[],checks:[],scope_status:'LAWYER_CONFIRMED_NOT_LEGAL_PROOF'});return {...native,tracks,confirmed_branch:s.branch,scope_certified:false}}
function coverage(trace){return ids.map(id=>{const rows=trace.filter(t=>t.id===id),checked=rows.filter(t=>t.input_contract),bound=checked.filter(t=>t.input_contract.state==='BOUND');return {id,calls:rows.length,checked_calls:checked.length,bound_calls:bound.length,status:!rows.length?'NOT_INVOKED':checked.length!==rows.length?'MISSING_CONTRACT':bound.length?'BOUND_INPUT_REVIEW_REQUIRED':'REVIEW_ONLY',legal_approval:false}})}
module.exports={build,contract,tracks,coverage,factsCheck,refsCheck,graphCheck,sourceCheck,digest,ids};
