/* ── تعديل بيانات القضية الأساسية من رأس ملف القضية: الموضوع، النوع، المحكمة، صفة الموكل، الخصم ووكيله، رقم الدعوى، القيمة، الأولوية ──
   كان التطبيق يفتح الملف ولا يتيح تعديل هذه البيانات بعد ذلك إلا عبر اقتراحات المسبار. */
(function(){
'use strict';
/* تاريخ تبلغ لائحة الدعوى (2026-11-13): للموكل المدعى عليه؛ منه مهلة الجواب 30 يوماً من اليوم التالي (م62 كما عدلتها م21 من القرار بقانون 24/2024)،
   بالحساب نفسه في lib/local-brain.js (آخر يوم = التاريخ + 30، دون تمديد تلقائي للعطل) */
const isDef=r=>/مدع[يى]\s*عليه|مدعى\s*عليها/.test(String(r||''))&&!/مستأنف|مستانف/.test(String(r||''));
const ANS_TITLE='آخر يوم لتقديم اللائحة الجوابية (30 يوماً من اليوم التالي للتبلغ — م62)';
const addDays=(s,n)=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s||''));if(!m)return '';return new Date(Date.UTC(+m[1],+m[2]-1,+m[3])+n*864e5).toISOString().slice(0,10)};
function syncAnswerDl(k){if(typeof deadlines==='undefined')return;const i=deadlines.findIndex(d=>d.k===k.id&&d.auto==='answer62'),due=isDef(k.role)?addDays(k.served,30):'';
 if(due){if(i>=0){deadlines[i].due=due;deadlines[i].title=ANS_TITLE}else deadlines.push({k:k.id,title:ANS_TITLE,due,kind:'إجرائية',auto:'answer62'})}
 else if(i>=0&&!deadlines[i].done)deadlines.splice(i,1)}
if(typeof module!=='undefined'&&module.exports)module.exports={isDef,addDays};
if(typeof A==='undefined'||typeof K==='undefined')return;
document.addEventListener('change',ev=>{const t=ev.target;if(!t||t.id!=='ceR')return;const l=document.querySelector('#fCaseEdit .ce-sv');if(l)l.hidden=!isDef(t.value)});
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const TYPES=['حقوقية · مطالبة مالية','عمالية','جزائية','إخلاء مأجور','تنفيذ','شرعية','استئناف حقوقي'];
const ROLESL=['مدعٍ','مدعى عليه','مستأنف','مستأنف ضده','مشتكٍ','مشتكى عليه','متهم','طالب تنفيذ','منفذ ضده'];
const PRI=['عالية','متوسطة','منخفضة'];
const canW=()=>!(window.MQ&&MQ.user&&(MQ.readOnly||!['admin','lawyer'].includes(MQ.user.role)));
const opt=(list,cur)=>[...new Set([cur,...list].filter(Boolean))].map(x=>`<option ${x===cur?'selected':''}>${e(x)}</option>`).join('');
A.csEditCase=id=>{const k=K(id);if(!k)return;if(!canW())return toast('ليس لديك صلاحية التعديل');
 const o=(typeof O==='function'&&(k.opps||[]).length?O(k.opps[0]):null)||{},cs=(typeof courts!=='undefined'?courts:[]).filter(c=>!c.off||c.id===k.court);
 document.getElementById('modal').innerHTML=`<div class="modal-bg" data-act="close"><div class="modal" role="dialog" aria-label="تعديل بيانات القضية"><div class="head"><div><h1 style="font-size:22px">تعديل بيانات القضية</h1><small class="m">${e(k.no||'قيد التسجيل')} · التعديل يُسجَّل في سجل القضية</small></div><button class="btn sm" data-act="close">إغلاق</button></div>
 <form class="form" id="fCaseEdit" data-k="${e(k.id)}">
  <label class="wide">موضوع الدعوى<input class="field" id="ceS" required value="${e(k.subject||'')}"></label>
  <label>نوع القضية<select class="field" id="ceT">${opt(TYPES,k.type||'')}</select></label>
  <label>المحكمة<select class="field" id="ceCt"><option value="">— غير محددة —</option>${cs.map(c=>`<option value="${e(c.id)}" ${c.id===k.court?'selected':''}>${e(c.name)}</option>`).join('')}</select></label>
  <label>صفة الموكل<select class="field" id="ceR">${opt(ROLESL,k.role||'')}</select></label>
  <label>الأولوية<select class="field" id="cePri">${opt(PRI,k.pri||'متوسطة')}</select></label>
  <label class="wide">الخصم<input class="field" id="ceO" value="${e(o.name||'')}" placeholder="اسم الخصم"></label>
  <label class="wide">وكيل الخصم (إن وُجد)<input class="field" id="ceOL" value="${e(o.lawyer&&o.lawyer!=='—'?o.lawyer:'')}"></label>
  <label>رقم الدعوى<input class="field mono" id="ceNo" value="${e(k.no&&k.no!=='قيد التسجيل'?k.no:'')}" placeholder="0000/2026"></label>
  <label>قيمة الدعوى ₪<input class="field" id="ceV" type="number" min="0" value="${e(k.value||0)}"></label>
  <label>تاريخ الفتح<input class="field" id="ceOp" type="date" value="${e(k.opened||'')}"></label>
  <label class="ce-sv"${isDef(k.role)?'':' hidden'}>تاريخ تبلغ لائحة الدعوى<input class="field" id="ceSv" type="date" value="${e(k.served||'')}"><small class="m">منه يُحسب آخر يوم للجواب (30 يوماً من اليوم التالي، م62) وتُنشأ المهلة في القضية تلقائياً</small></label>
  <p class="note wide">صفة الموكل تُبنى عليها كل المذكرات ومهام عقل القضية؛ تأكد منها. تغيير الخصم يستبدل الطرف الأول من الخصوم فقط.</p>
  <button class="btn pri">حفظ التعديلات</button></form></div></div>`;document.getElementById('ceS').focus()};
