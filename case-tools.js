/* ── صف أدوات المسبار وشريط المراحل بالأيقونات (المرجع البصري المعتمد، 2026-11-13) ──
   1) صف أدوات بأيقونات خطية كبيرة تحت «مركز العمل التالي» في «المهمة الحالية»: كل بطاقة تفتح التبويب أو الخطوة نفسها
      التي تفتحها الأزرار الموجودة (data-act/data-v نفسها)، فلا منطق جديد.
   2) شريط المراحل يصير خطاً مضغوطاً: دائرة بأيقونة خطية لكل مرحلة، الحالية ذهبية، والمنجزة خضراء بعلامة صح.
   لا يغيّر عدد المراحل ولا حسابها (case-dash.js)، فقط شكلها. */
(function(){
'use strict';
const svg=(p,w)=>`<svg viewBox="0 0 24 24" width="${w||26}" height="${w||26}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const P={
 brain:'<path d="M9 4a3 3 0 0 0-3 3v.5A3 3 0 0 0 4 13a3 3 0 0 0 2 4 3 3 0 0 0 3 3V4zM15 4a3 3 0 0 1 3 3v.5a3 3 0 0 1 2 5.5 3 3 0 0 1-2 4 3 3 0 0 1-3 3V4z"/><path d="M9 9H7.5M9 14H7M15 9h1.5M15 14h2"/>',
 chart:'<path d="M4 20h16M7 16v-5M12 16V6M17 16v-8"/>',
 pen:'<path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/>',
 book:'<path d="M4 19V5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2 2 2 0 0 0 2 2h13"/><path d="M8 7h7M8 11h5"/>',
 cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2"/>',
 folder:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
 scale:'<path d="M12 3v17M7 20h10M4 7h16M6 7l-3 6a3 3 0 0 0 6 0zM18 7l-3 6a3 3 0 0 0 6 0z"/>',
 gavel:'<path d="m14 3 7 7M11.5 5.5l7 7M9 8l7 7-2.5 2.5-7-7zM3 21l6.5-6.5"/>',
 shield:'<path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z"/><path d="m9 12 2 2 4-4"/>',
 check:'<path d="m5 12 5 5 9-10"/>'};
/* [العنوان، الوصف، الأيقونة، data-act، data-v] — «{k}» رقم القضية */
const TOOLS=[
 ['عقل القضية','رأي المسبار القاطع','brain','caseTab','misbar',1],
 ['الدراسة والتحليل','الوقائع والقرار','chart','caseTab','study'],
 ['الصياغة','اللوائح والمذكرات','pen','csGo','{k}|drafting'],
 ['المراجع القانونية','المواد والأحكام','book','caseTab','refs'],
 ['البينات','المستندات والأدلة','shield','caseTab','evid'],
 ['الجلسات','المواعيد والمحاضر','cal','caseTab','hearings'],
 ['الأحكام والطعن','الحكم ومهل الطعن','gavel','caseTab','track']];
const STAGE_IC={1:'folder',2:'brain',3:'pen',4:'scale'};
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function tools(k){return `<section class="ct-row" aria-label="أدوات المسبار للتحليل والاستقصاء"><h3 class="ct-h">${svg(P.brain,20)}أدوات المسبار للتحليل والاستقصاء</h3><div class="ct-grid">${
 TOOLS.map(([t,d,ic,a,v,pri])=>`<button type="button" class="ct-t${pri?' ct-pri':''}" data-act="${a}" data-v="${e(String(v).replace('{k}',k.id))}">${svg(P[ic])}<b>${e(t)}</b><small>${e(d)}</small></button>`).join('')}</div></section>`}
/* مفتاح الأمر: زران بالأمر نفسه والقيمة نفسها نسختان من أداة واحدة */
const keyOf=b=>String(b.act||'')+'|'+String(b.v||'');
const fresh=(have,items)=>{const seen=new Set(have.map(keyOf));return items.filter(x=>{const k=keyOf(x);if(seen.has(k))return false;seen.add(k);return true})};
if(typeof module!=='undefined'&&module.exports)module.exports={tools,TOOLS,STAGE_IC,P,fresh};
if(typeof window==='undefined'||typeof document==='undefined')return;
/* الصف في «المهمة الحالية» فقط، تحت مركز العمل التالي */
const n0=window.MQ_caseNext;
if(typeof n0==='function')window.MQ_caseNext=k=>{const h=n0(k);try{const hub=typeof S==='undefined'||!S.caseTab||S.caseTab==='hub';return hub?h+tools(k):h}catch(x){return h}};
/* أيقونات المراحل: تُستبدل الرموز التعبيرية بأيقونات خطية فور بناء الشريط وقبل رسمه */
function paintStages(){document.querySelectorAll('.cd-stepper .cd-st').forEach(b=>{const n=Number(String(b.dataset.v||'').split('|')[1]),ok=b.classList.contains('ok'),want=ok?'check':STAGE_IC[n];if(!want||b.dataset.ic===want)return;const ic=b.querySelector('.cd-ic');if(!ic)return;b.dataset.ic=want;ic.innerHTML=svg(P[want],ok?20:22)})}
/* قائمة أدوات واحدة: «⚙ أدوات» (client-workspace.js) تُدمج في «⚙ كل الأدوات» (case-dash.js) كقسم «أدوات مساعدة» بلا تكرار،
   وتنتقل «كل الأدوات» إلى جانب «+ إضافة». يجري فور بناء الشاشة وقبل رسمها. */
function oneMenu(){const all=document.querySelector('.cd-menu2'),mm=all&&all.querySelector('.cd-mm');if(!mm)return;
 const bar=document.querySelector('.cw-acts');
 if(bar){[...bar.querySelectorAll(':scope>details.cw-dd')].forEach(d=>{const s=d.querySelector('summary');if(!s||!/أدوات/.test(s.textContent)||/إضافة/.test(s.textContent))return;
   const have=[...mm.querySelectorAll('.cd-mi')].map(b=>({act:b.dataset.act,v:b.dataset.v}));
   const bs=[...d.querySelectorAll('button')],keep=fresh(have,bs.map(b=>({act:b.dataset.act,v:b.dataset.v,b}))).map(x=>x.b);
   if(keep.length){const g=document.createElement('div');g.className='cd-mg';g.innerHTML='<b>أدوات مساعدة</b>';keep.forEach(b=>{b.className='cd-mi';b.type='button';g.appendChild(b)});mm.appendChild(g)}
   d.remove()});
  }
 /* مكان ثابت: في شريط رأس القضية الثابت بجانب أزراره، وإلا بجانب «+ إضافة» */
 const cb=document.querySelector('.cb-bar .cb-acts'),host=cb||bar;
 if(host&&all.parentNode!==host){host.appendChild(all);all.classList.toggle('cd-in-cb',!!cb);all.classList.toggle('cd-in-bar',!cb)}}
new MutationObserver(()=>{try{paintStages()}catch(x){}try{oneMenu()}catch(x){}}).observe(document.body,{childList:true,subtree:true});
const st=document.createElement('style');st.textContent=`
.ct-row{margin:0 0 12px}
.ct-h{display:flex;align-items:center;gap:8px;margin:0 0 8px;font-size:15px;font-weight:800;color:var(--mq-navy,var(--mq-navy))}.ct-h svg{color:var(--mq-gold,var(--mq-gold))}
.ct-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:10px}
.ct-t{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;text-align:center;min-height:104px;padding:12px 8px;border-radius:14px;background:var(--mq-card,#FFFFFF);border:1px solid var(--mq-gold-beige,#E6CEA9);box-shadow:0 2px 8px rgba(37,50,67,.06);color:var(--mq-navy,var(--mq-navy));transition:transform .15s,box-shadow .15s,border-color .15s}
.ct-t svg{color:var(--mq-navy2,var(--mq-navy2))}.ct-t b{font-size:13.5px;font-weight:800;line-height:1.3}.ct-t small{font-size:11px;color:var(--mq-slate,#6184A6);line-height:1.3}
.ct-t:hover{transform:translateY(-2px);border-color:var(--mq-gold,var(--mq-gold));box-shadow:0 8px 18px rgba(37,50,67,.12)}
.ct-t:focus-visible{outline:2px solid var(--mq-gold,var(--mq-gold));outline-offset:2px}
.ct-t.ct-pri{background:var(--mq-grad-gold);border-color:var(--mq-gold-soft);color:var(--mq-navy)}.ct-t.ct-pri svg{color:var(--mq-navy)}.ct-t.ct-pri small{color:var(--mq-navy2)}
/* القائمة: زر واحد في كل سطر، وتنفتح داخل الشاشة بتمرير داخلي */
.cd-menu2 .cd-mm .cd-mg{display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:4px!important;margin-bottom:8px}
.cd-menu2 .cd-mm .cd-mg>b{font-size:12px;color:var(--mq-gold-dark,#8E6B2E);margin:4px 2px}
.cd-menu2 .cd-mm .cd-mi{display:block!important;width:100%!important;box-sizing:border-box;text-align:start!important;white-space:normal!important}
.cd-menu2 .cd-mm{max-height:min(70vh,560px)!important;overflow:auto!important;min-width:260px}
.cd-menu2.cd-in-cb{margin:0!important;align-self:center}
.cd-menu2.cd-in-cb>summary{background:var(--mq-grad-gold,#C9A66B)!important;color:var(--mq-navy,#0F2A44)!important;border:1px solid var(--mq-gold,#C9A66B)!important;font-weight:800;padding:5px 14px!important;font-size:13px!important}
.cd-menu2.cd-in-cb .cd-mm{inset-inline-end:0!important;inset-inline-start:auto!important;color:var(--mq-ink,#16253A);z-index:60}
/* الأيقونات بمقاس ثابت: قواعد عامة كانت تجعل مقاس الأيقونة بحجم الخط فتختفي داخل الدوائر */
body:has(.cb-bar) .cd-stepper .cd-ic svg{width:22px!important;height:22px!important;display:block!important;flex:none}
.ct-t svg{width:28px!important;height:28px!important;flex:none}.ct-h svg{width:20px!important;height:20px!important;flex:none}
.cd-menu2.cd-in-bar{margin-inline-start:0!important}.cd-menu2.cd-in-bar .cd-mm{inset-inline-start:0!important;inset-inline-end:auto!important}
@media(max-width:1200px){.ct-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media(max-width:640px){.ct-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
/* شريط المراحل: دوائر متصلة بخط */
body:has(.cb-bar) .cd-stepper{padding:12px 18px!important}
body:has(.cb-bar) .cd-stepper .cd-row{align-items:flex-start!important}
body:has(.cb-bar) .cd-stepper .cd-st{flex:0 0 auto!important;min-width:120px;padding:2px 6px!important;background:none!important;border:0!important;box-shadow:none!important;transform:none!important;overflow:visible!important}
body:has(.cb-bar) .cd-stepper .cd-st small,body:has(.cb-bar) .cd-stepper .cd-st>i{display:none!important}
body:has(.cb-bar) .cd-stepper .cd-ic{width:44px!important;height:44px!important;border-radius:50%!important;display:grid!important;place-items:center!important;background:#fff!important;border:2px solid var(--mq-gold-beige,#E6CEA9)!important;color:var(--mq-slate,#6184A6)!important;filter:none!important;opacity:1!important;box-shadow:none!important;font-size:0!important}
body:has(.cb-bar) .cd-stepper .cd-st b{font-size:13px!important;color:var(--mq-ink,#253243)!important;margin-top:6px!important}
body:has(.cb-bar) .cd-stepper .cd-st.ok .cd-ic{background:var(--mq-ok-bg,#D7EADA)!important;border-color:var(--mq-ok,#1A8435)!important;color:var(--mq-ok,#1A8435)!important}
body:has(.cb-bar) .cd-stepper .cd-st.auto .cd-ic{background:var(--mq-grad-gold)!important;border-color:var(--mq-gold)!important;color:var(--mq-navy)!important;box-shadow:0 0 0 4px rgba(235,216,175,.7)!important}
body:has(.cb-bar) .cd-stepper .cd-st.on:not(.auto) .cd-ic{border-color:var(--mq-navy,var(--mq-navy))!important;color:var(--mq-navy,var(--mq-navy))!important}
body:has(.cb-bar) .cd-stepper .cd-st.on b{color:var(--mq-navy,var(--mq-navy))!important;font-weight:800!important}
body:has(.cb-bar) .cd-stepper .cd-st.auto::after{color:var(--mq-gold-dark,#AE7D22)!important;background:var(--mq-gold-soft,var(--mq-gold-soft))!important;border-radius:999px;padding:1px 10px;margin-top:4px}
body:has(.cb-bar) .cd-stepper .cd-ln{flex:1 1 auto!important;align-self:flex-start!important;margin-top:24px!important;height:2px!important;background:var(--mq-gold-beige,#E6CEA9)!important;min-width:24px}
@media(max-width:900px){body:has(.cb-bar) .cd-stepper .cd-st{min-width:0;flex:1 1 45%!important}}`;
document.head.appendChild(st);
})();
