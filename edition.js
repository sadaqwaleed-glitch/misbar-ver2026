/* ── نسخة المِسْبار في الواجهة: «المِسْبار الخاص» أو «المِسْبار المتصل» ──
   يقرأ النسخة من الخادم (/api/edition) ويضع شارتها في الشريط الجانبي وصفحة الدخول.
   في «المِسْبار الخاص» يُخفي كل ما يحتاج الإنترنت: بوابة الموكل ورسائلها ورموزها، دعوات واتساب، الربط مع ميزان،
   البحث في الأحكام والاستيراد برابط، تحديث دليل المحامين، والروابط الخارجية. الخادم يرفض هذه الطلبات أيضاً. */
(function(){
const HIDE_NAV=['portal','mizan'];
const HIDE_ACT=['portalFor','togglePortal','waInvite','rotateWeak','rotateCode','barRefresh','mzRun','mzEdit','mzForget'];
const css=`body.mq-private ${HIDE_ACT.map(a=>`[data-act="${a}"]`).join(',body.mq-private ')},
body.mq-private [data-act="nav"][data-v="portal"],body.mq-private [data-act="nav"][data-v="mizan"],
body.mq-private .rl-src,body.mq-private a[href^="http://"]:not([href^="http://localhost"]):not([href^="http://127."]),body.mq-private a[href^="https://"]{display:none!important}
.mq-ed{display:flex;align-items:center;gap:8px;margin:10px 12px 4px;padding:8px 10px;border-radius:10px;font-size:12px;line-height:1.5;border:1px solid rgba(212,175,55,.35);background:rgba(212,175,55,.08);color:#E6D5B8}
.mq-ed b{color:#D4AF37;font-size:13px;display:block}.mq-ed svg{width:18px;height:18px;flex:none;stroke:#D4AF37;fill:none;stroke-width:1.8}
.mq-ed-login{margin:10px auto 0;display:inline-flex;align-items:center;gap:6px;padding:4px 12px;border-radius:999px;font-size:12.5px;border:1px solid rgba(184,134,61,.45);color:#8B6F47;background:rgba(212,175,55,.10)}
.mq-ed-login svg{width:14px;height:14px;stroke:currentColor;fill:none;stroke-width:2}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const LOCK='<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
const LINK='<svg viewBox="0 0 24 24"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>';

function apply(ed){
 window.MQ_ED=ed;const priv=!!ed.offline;
 document.body.classList.toggle('mq-private',priv);
 /* 2026-11-15: الربط مع ميزان متوقف (إلا إن شغّله المسؤول): يختفي قسمه وأزراره، والخادم يرفض طلباته أيضاً */
 const mzOff=ed.mizan===false;document.body.classList.toggle('mq-nomizan',mzOff);
 if(mzOff){if(!document.getElementById('mqNoMz')){const s=document.createElement('style');s.id='mqNoMz';s.textContent='body.mq-nomizan [data-act="nav"][data-v="mizan"],body.mq-nomizan [data-act="mzRun"],body.mq-nomizan [data-act="mzEdit"],body.mq-nomizan [data-act="mzForget"]{display:none!important}';document.head.appendChild(s)}
  if(typeof NAV!=='undefined'){for(let i=NAV.length-1;i>=0;i--)if(NAV[i][0]==='mizan')NAV.splice(i,1);if(typeof A!=='undefined'&&A.nav&&!A.nav._mz){const n0=A.nav;A.nav=v=>n0(v==='mizan'?'dash':v);A.nav._mz=1}if(typeof S!=='undefined'&&S.view==='mizan')S.view='dash'}}document.body.dataset.edition=ed.id;
 /* صفحة الدخول */
 const sub=document.querySelector('.lg .card .sub');
 if(sub&&!document.querySelector('.mq-ed-login'))sub.insertAdjacentHTML('afterend',`<div style="text-align:center"><span class="mq-ed-login" title="${ed.tagline}">${priv?LOCK:LINK}${ed.name}</span></div>`);
 if(typeof NAV==='undefined')return;
 /* شاشة المكتب */
 if(priv){for(let i=NAV.length-1;i>=0;i--)if(HIDE_NAV.includes(NAV[i][0]))NAV.splice(i,1);
  if(typeof A!=='undefined'&&A.nav&&!A.nav._ed){const n0=A.nav;A.nav=v=>n0(HIDE_NAV.includes(v)?'dash':v);A.nav._ed=1}
  if(typeof S!=='undefined'&&HIDE_NAV.includes(S.view))S.view='dash'}
 plan(ed.plan||{});
 demo(ed);
 badge();
 if(typeof render==='function'&&window.MQ&&MQ.ready)render();
}
/* الباقة: «الباحث» يرى البحث والتحليل فقط (الخادم يرفض الباقي أيضاً)، وشريط المهلة بعد موعد الدفع */
const UPG='غير مشمول في باقتك الحالية (مسبار القانون). للترقية إلى باقة «مسبار + ميثاق» تواصل معنا.';
/* القضية التجريبية (نسخة التجربة): شريط يعرّف بها، وزر يفتحها في مختبر الحُجّة، وزر يحذفها وحدها */
function demo(ed){
 if(!ed.demo||document.getElementById('mqDemo'))return;
 const m=document.querySelector('.main');if(!m)return;
 const d=document.createElement('div');d.id='mqDemo';d.className='ro-banner';
 d.innerHTML='<b>قضية تجريبية جاهزة:</b> «دهس بحادث سير أفضى إلى الوفاة». جرّب عليها مختبر الحُجّة بضغطة واحدة، ثم احذفها حين تبدأ بقضاياك. '
  +'<button type="button" class="btn sm gold" data-demo="open">⚖ جرّبها في مختبر الحُجّة</button> <button type="button" class="btn sm" data-demo="rm">احذف القضية التجريبية</button>';
 d.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('[data-demo]');if(!b)return;
  if(b.dataset.demo==='open'){if(window.MK_openCase)window.MK_openCase('demo-k1');return}
  if(!confirm('تُحذف القضية التجريبية وموكلها وجلستها فقط، ولا يُمسّ شيء أدخلته أنت. متابعة؟'))return;
  const r=await fetch('/api/admin/demo-remove',{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json'},body:'{}'}).catch(()=>null);
  if(r&&r.ok)location.reload();else alert('تعذّر حذف القضية التجريبية؛ حاول مرة أخرى.')});
 m.prepend(d);
}
function plan(pl){
 document.body.dataset.plan=pl.plan||'perpetual';
 const allow=Array.isArray(pl.nav_allow)?pl.nav_allow:null;
 if(allow&&typeof NAV!=='undefined'){
  for(let i=NAV.length-1;i>=0;i--)if(NAV[i].length>1&&!allow.includes(NAV[i][0]))NAV.splice(i,1);
  /* عنوان القسم يبقى فقط إن تلاه عنصر مسموح قبل العنوان التالي */
  for(let i=NAV.length-1;i>=0;i--)if(NAV[i].length===1&&!(NAV[i+1]&&NAV[i+1].length>1))NAV.splice(i,1);
  const home=allow[0]||'misbar';
  if(typeof A!=='undefined'&&A.nav&&!A.nav._plan){const n0=A.nav;A.nav=v=>n0(allow.includes(v)?v:home);A.nav._plan=1}
  if(typeof S!=='undefined'&&!allow.includes(S.view))S.view=home;
  document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('[data-act="planUpgrade"]');if(b)alert(UPG)});
  /* case-layout وغيرها تعيد إضافة مداخل أقسامها مع كل رسم للقائمة؛ الأسلوب يخفيها أياً كان ترتيب الرسم */
  const ps=document.createElement('style');
  ps.textContent=`body[data-plan="researcher"] #nav [data-act="nav"]${allow.map(v=>`:not([data-v="${v}"])`).join('')}{display:none!important}\nbody[data-plan="researcher"] #nav .grp{display:none!important}`;
  document.head.appendChild(ps);
 }
 /* نسخة التجربة (2026-11-15): الساعات الباقية من أول فتح، والتحليلات السحابية المستعملة */
 if(pl.plan==='trial'&&pl.trial&&pl.trial.end&&!document.getElementById('mqTrial')){
  const m=document.querySelector('.main');if(m){const d=document.createElement('div');d.id='mqTrial';d.className='ro-banner';d.setAttribute('role','status');m.prepend(d);
   const tk=()=>{const ms=Date.parse(pl.trial.end)-Date.now(),h=Math.max(0,Math.floor(ms/36e5)),mi=Math.max(0,Math.floor(ms%36e5/6e4));
    d.textContent='نسخة تجربة: بقي '+h+' ساعة و'+mi+' دقيقة'+(pl.trial.cloud_max?' · التحليلات السحابية: '+(pl.trial.cloud_used||0)+' من '+pl.trial.cloud_max+' (الصياغة المحلية بلا حدّ)':'')+'. بياناتك تبقى محفوظة بعد انتهاء التجربة وتعود عند الاشتراك.';
    if(ms<=0)setTimeout(()=>location.reload(),5000)};
   tk();setInterval(tk,60e3)}
 }
 if(pl.grace&&!document.getElementById('mqGrace')){
  const m=document.querySelector('.main');if(m){const d=document.createElement('div');d.id='mqGrace';d.className='ro-banner';
   d.textContent='انتهى موعد الدفع في '+pl.paid_until+'. يعمل البرنامج خلال مهلة 7 أيام؛ جدّد اشتراكك لتجنّب التوقف.';m.prepend(d)}
 }
}
function badge(){
 const ed=window.MQ_ED;if(!ed)return;const rs=document.getElementById('railSync');if(!rs||document.querySelector('.mq-ed'))return;
 const rf=rs.closest('.rail-foot')||rs;
 rf.insertAdjacentHTML('beforebegin',`<div class="mq-ed" title="${ed.tagline}">${ed.offline?LOCK:LINK}<div><b>${ed.name}</b>${ed.tagline}</div></div>`+(ed.plan&&ed.plan.plan==='researcher'?`<button class="mq-ed" data-act="planUpgrade" style="cursor:pointer;width:calc(100% - 24px)"><div><b>باقة مسبار القانون</b>ترقية إلى «مسبار + ميثاق»</div></button>`:''));
 if(ed.offline&&rf!==rs)rf.hidden=true; /* «متصل بميزان» لا معنى لها في النسخة الخاصة */
}
/* الشارة تُعاد بعد كل رسم للقائمة */
if(typeof window.drawNav==='function'){const d0=window.drawNav;window.drawNav=function(){d0.apply(this,arguments);badge()}}
fetch('/api/edition',{credentials:'same-origin'}).then(r=>r.ok?r.json():null).then(ed=>{if(ed&&ed.id)apply(ed)}).catch(()=>{});
})();