document.addEventListener('submit',ev=>{const f=ev.target;if(!f||f.id!=='fCaseEdit')return;ev.preventDefault();
 const k=K(f.dataset.k);if(!k||!canW())return;const v=id=>String((document.getElementById(id)||{}).value||'').trim();
 const before={subject:k.subject,type:k.type,court:k.court,role:k.role,no:k.no,value:k.value,pri:k.pri,opened:k.opened,served:k.served};
 k.subject=v('ceS')||k.subject;k.type=v('ceT')||k.type;k.court=v('ceCt');k.role=v('ceR')||k.role;k.pri=v('cePri')||k.pri;k.no=v('ceNo')||'قيد التسجيل';k.value=Number(v('ceV'))||0;if(v('ceOp'))k.opened=v('ceOp');
 if(isDef(k.role))k.served=v('ceSv')||'';syncAnswerDl(k);
 const on=v('ceO'),ol=v('ceOL');
 if(on&&typeof opponents!=='undefined'){let o=opponents.find(x=>x.name===on);if(!o){o='o'+Date.now();opponents.push({id:o,name:on,type:'—',lawyer:ol||'—'});o=opponents[opponents.length-1]}else if(ol)o.lawyer=ol;
  k.opps=[o.id,...(k.opps||[]).filter(x=>x!==o.id).slice(1)]}
 const ch=Object.keys(before).filter(x=>String(before[x]??'')!==String(k[x]??''));
 if(ch.length){k.notes=k.notes||[];k.notes.push({at:(typeof iso==='function'&&typeof TODAY!=='undefined')?iso(TODAY):new Date().toISOString().slice(0,10),text:'تعديل بيانات القضية: '+ch.map(x=>({subject:'الموضوع',type:'النوع',court:'المحكمة',role:'صفة الموكل',no:'رقم الدعوى',value:'القيمة',pri:'الأولوية',opened:'تاريخ الفتح',served:'تاريخ تبلغ لائحة الدعوى'}[x])).join('، '),by:(window.MQ&&MQ.user&&(MQ.user.name||MQ.user.username))||''})}
 if(window.MQ&&MQ.saveState)MQ.saveState();A.close();toast(ch.length||on?'حُفظت بيانات القضية':'لا تغييرات');render()});
/* الزر في مجموعة «أدوات» برأس القضية (case-layout.js يعيد بناء الشريط عند كل رسم) */
const r0=window.render;
function inject(){const k=typeof S!=='undefined'&&S.caseId?K(S.caseId):null;if(!k)return;
 const mk=cls=>{const b=document.createElement('button');b.type='button';b.className=cls;b.dataset.act='csEditCase';b.dataset.v=k.id;b.textContent='✎ تعديل بيانات القضية';return b};
 /* حقيبة الموكل: قائمة «⚙ أدوات» المطوية */
 const dd=[...document.querySelectorAll('.cw-acts .cw-dd')].find(d=>/أدوات/.test((d.querySelector('summary')||{}).textContent||''));
 if(dd){const m=dd.querySelector('.cw-ddm');if(m&&!m.querySelector('[data-act="csEditCase"]'))m.prepend(mk('cw-ddi'));return}
 /* صفحة القضية المستقلة: مجموعة «أدوات» */
 const R=document.querySelector('.cl-acts');if(!R||R.querySelector('[data-act="csEditCase"]'))return;
 const g=[...R.querySelectorAll('.cl-grp')].find(x=>/أدوات/.test((x.querySelector('.cl-lb')||{}).textContent||''))||R;
 const b=mk('btn sm');const lb=g.querySelector('.cl-lb');if(lb)lb.after(b);else g.prepend(b)}
if(typeof r0==='function')window.render=function(){const out=r0.apply(this,arguments);try{inject()}catch(x){}return out};
const mo=new MutationObserver(()=>{try{inject()}catch(x){}});mo.observe(document.body,{childList:true,subtree:true});
})();
