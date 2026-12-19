/* ── لوحة الأوامر (Ctrl+Shift+K) والخط الزمني الموحد للقضية (2026-11-13) ──
   Ctrl+K: يكتب المحامي «رفع» أو «صفة» أو اسم موكل فينفَّذ الأمر أو تُفتح القضية من أي شاشة، دون تنقل بين القوائم.
   الخط الزمني: الجلسات والمهل والمستندات وسجل القضية في قائمة واحدة مرتبة، بتصفية حسب النوع وطيّ حسب الشهر. */
(function(){
'use strict';
const norm=s=>String(s||'').toLowerCase().replace(/[ًٌٍَُِّْـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/\s+/g,' ').trim();
/* كل كلمات البحث يجب أن ترد في العنوان أو الكلمات المفتاحية؛ ما يبدأ به العنوان يتقدم */
function rank(items,q,max){const toks=norm(q).split(' ').filter(Boolean),out=[];
 (items||[]).forEach((it,i)=>{const lb=norm(it.label),all=lb+' '+norm(it.keys)+' '+norm(it.hint);if(!toks.every(t=>all.includes(t)))return;
  out.push({it,s:(toks.length&&lb.startsWith(toks[0])?0:toks.length&&lb.includes(toks[0])?1:2)*1000+i})});
 return out.sort((a,b)=>a.s-b.s).slice(0,max||12).map(x=>x.it)}
function timeline(k,D,today){const of=key=>((D||{})[key]||[]).filter(x=>x.k===k.id),ev=[];
 for(const h of of('hearings'))if(h.date)ev.push({at:h.date,kind:'جلسة',t:String(h.purpose||'جلسة')+(h.result?' — '+h.result:''),future:h.date>today});
 for(const d of of('deadlines'))if(d.due)ev.push({at:d.due,kind:'مهلة',t:String(d.title||'مهلة')+(d.done?' (أُنجزت)':''),future:d.due>=today&&!d.done,late:d.due<today&&!d.done});
 for(const d of of('docs'))if(d.date)ev.push({at:d.date,kind:'مستند',t:String(d.title||d.kind||'مستند')});
 for(const n of (k.notes||[]))if(n.at&&n.text)ev.push({at:String(n.at).slice(0,10),kind:'سجل',t:String(n.text)});
 for(const d of (k.decisions||[]))if(d&&d.date)ev.push({at:d.date,kind:'قرار',t:String(d.text||d.title||'قرار')});
 return ev.sort((a,b)=>String(b.at).localeCompare(String(a.at)))}
if(typeof module!=='undefined'&&module.exports)module.exports={rank,timeline,norm};
if(typeof window==='undefined'||typeof A==='undefined'||typeof K==='undefined')return;
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const canW=()=>!(window.MQ&&MQ.user&&(MQ.readOnly||!['admin','lawyer'].includes(MQ.user.role)));
const today=()=>(typeof iso==='function'&&typeof TODAY!=='undefined')?iso(TODAY):new Date().toISOString().slice(0,10);
const D=()=>({hearings:typeof hearings!=='undefined'?hearings:[],deadlines:typeof deadlines!=='undefined'?deadlines:[],docs:typeof docs!=='undefined'?docs:[]});
const dm=d=>{const m=/^(\d{4})-(\d{2})-(\d{2})/.exec(String(d||''));return m?`${Number(m[3])}/${Number(m[2])}/${m[1]}`:String(d||'')};
const curK=()=>typeof S!=='undefined'&&S.caseId&&document.querySelector('.cb-bar')?K(S.caseId):null;
const overlay=(id,label,inner,top)=>{const old=document.getElementById(id);if(old)old.remove();const ov=document.createElement('div');ov.id=id;ov.dir='rtl';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label',label);
 ov.style.cssText='position:fixed;inset:0;z-index:10070;background:rgba(29,42,60,.45);display:flex;justify-content:center;padding:16px;align-items:'+(top?'flex-start':'center');ov.innerHTML=inner;
 ov.addEventListener('mousedown',ev=>{if(ev.target===ov)ov.remove()});document.body.appendChild(ov);return ov};
/* ── الأوامر ── */
function commands(){const k=curK(),w=canW(),out=[],tab=(lb,v,keys)=>out.push({label:lb,hint:'تبويب في القضية',keys,run:()=>{S.caseTab=v;if(typeof render==='function')render()}});
 if(k){
  if(w){out.push({label:'رفع مستند إلى القضية',hint:'📎',keys:'رفع ملف مستند بينة upload',run:()=>{const i=document.createElement('input');i.type='file';i.multiple=true;i.accept='image/*,.pdf,.docx,.doc,.txt,.xlsx';i.onchange=()=>A.caseDocPick&&A.caseDocPick(k.id,i);i.click()}});
   out.push({label:'تعديل بيانات القضية',hint:'✎',keys:'رقم الدعوى المحكمة الخصم القيمة',run:()=>A.csEditCase&&A.csEditCase(k.id)});
   out.push({label:'تغيير صفة الموكل',hint:'مدعٍ / مدعى عليه',keys:'صفة مدعي مدعى عليه مستأنف',run:()=>A.cbRole&&A.cbRole(k.id)});
   if(k.client)out.push({label:'تعديل بيانات الموكل',hint:'👤',keys:'موكل هاتف هوية عنوان',run:()=>A.editClient&&A.editClient(k.client)})}
  out.push({label:'الخط الزمني للقضية',hint:'كل ما جرى',keys:'تاريخ سجل احداث timeline',run:()=>A.tlOpen(k.id)});
  tab('نظرة عامة','hub','ملخص');tab('الجلسات','hearings','جلسة موعد');tab('المهل','deadlines','مهلة ميعاد');tab('المستندات','docs','ملفات بينات')}
 for(const c of (typeof cases!=='undefined'?cases:[])){const cl=(typeof C==='function'&&C(c.client))||{};out.push({label:(cl.name||'موكل')+' — '+String(c.subject||'قضية'),hint:c.no&&c.no!=='قيد التسجيل'?c.no:'قيد التسجيل',keys:String(c.type||'')+' '+String(c.role||''),run:()=>A.openCase&&A.openCase(c.id)})}
 return out}
A.cmdOpen=()=>{const items=commands();let sel=0,shown=[];
 const ov=overlay('cmdK','بحث وتنقل سريع','<div class="ck-box"><input class="ck-in" type="text" placeholder="اكتب أمراً أو اسم موكل أو رقم دعوى…" aria-label="بحث الأوامر" autocomplete="off"><div class="ck-list" role="listbox"></div><div class="ck-foot"><span>↑ ↓ للتنقل</span><span>مفتاح الإدخال للتنفيذ</span><span>Esc للإغلاق</span></div></div>',true);
 const inp=ov.querySelector('.ck-in'),list=ov.querySelector('.ck-list');
 const draw=()=>{shown=rank(items,inp.value,12);if(sel>=shown.length)sel=Math.max(0,shown.length-1);list.innerHTML=shown.length?shown.map((x,i)=>`<button type="button" role="option" class="ck-it${i===sel?' on':''}" data-i="${i}" aria-selected="${i===sel}"><b>${e(x.label)}</b><small>${e(x.hint||'')}</small></button>`).join(''):'<p class="ck-none">لا نتائج.</p>'};
 const go=i=>{const x=shown[i];if(!x)return;ov.remove();try{x.run()}catch(err){if(typeof toast==='function')toast(err.message)}};
 inp.addEventListener('input',()=>{sel=0;draw()});
 ov.addEventListener('keydown',ev=>{if(ev.key==='Escape'){ev.preventDefault();ov.remove()}else if(ev.key==='ArrowDown'){ev.preventDefault();sel=Math.min(shown.length-1,sel+1);draw()}else if(ev.key==='ArrowUp'){ev.preventDefault();sel=Math.max(0,sel-1);draw()}else if(ev.key==='Enter'){ev.preventDefault();go(sel)}});
 list.addEventListener('click',ev=>{const b=ev.target.closest('.ck-it');if(b)go(Number(b.dataset.i))});draw();inp.focus()};
/* Ctrl+K وحده محجوز لخانة البحث العامة في الشريط العلوي، فهذه اللوحة على Ctrl+Shift+K. ev.code لا ev.key: لوحة المفاتيح العربية تعطي «ن» مكان K */
document.addEventListener('keydown',ev=>{if((ev.ctrlKey||ev.metaKey)&&ev.shiftKey&&!ev.altKey&&ev.code==='KeyK'){ev.preventDefault();A.cmdOpen()}});
/* ── الخط الزمني ── */
const KINDS=['الكل','جلسة','مهلة','مستند','سجل','قرار'];
A.tlOpen=id=>{const k=K(id||(typeof S!=='undefined'&&S.caseId));if(!k)return;const all=timeline(k,D(),today());let f='الكل';
 const body=()=>{const ev=all.filter(x=>f==='الكل'||x.kind===f),by=new Map();for(const x of ev){const m=String(x.at).slice(0,7);if(!by.has(m))by.set(m,[]);by.get(m).push(x)}
  return `<div class="tl-chips">${KINDS.filter(c=>c==='الكل'||all.some(x=>x.kind===c)).map(c=>`<button type="button" class="chip${c===f?' on':''}" data-tlf="${e(c)}">${e(c)}${c==='الكل'?'':' <i>'+all.filter(x=>x.kind===c).length+'</i>'}</button>`).join('')}</div>`
   +(ev.length?[...by.entries()].map(([m,xs],i)=>`<details class="nz"${i<2?' open':''}><summary><span><bdi dir="ltr">${e(m.slice(5)+'/'+m.slice(0,4))}</bdi></span><i>${xs.length}</i></summary><div class="nz-body"><ul class="tl-list">${xs.map(x=>`<li class="${x.future?'tl-fut':''}${x.late?' tl-late':''}"><bdi dir="ltr">${e(dm(x.at))}</bdi><span class="cn-k">${e(x.kind)}</span><span>${e(x.t)}${x.future?' <em>قادم</em>':''}${x.late?' <em>فاتت</em>':''}</span></li>`).join('')}</ul></div></details>`).join(''):'<p class="ck-none">لا أحداث.</p>')};
 const ov=overlay('tlBox','الخط الزمني للقضية',`<div class="tl-box"><header><div><h3>الخط الزمني</h3><small>${e(String(k.subject||''))} · ${all.length} حدثاً</small></div><button type="button" class="btn sm" data-tlx>إغلاق</button></header><div class="tl-body">${body()}</div></div>`);
 ov.addEventListener('click',ev=>{const c=ev.target.closest('[data-tlf]');if(c){f=c.dataset.tlf;ov.querySelector('.tl-body').innerHTML=body()}else if(ev.target.closest('[data-tlx]'))ov.remove()});
 ov.addEventListener('keydown',ev=>{if(ev.key==='Escape')ov.remove()});ov.tabIndex=-1;ov.focus()};
const st=document.createElement('style');st.textContent=`
.ck-box{margin-top:8vh;width:min(620px,100%);background:var(--mq-card,#FFFFFF);color:var(--mq-ink,#253243);border:1px solid var(--mq-gold-beige,#E6CEA9);border-radius:14px;box-shadow:0 24px 60px rgba(29,42,60,.3);overflow:hidden;align-self:flex-start}
.ck-in{width:100%;box-sizing:border-box;padding:14px 16px;border:0;border-bottom:1px solid var(--mq-gold-beige,#E6CEA9);font:inherit;font-size:16px;background:var(--mq-bg2,#F9F7F5);color:var(--mq-ink,#253243);outline:none}
.ck-list{max-height:52vh;overflow:auto;padding:6px}
.ck-it{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;text-align:start;padding:9px 12px;border:0;border-radius:8px;background:none;color:var(--mq-ink,#253243);font:inherit;cursor:pointer}
.ck-it b{font-weight:600;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ck-it small{color:var(--mq-slate,#6184A6);font-size:12px;white-space:nowrap}
.ck-it.on,.ck-it:hover{background:var(--mq-navy,#1D2A3C);color:#fff}.ck-it.on small,.ck-it:hover small{color:var(--mq-gold-soft,#EBD8AF)}
.ck-foot{display:flex;gap:16px;padding:8px 14px;border-top:1px solid var(--mq-gold-beige,#E6CEA9);font-size:11.5px;color:var(--mq-slate,#6184A6)}.ck-none{margin:14px;color:var(--mq-slate,#6184A6)}
.tl-box{width:min(760px,100%);max-height:88vh;display:flex;flex-direction:column;background:var(--mq-card,#FFFFFF);color:var(--mq-ink,#253243);border:1px solid var(--mq-gold-beige,#E6CEA9);border-radius:14px;box-shadow:0 24px 60px rgba(29,42,60,.3)}
.tl-box header{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 18px;border-bottom:1px solid var(--mq-gold-beige,#E6CEA9)}.tl-box h3{margin:0;font-size:18px}.tl-box header small{color:var(--mq-slate,#6184A6)}
.tl-body{padding:10px 18px 16px;overflow:auto}.tl-chips{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}.tl-chips .chip i{font-style:normal;opacity:.75}
.tl-list{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:7px}.tl-list li{display:grid;grid-template-columns:86px auto 1fr;gap:8px;align-items:baseline;font-size:13.5px;line-height:1.7}
.tl-list li bdi{color:var(--mq-slate,#6184A6);font-size:12.5px}.tl-list em{font-style:normal;font-size:11.5px;border-radius:999px;padding:0 7px;background:var(--mq-info-bg,#E5EAEF);color:var(--mq-ink,#253243)}
.tl-late em{background:var(--mq-warn-bg,#FCDCD5)}.cb-k kbd{font:inherit;font-size:11.5px;opacity:.8}`;
document.head.appendChild(st);
})();
