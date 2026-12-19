/* ── شريط المؤشرات و«مركز العمل التالي» (2026-11-13) ──
   الهدف: يفتح المحامي القضية فيعرف خلال ثوانٍ ما حدث فيها، وما ينقصها، وما يفعله تالياً.
   - خمس خانات تحت رأس القضية: الجلسة القادمة، أقرب مهلة، قيمة الدعوى، المستندات الناقصة، آخر مسودة؛ كل خانة تفتح مكانها بنقرة.
   - بطاقة واحدة في «نظرة عامة» تجيب عن ثلاثة أسئلة بدل قائمة التنبيهات الطويلة؛ والتفاصيل تُفتح عند الطلب.
   كل شيء يُقرأ من بيانات القضية المحلية بقواعد ثابتة؛ لا يُرسل شيء. */
(function(){
'use strict';
const days=(a,b)=>Math.round((Date.parse(a)-Date.parse(b))/864e5);
const dm=d=>{const m=/^(\d{4})-(\d{2})-(\d{2})/.exec(String(d||''));return m?`${Number(m[3])}/${Number(m[2])}/${m[1]}`:String(d||'')};
const when=n=>n===0?'اليوم':n===1?'غداً':n>1?`بعد ${n} يوماً`:n===-1?'أمس':`منذ ${-n} يوماً`;
const of=(D,key,k)=>((D||{})[key]||[]).filter(x=>x.k===k.id);
const missDocs=k=>(((k.gather||{}).need)||[]).filter(n=>n.st==='client'||n.st==='agency');
function vitals(k,D,today){
 const h=of(D,'hearings',k).filter(x=>x.date&&x.date>=today).sort((a,b)=>String(a.date+(a.time||'')).localeCompare(String(b.date+(b.time||''))))[0];
 const d=of(D,'deadlines',k).filter(x=>x.due&&!x.done).sort((a,b)=>String(a.due).localeCompare(String(b.due)))[0];
 const need=((k.gather||{}).need)||[],miss=missDocs(k),docs=of(D,'docs',k);
 const dr=docs.filter(x=>/لائح|مذكر|طلب|نذار|مرافع|استئناف/.test(String(x.kind||'')+String(x.title||''))&&(x.text||x.tpl||/مسبار|مسود|نموذج/.test(String(x.src||'')))).sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')))[0];
 const hn=h?days(h.date,today):null,dn=d?days(d.due,today):null,val=Number(k.value)||0;
 return [
  {id:'hearing',label:'الجلسة القادمة',value:h?dm(h.date)+(h.time?' · '+h.time:''):'لم تُحدد',sub:h?when(hn):'',tone:h?(hn<=3?'warn':''):'na',act:'caseTab',v:'hearings'},
  {id:'deadline',label:'أقرب مهلة',value:d?dm(d.due):'لا مهل مسجلة',sub:d?(dn<0?'فاتت '+when(dn):when(dn))+' · '+String(d.title||'').slice(0,40):'',tone:d?(dn<=3?'warn':''):'na',act:'caseTab',v:'deadlines'},
  {id:'value',label:'قيمة الدعوى',value:val>0?val.toLocaleString('en-US')+' ₪':'غير محددة',sub:'',tone:val>0?'':'na',act:'csEditCase',v:k.id},
  {id:'missing',label:'مستندات ناقصة',value:miss.length?String(miss.length):need.length?'مكتملة':docs.length+' مستند',sub:miss.length?String(miss[0].t||'').slice(0,40):'',tone:miss.length?'warn':need.length?'ok':'',act:'caseTab',v:miss.length?'gather':'docs'},
  {id:'draft',label:'آخر مسودة',value:dr?String(dr.title||dr.kind||'').slice(0,34):'لا مسودات',sub:dr?dm(dr.date):'',tone:dr?'':'na',act:'caseTab',v:dr?'docs':'misbar'}]}
/* ماذا حدث أخيراً: آخر ثلاثة أحداث من الجلسات والمستندات وسجل القضية */
function recent(k,D,today){const ev=[];
 for(const h of of(D,'hearings',k))if(h.date&&h.date<=today)ev.push({at:h.date,kind:'جلسة',t:String(h.purpose||'جلسة')+(h.result?' — '+h.result:'')});
 for(const d of of(D,'docs',k))if(d.date)ev.push({at:d.date,kind:'مستند',t:String(d.title||d.kind||'مستند')});
 for(const n of (k.notes||[]))if(n.at&&n.text)ev.push({at:String(n.at).slice(0,10),kind:'سجل',t:String(n.text)});
 return ev.sort((a,b)=>String(b.at).localeCompare(String(a.at))).slice(0,3)}
/* ما الذي ينقص الآن: بقواعد ثابتة قابلة للتحقق، الأهم أولاً */
function missing(k,D,today){const out=[];
 if(!String(k.role||'').trim())out.push({t:'صفة الموكل غير محددة — تُبنى عليها كل الصيغ',act:'cbRole',v:k.id});
 for(const d of of(D,'deadlines',k).filter(x=>x.due&&!x.done&&x.due<today).sort((a,b)=>String(a.due).localeCompare(String(b.due))))out.push({t:'مهلة فاتت: '+String(d.title||'')+' ('+dm(d.due)+')',act:'caseTab',v:'deadlines'});
 for(const n of missDocs(k))out.push({t:'مستند ناقص: '+String(n.t||''),act:'caseTab',v:'gather'});
 if(!k.court)out.push({t:'المحكمة غير محددة',act:'csEditCase',v:k.id});
 if(!(k.opps||[]).length)out.push({t:'الخصم غير محدد',act:'csEditCase',v:k.id});
 if(!of(D,'docs',k).length)out.push({t:'لا مستندات في ملف القضية',act:'caseTab',v:'docs'});
 return out}
const api={vitals,recent,missing};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
if(typeof window==='undefined'||typeof A==='undefined'||typeof K==='undefined')return;
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>(typeof iso==='function'&&typeof TODAY!=='undefined')?iso(TODAY):new Date().toISOString().slice(0,10);
const D=()=>({hearings:typeof hearings!=='undefined'?hearings:[],deadlines:typeof deadlines!=='undefined'?deadlines:[],docs:typeof docs!=='undefined'?docs:[]});
const btn=(x,cls,inner)=>`<button type="button" class="${cls}" data-act="${e(x.act)}" data-v="${e(x.v)}">${inner}</button>`;
/* أيقونات خطية للمؤشرات الخمسة ولعناوين مركز العمل التالي (التصميم المعتمد 2026-11-13) */
const IC=["<svg class=\"cn-ic\" viewBox=\"0 0 24 24\" width=\"22\" height=\"22\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"5\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"M3 10h18M8 3v4M16 3v4\"/></svg>","<svg class=\"cn-ic\" viewBox=\"0 0 24 24\" width=\"22\" height=\"22\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7v5l3 2\"/></svg>","<svg class=\"cn-ic\" viewBox=\"0 0 24 24\" width=\"22\" height=\"22\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><ellipse cx=\"12\" cy=\"7\" rx=\"7\" ry=\"3\"/><path d=\"M5 7v5c0 1.7 3.1 3 7 3s7-1.3 7-3V7M5 12v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5\"/></svg>","<svg class=\"cn-ic\" viewBox=\"0 0 24 24\" width=\"22\" height=\"22\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7\"/></svg>","<svg class=\"cn-ic\" viewBox=\"0 0 24 24\" width=\"22\" height=\"22\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 20h4L19 9l-4-4L4 16zM13 7l4 4\"/></svg>"],HI={"clock":"<svg class=\"cn-ic\" viewBox=\"0 0 24 24\" width=\"22\" height=\"22\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7v5l3 2\"/></svg>","ask":"<svg class=\"cn-ic\" viewBox=\"0 0 24 24\" width=\"22\" height=\"22\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 1-1 1.7M12 17h.01\"/></svg>","bolt":"<svg class=\"cn-ic\" viewBox=\"0 0 24 24\" width=\"22\" height=\"22\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M13 2 5 14h6l-1 8 8-12h-6z\"/></svg>"};
function strip(k){return `<div class="cn-vitals">${vitals(k,D(),today()).map((v,i)=>btn(v,'cn-v'+(v.tone?' cn-'+v.tone:''),`${IC[i]||''}<span class="cn-vt"><small>${e(v.label)}</small><b>${e(v.value)}</b>${v.sub?`<i>${e(v.sub)}</i>`:''}</span>`)).join('')}</div>`}
function card(k){const t=today(),rc=recent(k,D(),t),ms=missing(k,D(),t),cur=window.MQ_steps&&MQ_steps.current?MQ_steps.current(k):null;
 const more=ms.length>1?`<details class="nz cn-more"><summary><span>عرض جميع النواقص</span><i>${ms.length}</i></summary><div class="nz-body"><ul>${ms.slice(1).map(x=>`<li>${btn(x,'link',e(x.t))}</li>`).join('')}</ul></div></details>`:'';
 return `<section class="cn-card" aria-label="مركز العمل التالي">
 <div class="cn-col"><h4>${HI.clock}ماذا حدث أخيراً؟</h4>${rc.length?`<ul>${rc.map(x=>`<li><bdi dir="ltr">${e(dm(x.at))}</bdi> · <span class="cn-k">${e(x.kind)}</span> ${e(String(x.t).slice(0,110))}</li>`).join('')}</ul>`:'<p class="cn-empty">لا أحداث مسجلة بعد.</p>'}</div>
 <div class="cn-col"><h4>${HI.ask}ما الذي ينقص الآن؟</h4>${ms.length?btn(ms[0],'cn-miss',e(ms[0].t))+more:'<p class="cn-ok">لا نواقص ظاهرة في بيانات الملف.</p>'}</div>
 <div class="cn-col cn-do"><h4>${HI.bolt}الإجراء التالي</h4>${cur&&!cur.done?`<button type="button" class="btn pri" data-act="csGo" data-v="${e(k.id)}|${e(cur.id)}">${e(cur.t)} ←</button><small>${e(cur.d||'')}</small>`:'<p class="cn-ok">اكتملت خطوات سير القضية.</p>'}<button type="button" class="btn sm" data-act="caseTab" data-v="misbar">افتح المسبار</button></div>
 </section>`}
/* يُستدعى من شريط القضية: المؤشرات في كل التبويبات، والمركز في «نظرة عامة» فقط */
window.MQ_caseNext=k=>{try{const hub=typeof S==='undefined'||!S.caseTab||S.caseTab==='hub';return strip(k)+(hub?card(k):'')}catch(x){return ''}};
const st=document.createElement('style');st.textContent=`
.cn-vitals{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;margin:0 0 12px}
.cn-v{display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:start;padding:8px 12px;border-radius:10px;border:1px solid var(--mq-gold-beige,#E6CEA9);background:var(--mq-card,#FFFFFF);color:var(--mq-ink,#253243);cursor:pointer;font:inherit;min-width:0}
.cn-v small{font-size:11.5px;color:var(--mq-slate,#6184A6)}.cn-v b{font-size:15px;font-weight:800;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cn-v i{font-style:normal;font-size:11.5px;color:var(--mq-slate,#6184A6);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cn-v:hover,.cn-v:focus-visible{border-color:var(--mq-gold,#B98937);outline:none}
.cn-v.cn-warn{background:var(--mq-warn-bg,#FCDCD5);border-color:var(--mq-warn,#E67548)}.cn-v.cn-warn i{color:var(--mq-ink,#253243)}
.cn-v.cn-ok{background:var(--mq-ok-bg,#D7EADA);border-color:var(--mq-ok,#1A8435)}.cn-v.cn-na b{font-weight:600;color:var(--mq-slate,#6184A6)}
.cn-card{display:grid;grid-template-columns:1.3fr 1.2fr 1fr;gap:0;margin:0 0 12px;border:1px solid var(--mq-gold-beige,#E6CEA9);border-radius:12px;background:var(--mq-card,#FFFFFF);color:var(--mq-ink,#253243)}
.cn-col{padding:12px 14px;min-width:0}.cn-col+.cn-col{border-inline-start:1px solid var(--mq-gold-beige,#E6CEA9)}
.cn-col h4{margin:0 0 8px;font-size:13px;color:var(--mq-gold-dark,#AE7D22)}
.cn-col ul{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:6px;font-size:13.5px;line-height:1.7}
.cn-k{font-size:11.5px;color:var(--mq-slate,#6184A6);background:var(--mq-info-bg,#E5EAEF);border-radius:999px;padding:0 7px}
.cn-miss{display:block;width:100%;text-align:start;padding:8px 10px;border-radius:8px;border:1px solid var(--mq-warn,#E67548);background:var(--mq-warn-bg,#FCDCD5);color:var(--mq-ink,#253243);font:inherit;font-weight:700;cursor:pointer;line-height:1.7}
.cn-more{margin-top:8px}.cn-ok{margin:0;color:var(--mq-ok,#1A8435);font-weight:700}.cn-empty{margin:0;color:var(--mq-slate,#6184A6)}
.cn-do{display:flex;flex-direction:column;align-items:flex-start;gap:8px;background:var(--mq-bg2,#F9F7F5);border-radius:0 0 0 12px}.cn-do small{color:var(--mq-slate,#6184A6);font-size:12px;line-height:1.6}
.cn-v{flex-direction:row;align-items:center;gap:10px;padding:10px 14px;border-radius:12px;box-shadow:0 2px 8px rgba(37,50,67,.05)}.cn-vt{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}
.cn-ic{flex:none;color:var(--mq-gold,#B98937)}.cn-v.cn-warn .cn-ic{color:var(--mq-warn,#E67548)}
.cn-card{gap:10px;border:0;background:none}.cn-col,.cn-col+.cn-col{border:1px solid var(--mq-gold-beige,#E6CEA9);border-radius:12px;background:var(--mq-card,#FFFFFF);box-shadow:0 2px 8px rgba(37,50,67,.05)}
.cn-col h4{display:flex;align-items:center;gap:8px;font-size:14.5px;color:var(--mq-ink,#253243)}.cn-col h4 .cn-ic{width:20px;height:20px}.cn-do{border-radius:12px}
@media (max-width:900px){.cn-vitals{grid-template-columns:repeat(2,minmax(0,1fr))}.cn-card{grid-template-columns:1fr}.cn-col+.cn-col{border-inline-start:0;border-top:1px solid var(--mq-gold-beige,#E6CEA9)}}`;
document.head.appendChild(st);
})();
