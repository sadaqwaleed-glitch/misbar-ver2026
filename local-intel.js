/* مِسْبار | الأدوات المحلية في ملف القضية: «تنبيه تحقق» محايد من كاشف التناقض المحلي (بلا نموذج).
   لا يعرض حكمًا ولا يوحي بالسلامة: يذكر الاقتباسين ومصدريهما وعدد المستندات المفحوصة. */
(function(root){
'use strict';
if(!root||!root.document)return;
const e=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const CACHE=new Map(),PENDING=new Set(),TTL=60000;
const sigOf=a=>[a.type,a.topic,a.a.display,a.b.display].join('|');
const dismissed=()=>{try{return new Set(JSON.parse(sessionStorage.getItem('li_dismissed')||'[]'))}catch{return new Set()}};
const dismiss=sig=>{try{const d=[...dismissed(),sig];sessionStorage.setItem('li_dismissed',JSON.stringify(d.slice(-200)))}catch{}};

const gapBar=r=>{const g=(r.gaps||[]);return g.length?`<section class="li-gaps"><b>ما ينقص هذا الملف (${g.length})</b><ul>${g.map(x=>`<li class="li-${e(x.level)}">${e(x.text)}</li>`).join('')}</ul></section>`:''};
function simBlock(r){
 const m=r.similar;if(!m)return '';
 if(m.building)return '<div class="li-line">أحكام قريبة موضوعيًا: جارٍ تجهيز الفهرس المحلي (مرة واحدة بعد تشغيل الخادم)…</div>';
 if(!m.ready||!(m.items||[]).length)return '';
 return '<details class="li-box li-sim li-fold" data-lf="sim"'+lfo('sim')+'><summary><b>أحكام قريبة موضوعيًا (محلياً)</b><span class="m">تقريب آلي على جهازك دون نموذج</span></summary><ul class="li-dl">'+m.items.map(x=>'<li><div class="li-n">'+e(x.title||('حكم '+x.case_no))+'</div><div class="li-sm">'+e([x.court,x.case_no&&('رقم '+x.case_no),x.date].filter(Boolean).join(' · '))+'</div><div class="li-sm">'+e(x.subject||'')+'</div></li>').join('')+'</ul><div class="li-foot">قريبة في الموضوع لا في الوقائع بالضرورة (دقة التقريب نحو 84% على الموضوع العام ونحو 50% على الفرعي في قياسنا). راجعها قبل الاعتماد عليها.</div></details>';
}
function dispBox(r){const ds=r.disputes||[],tm=r.timings||[];if(!ds.length&&!tm.length)return '';let o='<details class="li-box li-fold" data-lf="disp"'+lfo('disp')+'><summary><b>نقاط نزاع ومهل مرصودة محلياً</b><span class="m">فحص آلي دون نموذج — راجعه من النص</span></summary>';if(ds.length)o+='<ul>'+ds.map(a=>'<li><div class="li-n">'+e(a.note)+'</div><div class="li-q"><q>'+e(a.a&&a.a.quote)+'</q></div><div class="li-q"><q>'+e(a.b&&a.b.quote)+'</q></div></li>').join('')+'</ul>';if(tm.length)o+='<ul class="li-dl">'+tm.map(x=>'<li><div class="li-n">'+e(x.text)+'</div><div class="li-sm">«'+e(x.clause)+'»</div></li>').join('')+'</ul><div class="li-foot">'+e(tm[0].note)+'</div>';return o+'</details>'}
/* صناديق الفحص المحلي تُطوى وتُفتح بنقرة على عنوانها، مطوية ابتداءً، وتُحفظ حالتها */
function lfo(k){try{return localStorage.getItem('liFold:'+k)==='1'?' open':''}catch(x){return ''}}
function box(k,r){return gapBar(r)+contra(k,r)+dispBox(r)+simBlock(r)}
function contra(k,r){
 const dis=dismissed(),list=(r.alerts||[]).filter(a=>!dis.has(sigOf(a)));
 const nd=n=>n===1?'مستند واحد':n===2?'مستندين':n>=3&&n<=10?n+' مستندات':n+' مستندًا';
 const scope=r.total?`فُحص ${nd(r.scanned)} من أصل ${r.total} مع بيانات الملف${r.unread&&r.unread.length?' (المستندات غير المقروءة لم تُفحص)':''}`:'فُحصت بيانات الملف';
 if(!list.length)return `<div class="li-line">الفحص المحلي: لم يُرصد تعارض صريح في المبالغ أو التواريخ المرتبطة بموضوع واحد. ${e(scope)}. هذا لا يعني خلو الملف من التناقض.</div>`;
 const side=(x)=>`<q>${e(x.quote)}</q>${x.src?` <small>— ${e(x.src)}</small>`:''}`;
 return `<details class="li-box li-fold" data-lf="contra"${lfo('contra')}><summary><b>تنبيه تحقق (${list.length})</b><span class="m">فحص محلي دون نموذج — قد يكون الرقمان لواقعتين مختلفتين</span></summary><ul>${
  list.map(a=>{const amt=/مبلغ/.test(String(a.note||""));return `<li class="li-card${amt?" li-amt":""}"><div class="li-n"><b class="li-t">${amt?"تعارض محتمل":"تنبيه تحقق"}</b>${e(a.note)}</div><div class="li-pair"><div class="li-q">${side(a.a)}</div><div class="li-q">${side(a.b)}</div></div><div class="li-acts"><button type="button" class="btn sm li-more" aria-expanded="false">تفاصيل</button><button type="button" class="btn sm" data-act="liDismiss" data-v="${e(sigOf(a))}">تجاهل</button></div></li>`}).join('')
 }</ul><div class="li-foot">${e(scope)}</div></details>`;
}

function ensureSlot(){
 if(typeof S==='undefined')return;
 /* case-layout.js يعرض القضية داخل حقيبة الموكل: S.view='client' و S.bagTab='case' و S.lastCase */
 const inCase=S.view==='case'||(S.view==='client'&&S.bagTab==='case');
 const kid=S.view==='client'?(S.lastCase||S.caseId):S.caseId;
 if(!inCase||!kid||(S.caseTab||'hub')!=='hub')return;
 const pg=document.getElementById('page');if(!pg||pg.querySelector('.li-slot'))return;
 const tabs=pg.querySelector('.tabs');if(!tabs)return;
 tabs.insertAdjacentHTML('afterend','<div class="li-slot" data-k="'+e(kid)+'"></div>');
}
/* يرسم فقط إن تغيّرت الحالة (يمنع حلقة الرصد) */
function paint(slot,html,state){if(slot.dataset.st===state)return;slot.dataset.st=state;slot.innerHTML=html}
const errLine=m=>'<div class="li-line">الفحص المحلي: تعذّر إتمام الفحص ('+e(m)+'). لا يعني هذا خلو الملف من التناقض.</div>';
function fill(){
 ensureSlot();
 const slot=document.querySelector('.li-slot');if(!slot)return;
 const k=slot.getAttribute('data-k'),c=CACHE.get(k);
 /* الخطأ لا يُحفظ كالنتيجة: يُعاد الفحص بعد 15 ثانية (كان HTTP 401 العابر بعد إعادة تشغيل الخادم يبقى ظاهراً طوال مدة الحفظ) */
 if(c&&Date.now()-c.at<(c.err?15000:TTL)){paint(slot,c.err?errLine(c.err):box(k,c.r),'ok'+c.at);return}
 paint(slot,'<div class="li-line">الفحص المحلي: جارٍ…</div>','load');
 if(PENDING.has(k))return;PENDING.add(k);
 fetch('/api/admin/misbar/case/local?k='+encodeURIComponent(k),{credentials:'same-origin'}).then(r=>{if(r.status===401)throw new Error('الجلسة غير جاهزة بعد؛ تُعاد المحاولة تلقائياً');if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}).then(r=>{
  PENDING.delete(k);const at=Date.now();CACHE.set(k,{at,r});if(r.similar&&r.similar.building)setTimeout(()=>{CACHE.delete(k);const sl=document.querySelector('.li-slot');if(sl){sl.dataset.st='';try{fill()}catch(x){}}},8000);
  const s2=document.querySelector('.li-slot[data-k="'+k+'"]');if(s2)paint(s2,box(k,r),'ok'+at);
 }).catch(x=>{PENDING.delete(k);const at=Date.now();CACHE.set(k,{at,err:String(x&&x.message||x)});console.warn('[local-intel]',x);
  const s2=document.querySelector('.li-slot[data-k="'+k+'"]');if(s2)paint(s2,errLine(String(x&&x.message||x)),'ok'+at);setTimeout(()=>{const sl=document.querySelector('.li-slot[data-k="'+k+'"]');if(sl){sl.dataset.st='';try{fill()}catch(y){}}},16000)});
}
let raf=0;
const obs=new MutationObserver(()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;try{fill();ensureCalcBtn();ensureBrain()}catch(x){console.warn('[local-intel]',x)}})});
obs.observe(document.documentElement,{childList:true,subtree:true});
try{console.info('[local-intel] loaded');root.MQ_LI={loaded:true}}catch{}
setTimeout(()=>{try{fill()}catch{}},0);
if(typeof document!=='undefined')document.addEventListener('click',ev=>{const b=ev.target&&ev.target.closest&&ev.target.closest('.li-more');if(!b)return;const li=b.closest('li');if(!li)return;const on=li.classList.toggle('open');b.textContent=on?'إخفاء':'تفاصيل';b.setAttribute('aria-expanded',on?'true':'false')});
if(typeof document!=='undefined')document.addEventListener('toggle',ev=>{const d=ev.target;if(d&&d.classList&&d.classList.contains('li-fold'))try{localStorage.setItem('liFold:'+d.getAttribute('data-lf'),d.open?'1':'0')}catch(x){}},true);
if(typeof A!=='undefined')A.liDismiss=v=>{dismiss(v);const slot=document.querySelector('.li-slot');if(slot){const k=slot.getAttribute('data-k'),c=CACHE.get(k);if(c&&c.r){slot.dataset.st='';paint(slot,box(k,c.r),'ok'+c.at+'d')}}};

