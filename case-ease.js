/* ── تسهيل العمل داخل ملف القضية (2026-11-13) ──
   1) زر الإصلاح داخل التنبيه: «ارفع لائحة الخصم» و«صحّح صفة الموكل» بدل تنبيه يترك المحامي يبحث عن المكان.
   2) السحب والإفلات: أي ملف يُفلت على ملف القضية يفتح نافذة الرفع نفسها.
   3) ملاحظات المسبار للمراجعة: أقسام تُفتح وتُطوى (+ / ×)، يُفتح منها ما يحتاج إجراءً، ويُتذكّر اختيار المستخدم. */
(function(){
'use strict';
const NZ_OPEN=/نواقص|ناقص|تعارض|تنبيه|مهل/;
/* عنوان القسم: سطر قصير ينتهي بنقطتين وليس بنداً مرقماً */
function notesSplit(text){const pre=[],secs=[];let cur=null;
 for(const ln of String(text||'').split('\n')){const t=ln.trim().replace(/^[#*\s]+|[*\s]+$/g,'');
  if(/^[^:：]{3,40}[:：]$/.test(t)&&!/^(\d+|[-•])[.)\s]/.test(t)){cur={title:t.replace(/[:：]$/,'').trim(),lines:[]};secs.push(cur);continue}
  (cur?cur.lines:pre).push(ln)}
 return{pre:pre.join('\n').trim(),secs:secs.map(s=>({title:s.title,text:s.lines.join('\n').trim(),count:s.lines.filter(l=>l.trim()).length,open:NZ_OPEN.test(s.title)})).filter(s=>s.text)}}
/* من نص حواجز الصياغة إلى أزرار إصلاح */
function fixesFor(guards){const g=(guards||[]).join('\n'),out=[];
 if(/لا توجد في مستندات القضية لائحة دعوى من الخصم/.test(g))out.push({id:'upOpp',label:'📎 ارفع لائحة الخصم'});
 if(/صفة الموكل/.test(g))out.push({id:'role',label:'✎ صحّح صفة الموكل'});
 return out}
if(typeof module!=='undefined'&&module.exports)module.exports={notesSplit,fixesFor};
if(typeof window==='undefined'||typeof A==='undefined')return;
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const canW=()=>!(window.MQ&&MQ.user&&(MQ.readOnly||!['admin','lawyer'].includes(MQ.user.role)));
const kid=()=>typeof S!=='undefined'&&S.caseId&&document.querySelector('.cb-bar')?S.caseId:'';
const mem={get:k=>{try{return localStorage.getItem('mbcNz:'+k)}catch(x){return null}},set:(k,v)=>{try{localStorage.setItem('mbcNz:'+k,v)}catch(x){}}};
/* 3) الأقسام المطوية */
window.MQ_notesFold=(text,rt)=>{const n=notesSplit(text);if(n.secs.length<2)return rt(text);
 return (n.pre?rt(n.pre):'')+'<div class="nz-all"><button type="button" class="link" data-act="nzAll" data-v="1">فتح الكل</button><span>·</span><button type="button" class="link" data-act="nzAll" data-v="0">طي الكل</button></div>'
  +n.secs.map(s=>{const sv=mem.get(s.title),op=sv==null?s.open:sv==='1';return `<details class="nz" data-nz="${e(s.title)}"${op?' open':''}><summary><span>${e(s.title)}</span><i>${s.count}</i></summary><div class="nz-body">${rt(s.text)}</div></details>`}).join('')};
A.nzAll=v=>{document.querySelectorAll('details.nz').forEach(d=>{d.open=String(v)==='1';mem.set(d.dataset.nz,d.open?'1':'0')})};
document.addEventListener('toggle',ev=>{const d=ev.target;if(d&&d.matches&&d.matches('details.nz'))mem.set(d.dataset.nz,d.open?'1':'0')},true);
/* 1) أزرار الإصلاح */
window.MQ_easeFixes=fixesFor;
window.MQ_easeFix=async(id,task)=>{const k=typeof S!=='undefined'?S.caseId:'';if(!k)return;if(!canW())return toast('ليس لديك صلاحية التعديل');
 if(id==='role')return typeof A.cbRole==='function'?A.cbRole(k):(A.csEditCase&&A.csEditCase(k));
 if(id==='upOpp'&&typeof A.caseDocPick==='function'){const inp=document.createElement('input');inp.type='file';inp.multiple=true;inp.accept='image/*,.pdf,.docx,.txt';
  inp.onchange=async()=>{const cnt=()=>(typeof docs!=='undefined'?docs:[]).filter(d=>d.k===k).length,n0=cnt();window.MQ_cdPreset={title:'لائحة دعوى الخصم',kind:'لائحة'};
   try{await A.caseDocPick(k,inp)}finally{window.MQ_cdPreset=null}
   /* تُستأنف الصياغة من حيث توقفت إن رُفع شيء فعلاً */
   if(task&&cnt()>n0&&typeof A.mbcReloadRun==='function')A.mbcReloadRun(task)};
  inp.click()}};
/* 2) السحب والإفلات على ملف القضية */
const hasFiles=ev=>!!(ev.dataTransfer&&[...(ev.dataTransfer.types||[])].includes('Files'));
const okTarget=ev=>!(ev.target&&ev.target.closest&&ev.target.closest('.mbc-drop,input,textarea,[contenteditable],#cdUpAsk,#mbcAsk,.modal'));
const live=ev=>hasFiles(ev)&&kid()&&canW()&&okTarget(ev);
const show=on=>document.body.classList.toggle('cb-dropping',!!on);
document.addEventListener('dragover',ev=>{if(!live(ev))return;ev.preventDefault();ev.dataTransfer.dropEffect='copy';show(true)});
document.addEventListener('dragleave',ev=>{if(!ev.relatedTarget)show(false)});
document.addEventListener('drop',ev=>{const ok=live(ev);show(false);if(!ok)return;ev.preventDefault();const files=[...ev.dataTransfer.files];if(files.length&&typeof A.caseDocPick==='function')A.caseDocPick(kid(),{files,value:''})});
const st=document.createElement('style');st.textContent=`
details.nz{border-top:1px solid var(--mq-gold-beige,#E6CEA9);padding:2px 0}details.nz:last-of-type{border-bottom:1px solid var(--mq-gold-beige,#E6CEA9)}
details.nz>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:8px;padding:9px 2px;font-weight:700;color:var(--mq-ink,#253243)}
details.nz>summary::-webkit-details-marker{display:none}
details.nz>summary i{font-style:normal;font-weight:600;font-size:12px;color:var(--mq-slate,#6184A6);background:var(--mq-info-bg,#E5EAEF);border-radius:999px;padding:0 8px}
details.nz>summary::after{content:'+';margin-inline-start:auto;font-size:20px;line-height:1;color:var(--mq-gold,#B98937)}
details.nz[open]>summary::after{content:'×'}
details.nz>summary:focus-visible{outline:2px solid var(--mq-gold,#B98937);outline-offset:2px;border-radius:6px}
.nz-body{padding:0 2px 10px;animation:nzIn .15s ease-out}
@keyframes nzIn{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.nz-body{animation:none}}
.nz-all{display:flex;gap:6px;justify-content:flex-end;font-size:12.5px;margin:6px 0 2px;color:var(--mq-slate,#6184A6)}
body.cb-dropping .cb-bar{outline:3px dashed var(--mq-gold,#B98937);outline-offset:3px;background:var(--mq-gold-soft,#EBD8AF)}
body.cb-dropping::after{content:'أفلت الملفات هنا لرفعها إلى القضية';position:fixed;inset-inline:0;bottom:24px;margin:auto;width:max-content;max-width:90vw;z-index:10050;padding:10px 20px;border-radius:999px;background:var(--mq-navy,#1D2A3C);color:#fff;font-weight:700;box-shadow:0 10px 30px rgba(0,0,0,.25);pointer-events:none}`;
document.head.appendChild(st);
})();