/* ===== مركز الصياغة: فحص المسودة بعد حفظها (تنبيه تحقق فقط، لا يمنع الحفظ) ===== */
function draftAlert(d,alerts){
 const m=document.getElementById('modal');if(!m||!alerts.length)return;
 const q=x=>'<q>'+e(x.quote)+'</q>';
 m.innerHTML='<div class="modal-bg" data-act="close"><div class="modal" role="dialog" aria-label="تنبيه تحقق" style="max-width:680px"><div class="head"><h1 style="font-size:20px">تنبيه تحقق في المسودة المحفوظة</h1><button class="btn sm" data-act="close">إغلاق</button></div><p class="note">«'+e(d.title||'مسودة')+'» حُفظت، وقد يكون في نصها رقمان أو تاريخان مختلفان بشأن الموضوع نفسه. فحص محلي دون نموذج؛ قد يكونان لواقعتين مختلفتين.</p><ul class="li-dl">'+alerts.map(a=>'<li><div class="li-n">'+e(a.note)+'</div><div class="li-q">'+q(a.a)+'</div><div class="li-q">'+q(a.b)+'</div></li>').join('')+'</ul></div></div>';
}
async function checkDraft(d){
 if(!d||typeof d.text!=='string'||d.text.length<40)return;
 try{const r=await fetch('/api/admin/misbar/local/check',{method:'POST',headers:{'content-type':'application/json'},credentials:'same-origin',body:JSON.stringify({text:d.text})});
  if(!r.ok)return;const j=await r.json();if(j&&j.alerts&&j.alerts.length)draftAlert(d,j.alerts)}catch(x){console.warn('[local-intel]',x)}
}
function wrapSave(name){
 if(typeof A==='undefined'||typeof A[name]!=='function'||A[name].__li)return;
 const o=A[name];
 const w=function(...a){const n0=(typeof docs!=='undefined'&&docs.length)||0;const r=o.apply(this,a);
  try{if(typeof docs!=='undefined'&&docs.length>n0)setTimeout(()=>checkDraft(docs[docs.length-1]),150)}catch(x){console.warn('[local-intel]',x)}return r};
 w.__li=1;A[name]=w;
}

/* نقطة مركزية: أي شاشة تحفظ مستندًا في قضية عبر save_document_to_case تُفحص بعد الحفظ (مكنز، الاستشارة، البحث، الدفاع…) */
(function(){
 if(typeof window==='undefined'||!window.fetch||window.fetch.__li)return;
 const of=window.fetch.bind(window);let last='',lastAt=0;
 const nf=function(input,init){
  const p=of(input,init);
  try{
   const url=typeof input==='string'?input:(input&&input.url)||'';
   if(/\/api\/admin\/save_document_to_case(\?|$)/.test(url)&&init&&typeof init.body==='string'){
    let b=null;try{b=JSON.parse(init.body)}catch(x){}
    if(b&&typeof b.content==='string'&&b.content.length>=40){
     p.then(r=>{if(!r.ok)return;return r.clone().json().then(j=>{
       if(j&&(j.duplicate||j.error))return;
       const now=Date.now();if(b.content===last&&now-lastAt<5000)return;last=b.content;lastAt=now;
       setTimeout(()=>checkDraft({title:b.title||'مسودة',text:b.content}),200)}).catch(()=>{})}).catch(()=>{});
    }
   }
  }catch(x){console.warn('[local-intel]',x)}
  return p;
 };
 nf.__li=1;window.fetch=nf;
})();
window.addEventListener('load',()=>['drSave','drAiSave','aiSave','asSave'].forEach(wrapSave));

const css=document.createElement('style');css.textContent=`
.li-box{border:1px solid #94A3B8;background:color-mix(in srgb,#64748B 7%,transparent);border-radius:12px;padding:10px 14px;margin-bottom:12px}
.li-fold>summary{display:flex;gap:10px;align-items:baseline;flex-wrap:wrap;cursor:pointer;list-style:none;user-select:none}.li-fold>summary::-webkit-details-marker{display:none}.li-fold>summary::before{content:'+';font-weight:700;width:14px;text-align:center}.li-fold[open]>summary::before{content:'×'}.li-fold[open]>summary{margin-bottom:8px}.li-fold>summary:focus-visible{outline:2px solid #B98937;outline-offset:3px;border-radius:6px}
/* كل تعارض بطاقة: حد جانبي ملوّن، والقيمتان متقابلتان، و«تفاصيل» تُظهر الاقتباس كاملاً */
.li-box li.li-card{border:1px solid #E6CEA9;border-inline-start:4px solid #E67548;background:#fff;border-radius:10px;padding:10px 12px;gap:8px}.li-box li.li-card.li-amt{border-inline-start-color:#6184A6}
.li-t{display:inline-block;margin-inline-end:8px;font-size:12px;border-radius:999px;padding:1px 10px;background:#FCDCD5;color:#253243}.li-amt .li-t{background:#E5EAEF}
.li-pair{display:grid;grid-template-columns:1fr 1fr;gap:8px}.li-pair .li-q{min-width:0;background:#F9F7F5;border:1px solid #EFE9E0;border-radius:8px;padding:6px 10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.li-card.open .li-pair{grid-template-columns:1fr}.li-card.open .li-pair .li-q{white-space:normal}.li-acts{display:flex;gap:6px;flex-wrap:wrap}
@media(max-width:720px){.li-pair{grid-template-columns:1fr}}
.li-box header{display:flex;gap:10px;align-items:baseline;flex-wrap:wrap;margin-bottom:6px}.li-box .m{color:var(--muted);font-size:12.5px}
.li-box ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px}
.li-box li{border-top:1px solid var(--line);padding-top:8px;display:flex;flex-direction:column;gap:4px}
.li-n{font-weight:600}.li-q q{color:var(--ink);quotes:"«" "»"}.li-q small{color:var(--muted)}
.li-box .btn{align-self:flex-start}.li-gaps{border:1px solid #CBD5E1;border-radius:12px;padding:8px 14px;margin-bottom:10px;background:color-mix(in srgb,#94A3B8 6%,transparent)}.li-gaps ul{list-style:none;margin:6px 0 0;padding:0;display:flex;flex-direction:column;gap:4px}.li-gaps .li-warn::before{content:'● ';color:#F59E0B}.li-gaps .li-info::before{content:'● ';color:#94A3B8}
.li-dl{list-style:none;margin:8px 0 0;padding:0;display:flex;flex-direction:column;gap:10px}.li-dl li{border-top:1px solid var(--line);padding-top:8px;display:flex;flex-direction:column;gap:4px}
.li-foot,.li-line{color:var(--muted);font-size:12.5px;margin-top:6px}.li-line{margin:0 0 10px}
.li-calc{display:flex;flex-direction:column;gap:12px;margin-top:10px}.li-calc label{display:flex;flex-direction:column;gap:4px;font-size:13px}
.li-calc select,.li-calc input{padding:8px;border:1px solid var(--line);border-radius:8px;font:inherit;background:transparent;color:inherit}
.li-res{border-top:1px solid var(--line);padding-top:10px;display:flex;flex-direction:column;gap:6px}.li-res:empty{display:none}
.li-last{font-size:18px}.li-sm{font-size:12px;opacity:.8}.li-warn2{font-size:13px;color:#B45309}.li-err{color:#B91C1C}

.li-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}.li-tile{border:1px solid var(--line);border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:2px}
.li-tile b{font-size:26px}.li-tile span{font-size:13px}.li-tile small{font-size:11.5px;opacity:.7}
.li-tl{list-style:none;margin:12px 0 0;padding:0;display:flex;flex-direction:column;gap:6px;font-size:13px}.li-st{display:inline-block;min-width:68px;text-align:center;border-radius:999px;padding:1px 8px;font-size:11.5px;border:1px solid var(--line)}.li-st.ok{color:#15803D}.li-st.no{opacity:.65}
`;
document.head.appendChild(css);
/* ===== حاسبة الميعاد في تبويب المهل (المدد المعتمدة فقط؛ الحساب في الخادم) ===== */
let PERIODS_CACHE=null;
const DOW=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
const dfmt=s=>typeof dmy==='function'?dmy(s):s;
function ensureCalcBtn(){
 if(typeof S==='undefined'||S.caseTab!=='deadlines')return;
 const pg=document.getElementById('page');if(!pg||pg.querySelector('[data-act="liCalc"]'))return;
 const hd=[...pg.querySelectorAll('section.panel header')].find(h=>/المهل/.test(h.textContent||''));if(!hd)return;
 const nb=hd.querySelector('[data-act="hubNewDl"]');
 const html='<button type="button" class="btn sm" data-act="liCalc">احسب الميعاد</button>';
 if(nb)nb.insertAdjacentHTML('beforebegin',html);else hd.insertAdjacentHTML('beforeend',html);
}
async function loadPeriods(){
 if(PERIODS_CACHE)return PERIODS_CACHE;
 const r=await fetch('/api/admin/misbar/local/periods',{credentials:'same-origin'});if(!r.ok)throw new Error('HTTP '+r.status);
 PERIODS_CACHE=(await r.json()).periods||[];return PERIODS_CACHE;
}
function modeOptions(p){return p.modes.map(m=>'<option value="'+e(m.id)+'">'+e(m.label)+'</option>').join('')}
async function openCalc(){
 const m=document.getElementById('modal');if(!m)return;
 let ps;try{ps=await loadPeriods()}catch(x){m.innerHTML='<div class="modal-bg" data-act="close"><div class="modal" style="max-width:560px"><div class="head"><h1 style="font-size:20px">احسب الميعاد</h1><button class="btn sm" data-act="close">إغلاق</button></div><p class="note">تعذّر تحميل المدد ('+e(x.message)+').</p></div></div>';return}
 m.innerHTML='<div class="modal-bg" data-act="close"><div class="modal" role="dialog" aria-label="احسب الميعاد" style="max-width:640px"><div class="head"><h1 style="font-size:20px">احسب الميعاد</h1><button class="btn sm" data-act="close">إغلاق</button></div>'
  +'<p class="note">حساب استرشادي بالمدد المعتمدة ونصوص المواد. تأكد من نوع الحكم وتاريخ التبليغ قبل الاعتماد.</p>'
  +'<div class="li-calc"><label>نوع الميعاد<select id="liPer">'+ps.map(p=>'<option value="'+e(p.id)+'">'+e(p.label)+' — '+p.days+' يومًا (م'+e(p.art)+')</option>').join('')+'</select></label>'
  +'<label>الحالة / بداية الميعاد<select id="liMode">'+modeOptions(ps[0])+'</select></label>'
  +'<label>تاريخ الصدور أو التبليغ (حسب الحالة المختارة)<input id="liDate" type="date"></label>'
  +'<button type="button" class="btn pri" data-act="liCalcRun">احسب</button><div id="liRes" class="li-res" aria-live="polite"></div></div></div></div>';
}
document.addEventListener('change',ev=>{
 if(ev.target&&ev.target.id==='liPer'&&PERIODS_CACHE){const p=PERIODS_CACHE.find(x=>x.id===ev.target.value);const s=document.getElementById('liMode');if(p&&s)s.innerHTML=modeOptions(p)}
});
async function runCalc(){
 const per=(document.getElementById('liPer')||{}).value,mode=(document.getElementById('liMode')||{}).value,date=(document.getElementById('liDate')||{}).value,out=document.getElementById('liRes');if(!out)return;
 if(!date){out.innerHTML='<p class="li-err">أدخل التاريخ.</p>';return}
 out.innerHTML='<p>جارٍ الحساب…</p>';
 try{
  const r=await fetch('/api/admin/misbar/local/deadline',{method:'POST',headers:{'content-type':'application/json'},credentials:'same-origin',body:JSON.stringify({period:per,mode,date})});
  const j=await r.json();if(!r.ok||!j.ok){out.innerHTML='<p class="li-err">'+e((j&&j.error)||('HTTP '+r.status))+'</p>';return}
  out.innerHTML='<div class="li-last">آخر يوم: <b>'+e(dfmt(j.last))+'</b> ('+e(DOW[j.lastDow])+')</div>'
   +'<div>'+e(j.period.label)+' — '+j.days+' يومًا · '+e(j.period.lawName)+' م'+e(j.period.art)+'</div>'
   +'<div class="li-sm">البداية: '+e(j.mode.label)+(j.mode.basis==='same'?' (يُحتسب يوم التبليغ يومًا أول، وهو الأحوط).':'.')+'</div>'
   +(j.lastIsWeekend?'<div class="li-warn2">آخر يوم يصادف عطلة نهاية الأسبوع. عُرض التاريخ الأبكر (الأحوط).</div>':'')
   +'<div class="li-warn2">'+e(j.holidayWarning)+'</div>'
   +(j.period.note?'<div class="li-sm">'+e(j.period.note)+'</div>':'');
 }catch(x){out.innerHTML='<p class="li-err">تعذّر الحساب ('+e(x.message)+').</p>'}
}
if(typeof A!=='undefined'){A.liCalc=()=>{openCalc()};A.liCalcRun=()=>{runCalc()}}


/* ===== لوحة «العقل المحلي» في الإعدادات: أرقام حقيقية من الخادم ===== */
let BR_CACHE=null,BR_AT=0,BR_LOAD=false;
function brHtml(j){
 const st=j.stats||{},tl=j.tools||{};
 const tile=(n,l,sub)=>'<div class="li-tile"><b>'+n+'</b><span>'+e(l)+'</span>'+(sub?'<small>'+e(sub)+'</small>':'')+'</div>';
 const d=x=>x?e(dfmt(String(x).slice(0,10))):'';
 const rows=Object.keys(tl).map(k=>{const t=tl[k]||{};return '<li><span class="li-st '+(t.ready?'ok':'no')+'">'+(t.ready?'مفعّل':'غير مفعّل')+'</span> '+e(t.label||k)+(t.ready?'':' — '+e(t.reason||'لم يثبت في القياس بعد'))+'</li>'}).join('');
 return '<div class="li-tiles">'+tile(st.contradictionsFound|0,'تناقضات مكتشفة','تنبيهات مختلفة، كل واحد يُعدّ مرة')
  +tile(st.deadlinesComputed|0,'مهل محسوبة','بالحاسبة في تبويب المهل')
  +tile(st.injections|0,'تحليلات سبقها فحص محلي','حُقنت نتائجه في طلب التحليل')
  +tile(st.similarSets|0,'أحكام قريبة موضوعيًا','مجموعات ظهرت لقضايا (تقريب آلي)')+'</div>'
  +'<ul class="li-tl">'+rows+'</ul>'
  +'<div class="li-foot">العدّادات تبدأ من '+d(st.since)+(st.lastInjectionAt?' · آخر حقن: '+d(st.lastInjectionAt):'')+'. لا تُحفظ فيها نصوص قضايا.</div>';
}
async function ensureBrain(){
 if(typeof S==='undefined'||S.view!=='settings')return;
 const box=document.querySelector('#liBrain .li-bp');if(!box||box.dataset.st==='ok')return;
 if(BR_CACHE&&Date.now()-BR_AT<20000){box.dataset.st='ok';box.innerHTML=brHtml(BR_CACHE);return}
 if(BR_LOAD)return;BR_LOAD=true;
 try{const r=await fetch('/api/admin/misbar/local/stats',{credentials:'same-origin'});if(!r.ok)throw new Error('HTTP '+r.status);BR_CACHE=await r.json();BR_AT=Date.now();
  const b=document.querySelector('#liBrain .li-bp');if(b){b.dataset.st='ok';b.innerHTML=brHtml(BR_CACHE)}}
 catch(x){const b=document.querySelector('#liBrain .li-bp');if(b){b.dataset.st='ok';b.innerHTML='<p class="li-err">تعذّر تحميل الأرقام ('+e(x.message)+').</p>'}}
 finally{BR_LOAD=false}
}
window.addEventListener('load',()=>{
 if(typeof V==='undefined'||typeof V.settings!=='function'||V.settings.__li)return;
 const vs=V.settings;
 const w=function(){const h=vs.apply(this,arguments);return h+'<section class="panel" id="liBrain" style="margin-top:16px"><header><h2>العقل المحلي</h2><span class="m">أدوات تعمل على جهازك قبل أي إرسال إلى النموذج</span></header><div class="li-bp">جارٍ التحميل…</div></section>'};
 w.__li=1;V.settings=w;
});

/* ===== تنبيه بدء التحليل: جرس مخملي ← صوت ← موسيقى هادئة =====
   الجرس والموسيقى تُولَّدان في المتصفح (Web Audio) دون ملفات؛ الصوت مقطع /analysis-voice.mp3 فقط. يُشغَّل بعد تحقق الزر وبدء التحليل فعلاً. */
const VKEY='mq_li_voice',VFILE='/analysis-voice.mp3';
const voiceOn=()=>{try{return localStorage.getItem(VKEY)!=='0'}catch(x){return true}};
let ACX=null,VAUD=null,VT=[];
function acx(){
 if(!ACX){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;try{ACX=new C()}catch(x){return null}}
 if(ACX.state==='suspended')ACX.resume().catch(()=>{});return ACX;
}
function tone(cx,dest,t0,f,peak,attack,dur,type){
 const o=cx.createOscillator(),g=cx.createGain();o.type=type||'sine';o.frequency.value=f;
 g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(Math.max(peak,0.0002),t0+attack);g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
 o.connect(g);g.connect(dest);o.start(t0);o.stop(t0+dur+0.05);
}
/* جرس مخملي: هجوم ناعم، أجزاء توافقية قليلة بتلاشٍ طويل، ومرشّح يخفف الحدّة */
function bell(cx,t0){
 const lp=cx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2400;lp.Q.value=0.3;
 const m=cx.createGain();m.gain.value=0.42;m.connect(lp);lp.connect(cx.destination);
 const f0=523.25; /* دو5 */
 [[1,1,3.2],[2.0,.32,2.2],[3.01,.14,1.5],[4.16,.06,1.0]].forEach(([r,a,d])=>tone(cx,m,t0,f0*r,a*0.5,0.014,d,'sine'));
}
/* موسيقى هادئة: وسادة وترية ناعمة (ري ماجور مع إضافة) ونغمات خماسية متباعدة */
function pad(cx,t0){
 const lp=cx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1300;lp.Q.value=0.2;
 const m=cx.createGain();m.gain.setValueAtTime(0.0001,t0);m.gain.exponentialRampToValueAtTime(0.5,t0+2.2);m.gain.setValueAtTime(0.5,t0+7.0);m.gain.exponentialRampToValueAtTime(0.0001,t0+11.5);
 m.connect(lp);lp.connect(cx.destination);
 [146.83,220,293.66,329.63,369.99].forEach((f,i)=>{[-3,3].forEach(c=>{
  const o=cx.createOscillator(),g=cx.createGain();o.type=i<2?'triangle':'sine';o.frequency.value=f;o.detune.value=c;g.gain.value=i<2?0.05:0.035;o.connect(g);g.connect(m);o.start(t0);o.stop(t0+11.6)})});
 [[587.33,1.2],[739.99,3.0],[880,4.8],[659.25,6.6],[587.33,8.4]].forEach(([f,dt])=>tone(cx,m,t0+dt,f,0.07,0.02,1.9,'sine'));
}
let MG=null;function stopIntro(){VT.forEach(clearTimeout);VT=[];try{if(VAUD){VAUD.pause();VAUD=null}}catch(x){}try{if(MG){const m=MG;MG=null;let w=m.volume;const fo=setInterval(()=>{w=Math.max(0,w-0.04);try{m.volume=w}catch(x){}if(w<=0){clearInterval(fo);try{m.pause()}catch(x){}}},120)}}catch(x){}}
const BELL_FILE='/analysis-bell.mp3',MUSIC_FILE='/analysis-music.mp3';
/* تحميل مسبق: الخادم قد ينشغل بالاسترجاع لحظة بدء التحليل فيتأخر تقديم الملفات الصوتية، فتُجلب مسبقاً إلى الذاكرة وتُشغَّل منها فوراً */
const BLOB={};
function preloadAudio(){[BELL_FILE,MUSIC_FILE].forEach(u=>{if(BLOB[u])return;try{fetch(u,{credentials:'same-origin'}).then(r=>r.ok?r.blob():Promise.reject()).then(b=>{BLOB[u]=URL.createObjectURL(b)}).catch(()=>{})}catch(x){}})}
const mkAud=u=>new Audio(BLOB[u]||u);
try{setTimeout(preloadAudio,2500);setInterval(preloadAudio,60000)}catch(x){}
function playIntro(force){
 if(!force&&!voiceOn())return;
 stopIntro();
 let musicStarted=false,MAUD=null;
 const music=()=>{if(musicStarted)return;musicStarted=true;
  try{const m=mkAud(MUSIC_FILE);MAUD=m;MG=m;m.loop=true;m.volume=0;
   const p=m.play();
   let fl=false;const fail=()=>{if(fl)return;fl=true;const cx=acx();if(cx)try{pad(cx,cx.currentTime+0.1)}catch(x){}VT.push(setInterval(()=>{const c2=acx();if(c2)try{pad(c2,c2.currentTime+0.1)}catch(x){}},10500))};
   if(p&&p.catch)p.catch(fail);
   let v=0;const fi=setInterval(()=>{v=Math.min(0.28,v+0.02);try{m.volume=v}catch(x){}if(v>=0.28)clearInterval(fi)},150);VT.push(fi);
   m.addEventListener('error',fail);
   const dur=()=>{const left=(m.duration||15)-m.currentTime;if(left<2.5){let w=m.volume;const fo=setInterval(()=>{w=Math.max(0,w-0.03);try{m.volume=w}catch(x){}if(w<=0){clearInterval(fo);try{m.pause()}catch(x){}}},150);VT.push(fo);clearInterval(mi)}};
   let gone=0;const t0=Date.now(),wd=setInterval(()=>{gone=document.querySelector('.mk-load,.dwn-steps')?0:gone+1;if(gone>=3||Date.now()-t0>600000){clearInterval(wd);stopIntro()}},1000);VT.push(wd);
  }catch(x){const cx=acx();if(cx)try{pad(cx,cx.currentTime+0.1)}catch(e){}}
 };
 let voiceStarted=false;
 /* قرار 2026-11-09: الجرس ثم الموسيقى مباشرة، بلا مقطع صوتي بشري */
 const voice=()=>{if(voiceStarted)return;voiceStarted=true;music()};
 try{
  const b=mkAud(BELL_FILE);b.volume=0.8;
  b.addEventListener('ended',()=>VT.push(setTimeout(voice,150)));
  b.addEventListener('error',()=>{const cx=acx();if(cx){try{bell(cx,cx.currentTime+0.05)}catch(x){}}VT.push(setTimeout(voice,1300))});
  const p=b.play();if(p&&p.catch)p.catch(()=>{const cx=acx();if(cx){try{bell(cx,cx.currentTime+0.05)}catch(x){}}VT.push(setTimeout(voice,1300))});
 }catch(x){voice()}
 VT.push(setTimeout(voice,4500)); /* احتياط */
 VT.push(setTimeout(music,16000));
}
try{root.MQ_LI.voice=playIntro;root.MQ_LI.stopVoice=stopIntro}catch(x){}
if(typeof A!=='undefined'){
 A.liVoiceTest=()=>playIntro(true);
 A.liVoiceToggle=()=>{const on=voiceOn();try{localStorage.setItem(VKEY,on?'0':'1')}catch(x){}const el=document.getElementById('liVst');if(el)el.textContent=voiceOn()?'مفعّل':'متوقف';if(on)stopIntro()};
}
})(typeof window!=='undefined'?window:null);
