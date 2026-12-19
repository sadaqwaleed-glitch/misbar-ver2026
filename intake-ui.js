/* ── إعادة تصميم تبويب «الدراسة والقرار» (الاستقبال الأولي) بالإفصاح التدريجي ──
   • أربعة أقسام قابلة للطي: بيانات الأطراف، وقائع القضية، المستندات المطلوبة، ملاحظات؛ ثم «الدراسة القانونية والقرار» مطوية.
   • المستندات المطلوبة: قائمة مهام؛ الناقص أولاً، والمكتمل يصير أخضر ✓ وينزل إلى مجموعة مطوية.
   • صندوق وقائع ذكي: نص واحد كبير + «استخراج البيانات من النص» يملأ الحقول (عبر عقل المسبار بعد حجب الأسماء).
   • عمود أيسر ثابت بخطوات سير القضية الإحدى عشرة، وشريط خطوات مصغّر فوق سطر «الآن».
   يحتفظ بالمعرّفات نفسها (fGather, gwFacts…, table.cw-need) فتبقى دوال الحفظ في casework.js كما هي. */
(function(){
'use strict';
if(typeof V==='undefined'||typeof A==='undefined'||!window.MQ_casework)return;
const e=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const NEED_ST={have:['متوفر','ok'],client:['مطلوب من الموكل','warn'],agency:['مطلوب من جهة رسمية','warn'],na:['لا ينطبق','']};
const can=()=>!(window.MQ&&MQ.readOnly);
const UI={open:{parties:false,facts:true,docs:true,notes:false,study:false},adv:false,busy:false};
try{Object.assign(UI.open,JSON.parse(localStorage.getItem('mq_intake_open')||'{}'))}catch(x){}
const keep=()=>{try{localStorage.setItem('mq_intake_open',JSON.stringify(UI.open))}catch(x){}};
try{if(!localStorage.getItem('mq_intake_v2')){UI.open.parties=false;localStorage.setItem('mq_intake_v2','1');keep()}}catch(x){}
const sec=(id,ttl,badge,body,hint)=>`<details class="iu-sec" id="iu_${id}" ${UI.open[id]?'open':''} data-sec="${id}"><summary><span class="iu-t">${ttl}</span>${badge||''}<em>▾</em>${hint?`<small>${hint}</small>`:''}</summary><div class="iu-b">${body}</div></details>`;
const pill=(cls,t)=>`<span class="iu-pill ${cls}">${t}</span>`;
function needRows(k){const g=k.gather||{};const need=Array.isArray(g.need)?g.need:(window.MQ_casework&&MQ_casework.gatherDefaults?MQ_casework.gatherDefaults(k):[]);
 const order=need.map((n,i)=>({n,i})).sort((a,b)=>(a.n.st==='have'||a.n.st==='na'?1:0)-(b.n.st==='have'||b.n.st==='na'?1:0));
 const row=(n,i)=>`<tr class="iu-doc st-${e(n.st)}" data-i="${i}"><td class="iu-dmain"><i class="iu-chk">${n.st==='have'?'✓':n.st==='na'?'–':''}</i><input class="field" data-f="t" value="${e(n.t)}" placeholder="اسم المستند"><select class="field" data-f="st">${Object.entries(NEED_ST).map(([v,[t]])=>`<option value="${v}" ${n.st===v?'selected':''}>${t}</option>`).join('')}</select><button type="button" class="btn sm iu-more" data-act="iuMore" title="المصدر والملاحظة">⋯</button><button type="button" class="btn sm" data-act="cwNeedDel" data-v="${i}" title="حذف">×</button></td><td class="iu-dext"><input class="field" data-f="src" value="${e(n.src||'')}" placeholder="من يوفّره / الجهة"><input class="field" data-f="note" value="${e(n.note||'')}" placeholder="ملاحظة"></td></tr>`;
 /* الترتيب في DOM هو ترتيب readNeed: الناقص أولاً ثم المكتمل؛ وفهارس الحذف تتبع هذا الترتيب */
 let idx=0;const miss=order.filter(x=>!(x.n.st==='have'||x.n.st==='na')).map(x=>row(x.n,idx++)).join(''),done=order.filter(x=>x.n.st==='have'||x.n.st==='na').map(x=>row(x.n,idx++)).join('');
 return {miss,done,nMiss:order.filter(x=>x.n.st==='client'||x.n.st==='agency').length,nDone:order.filter(x=>x.n.st==='have').length,total:need.length}}
function view(k){const g=k.gather||{},c=(typeof C==='function'&&C(k.client))||{},o=(typeof O==='function'&&(k.opps||[]).length&&O(k.opps[0]))||{},ct=(typeof CT==='function'&&CT(k.court))||{};
 const ds=(window.docs||[]).filter(d=>d.k===k.id),nr=needRows(k);
 const parties=`<div class="iu-grid3">
  <div class="iu-card"><small>الموكل</small><b>${e(c.name||'—')}</b><span class="m">${e(k.role||'بلا صفة')}${c.phone?' · '+e(c.phone):''}</span></div>
  <div class="iu-card"><small>الخصم</small><b>${e(o.name||'—')}</b><span class="m">${o.lawyer&&o.lawyer!=='—'?'وكيله: '+e(o.lawyer):'لا وكيل مسجّل'}</span></div>
  <div class="iu-card"><small>المحكمة والنوع</small><b>${e(ct.name||'—')}</b><span class="m">${e(k.type||'')}${k.no&&k.no!=='قيد التسجيل'?' · '+e(k.no):''}</span></div></div>
  <div class="iu-row"><button type="button" class="btn sm" data-act="csEditCase" data-v="${e(k.id)}">✎ تعديل الأطراف والصفة</button><small class="m">صفة الموكل تُبنى عليها كل المذكرات.</small></div>`;
 const facts=`<form class="form iu-form iu-facts" id="fGather">
  <div class="iu-2col">
   <label class="iu-main iu-big"><span class="iu-lt">نص الشكوى أو رواية الموكل كما هي</span><textarea class="field" id="gwRaw" data-voice rows="${g.raw?18:14}" placeholder="الصق نص الشكوى أو اكتب ما رواه الموكل بحرية: ماذا حدث؟ متى وأين؟ من الأطراف؟ ما المطلوب؟ والمستندات التي بيده…">${e(g.raw||'')}</textarea></label>
   <div class="iu-det">
    <div class="iu-dh"><b>الحقول المفصّلة</b><small>${[g.facts,g.claim,g.parties,g.timeline].filter(Boolean).length} من 4 معبّأة</small></div>
    <label><span class="iu-lt">ملخص الوقائع</span><textarea class="field" id="gwFacts" rows="5">${e(g.facts||'')}</textarea></label>
    <label><span class="iu-lt">المطلوب / طلبات الموكل</span><textarea class="field" id="gwClaim" rows="3">${e(g.claim||'')}</textarea></label>
    <label><span class="iu-lt">الأطراف والشهود</span><textarea class="field" id="gwParties" rows="3" placeholder="كل طرف أو شاهد في سطر">${e(g.parties||'')}</textarea></label>
    <label><span class="iu-lt">التسلسل الزمني</span><textarea class="field" id="gwTimeline" rows="4" placeholder="التاريخ — الحدث">${e(g.timeline||'')}</textarea></label>
   </div>
  </div>
  <textarea id="gwNotes" hidden>${e(g.notes||'')}</textarea>
  <div class="iu-bar"><button type="button" class="btn iu-bigbtn" data-act="iuExtract" ${UI.busy||!can()?'disabled':''}>${UI.busy?'⟳ جارٍ الاستخراج…':'استخراج البيانات من النص'}</button><button class="btn pri iu-bigbtn" ${can()?'':'disabled'}>💾 حفظ المعلومات</button><span class="m">${g.updated?'آخر حفظ '+e(String(g.updated).slice(0,10)):'لم تُحفظ بعد'} · الاستخراج يحجب الأسماء ويملأ الحقول والمستندات؛ راجعها ثم احفظ.</span></div></form>`;
 const docsB=`<div class="iu-docs"><table class="cw-need iu-need"><tbody>${nr.miss||'<tr class="iu-empty"><td>لا مستندات ناقصة 🎉</td></tr>'}</tbody></table>
  ${nr.done?`<details class="iu-done"><summary>✓ مكتمل أو لا ينطبق (${nr.nDone}${nr.total-nr.nMiss-nr.nDone?' + '+(nr.total-nr.nMiss-nr.nDone):''})</summary><table class="cw-need iu-need"><tbody>${nr.done}</tbody></table></details>`:''}
  <div class="iu-row"><button type="button" class="btn sm" data-act="cwNeedAdd" data-v="${e(k.id)}">+ مستند مطلوب</button><button type="button" class="btn sm" data-act="cwNeedSave" data-v="${e(k.id)}" ${can()?'':'disabled'}>حفظ القائمة</button>${nr.nMiss?`<button type="button" class="btn sm gold" data-act="cwAskClient" data-v="${e(k.id)}">طلب الناقص من الموكل (${nr.nMiss})</button>`:''}<button type="button" class="btn sm" data-act="hubTab" data-v="docs">رفع مستند إلى الملف</button></div>
  ${ds.length?`<div class="iu-files"><small>مستندات الملف (${ds.length})</small>${ds.map(d=>`<span class="iu-file">📄 ${e(d.title)}</span>`).join('')}</div>`:''}</div>`;
 const notes=`<label class="wide">ملاحظات المقابلة الأولى<textarea class="field" id="gwNotesV" rows="4" placeholder="ملاحظات حرة: انطباعك عن الموكل، الاستعجال، ما يحتاج تحققاً…">${e(g.notes||'')}</textarea></label><div class="iu-row"><button type="button" class="btn sm" data-act="iuNotesSave" ${can()?'':'disabled'}>حفظ الملاحظات</button></div>`;
 const full=MQ_casework.studyTab(k),gh=MQ_casework.gatherTab(k),study=full.slice(gh.length);
 return `<div class="iu-wrap">
  ${sec('parties','بيانات الأطراف',pill(k.role?'ok':'warn',k.role||'الصفة ناقصة'),parties,e((c.name||'')+(o.name?' ضد '+o.name:'')))}
  ${sec('facts','وقائع القضية',pill(g.facts||g.raw?'ok':'warn',g.facts||g.raw?'موثّقة':'لم تُوثَّق'),facts,'نص واحد + استخراج ذكي')}
  ${sec('docs','المستندات المطلوبة',pill(nr.nMiss?'bad':'ok',nr.nMiss?nr.nMiss+' ناقص':'مكتملة'),docsB,'الناقص أولاً')}
  ${sec('notes','ملاحظات',g.notes?pill('ok','توجد ملاحظات'):'',notes)}
  ${sec('study','الدراسة القانونية والقرار',(k.study&&k.study.rec)?pill('ok','قرار مسجّل'):pill('','بعد اكتمال الوقائع'),`<div class="iu-study">${study}</div>`)}
 </div>`}
/* تبديل التبويب */
{const ct=window.caseTab;if(typeof ct==='function')window.caseTab=k=>S.caseTab==='gather'||S.caseTab==='study'?view(k):ct(k)}
document.addEventListener('toggle',ev=>{const d=ev.target;if(!d||!d.classList)return;if(d.classList.contains('iu-sec')){UI.open[d.dataset.sec]=d.open;keep()}if(d.classList.contains('iu-adv'))UI.adv=d.open},true);
document.addEventListener('input',ev=>{const t=ev.target;if(!t)return;const k=typeof K==='function'&&S.caseId?K(S.caseId):null;if(!k)return;
 if(t.id==='gwRaw'){k.gather={...(k.gather||{}),raw:t.value}}
 if(t.id==='gwNotesV'){const h=document.getElementById('gwNotes');if(h)h.value=t.value}});
A.iuMore=(v,el)=>{const tr=el&&el.closest('tr');if(tr)tr.classList.toggle('show')};
A.iuNotesSave=()=>{const k=K(S.caseId);if(!k||!can())return;const v=(document.getElementById('gwNotesV')||{}).value||'';k.gather={...(k.gather||{}),notes:v.trim(),updated:iso(TODAY)};if(window.MQ&&MQ.saveState)MQ.saveState();toast('حُفظت الملاحظات')};
/* الاستخراج الذكي: نص واحد ← الحقول وقائمة المستندات */
A.iuExtract=async()=>{const k=K(S.caseId);if(!k||UI.busy)return;const raw=((document.getElementById('gwRaw')||{}).value||'').trim();if(raw.length<40)return toast('اكتب أو الصق نص الشكوى أولاً (40 حرفاً على الأقل)');
 const c=(typeof C==='function'&&C(k.client))||{},names=[c.name,...(k.opps||[]).map(o=>typeof O==='function'?(O(o)||{}).name:'')].filter(Boolean);
 let red;if(window.MQ_piiAsk){red=await window.MQ_piiAsk({task:'deep',question:'',facts:raw,parties:names.join('\n')});if(red===null)return}
 UI.busy=true;k.gather={...(k.gather||{}),raw};render();
 try{const r=await fetch('/api/admin/misbar/extract',{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json'},body:JSON.stringify({doc_type:'intake',text:raw,parties:names.join('\n'),redact:red,consent:true})});
  if(r.status===401){location.replace('/login.html');return}const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'تعذّر الاستخراج');
  const g=k.gather,put=(cur,val)=>val&&!String(cur||'').trim()?val:cur;let n=0;
  const before=JSON.stringify([g.facts,g.claim,g.parties,g.timeline]);
  g.facts=put(g.facts,j.facts);g.claim=put(g.claim,j.claim);g.parties=put(g.parties,(j.parties||[]).join('\n'));g.timeline=put(g.timeline,(j.timeline||[]).map(x=>(x.date?x.date+' — ':'')+x.event).join('\n'));
  if(j.notes&&!String(g.notes||'').trim())g.notes=j.notes;
  n+=JSON.stringify([g.facts,g.claim,g.parties,g.timeline])!==before?1:0;
  /* المستندات المذكورة في النص تُضاف إلى قائمة المطلوب إن لم تكن فيها */
  const need=Array.isArray(g.need)?g.need:MQ_casework.gatherDefaults(k);const have=new Set(need.map(x=>x.t.replace(/\s+/g,' ').trim()));let nd=0;
  for(const t of (j.documents||[])){const tt=String(t).replace(/\s+/g,' ').trim();if(tt&&![...have].some(h=>h.includes(tt)||tt.includes(h))){need.push({id:'n'+Date.now().toString(36)+nd,t:tt,st:'client',src:'ذُكر في نص الشكوى',note:''});have.add(tt);nd++}}
  g.need=need;UI.adv=true;UI.open.facts=true;if(nd)UI.open.docs=true;keep();
  if(window.MQ&&MQ.saveState)MQ.saveState();toast((j.found?'استُخرج '+j.found+' بياناً':'لم يُعثر على بيانات جديدة')+(nd?' وأُضيف '+nd+' مستند إلى المطلوب':'')+' — راجع ثم احفظ');
 }catch(x){const m=String((x&&x.message)||'');console.warn('iuExtract',x);toast('تعذّر استخراج البيانات، يرجى المحاولة مرة أخرى أو التعبئة اليدوية'+(m&&!/غير موجود|Failed to fetch|NetworkError|JSON|تعذّر الاستخراج/i.test(m)?' — '+m:''))}
 UI.busy=false;render()};
/* ── العمود الأيسر الثابت: سير القضية، والشريط المصغّر فوق «الآن» ── */
function rail(){document.querySelectorAll('.iu-rail,.iu-mini').forEach(x=>x.remove());if(S.view!=='case'||!window.MQ_steps||!S.caseId)return;const k=K(S.caseId);if(!k)return;
 const ss=MQ_steps.steps(k),cur=ss.findIndex(x=>!x.done),done=ss.filter(x=>x.done).length;
 const li=(x,i)=>{const st=x.done?'done':i===cur?'cur':'lock';return `<li class="${st}">${st==='lock'?`<span title="${e(x.d)}">`:`<button type="button" data-act="csGo" data-v="${e(k.id+'|'+x.id)}" title="${e(x.d)}">`}<i>${x.done?'✓':x.n}</i><span class="iu-rl">${e(x.t)}</span>${st==='lock'?'</span>':'</button>'}</li>`};
 const r=document.createElement('aside');r.className='iu-rail';r.innerHTML=`<div class="iu-rh"><b>سير القضية</b><small>${done} من ${ss.length}</small></div><div class="iu-rp"><i style="width:${Math.round(done/ss.length*100)}%"></i></div><ol>${ss.map(li).join('')}</ol>`;document.body.appendChild(r);
 const now=document.querySelector('.cw-now');if(now&&!document.querySelector('.iu-mini')){const m=document.createElement('div');m.className='iu-mini';m.innerHTML=ss.map((x,i)=>`<button type="button" class="${x.done?'done':i===cur?'cur':'lock'}" ${x.done||i===cur?`data-act="csGo" data-v="${e(k.id+'|'+x.id)}"`:'disabled'} title="${e(x.n+' · '+x.t)}"><i></i></button>`).join('');now.before(m)}}
const r0=window.render;if(typeof r0==='function')window.render=function(){const out=r0.apply(this,arguments);try{rail()}catch(x){}return out};
const css=document.createElement('style');css.textContent=`
.iu-wrap{display:grid;gap:14px;max-width:1100px}
.iu-sec{background:#fff;border:1px solid rgba(27,34,51,.08);border-radius:18px;box-shadow:0 6px 24px rgba(60,50,20,.06);overflow:hidden}
.iu-sec>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:10px;padding:16px 20px;font-weight:800;font-size:16px}.iu-sec>summary::-webkit-details-marker{display:none}
.iu-sec>summary em{margin-inline-start:auto;font-style:normal;color:#9aa3b5;transition:transform .25s}.iu-sec[open]>summary em{transform:rotate(180deg)}.iu-sec>summary small{color:#8a93a6;font-weight:500;font-size:12.5px}
.iu-b{padding:4px 20px 20px;border-top:1px dashed rgba(27,34,51,.08)}
.iu-pill{font-size:12px;font-weight:700;border-radius:999px;padding:3px 10px;background:#eef0f4;color:#5f6b82}.iu-pill.ok{background:#E7F6EC;color:#1E7A3C}.iu-pill.warn{background:#FFF4D6;color:#8A5B00}.iu-pill.bad{background:#FDE8E8;color:#B42318}
.iu-grid3{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin:12px 0}.iu-card{display:grid;gap:3px;padding:14px 16px;border-radius:14px;background:#F9FAFB;border:1px solid rgba(27,34,51,.07)}.iu-card small{color:#8a93a6;font-size:12px}.iu-card b{font-size:16px}
.iu-row{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:12px}
.iu-form{display:grid;gap:12px}.iu-big textarea{font-size:15px;line-height:1.8;padding:14px}
.iu-adv{border:1px solid rgba(27,34,51,.08);border-radius:14px;padding:4px 14px;background:#F9FAFB}.iu-adv>summary{cursor:pointer;padding:10px 0;font-weight:700}.iu-adv>summary small{color:#8a93a6;font-weight:500;margin-inline-start:8px}.iu-adv .wide{display:block;margin:0 0 10px}
.iu-need{width:100%;border-collapse:collapse}.iu-need tbody{display:grid;gap:8px}.iu-need tr{display:grid;grid-template-columns:1fr;border:1px solid rgba(27,34,51,.08);border-radius:14px;padding:10px 12px;background:#fff;transition:background .3s,border-color .3s}
.iu-need tr.st-client,.iu-need tr.st-agency{border-inline-start:4px solid #E3B341}.iu-need tr.st-have{border-inline-start:4px solid #2FB36B;background:#F3FBF5}.iu-need tr.st-na{opacity:.6}
.iu-need td{display:block;padding:0}.iu-dmain{display:grid;grid-template-columns:28px 1fr 190px auto auto;gap:8px;align-items:center}.iu-chk{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-weight:800;background:#EEF0F4;color:#8a93a6}.st-have .iu-chk{background:#2FB36B;color:#fff}
.iu-dext{display:none;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}.iu-need tr.show .iu-dext{display:grid}.iu-empty td{color:#1E7A3C;font-weight:700;text-align:center;padding:10px}
.iu-done{margin-top:10px}.iu-done>summary{cursor:pointer;color:#1E7A3C;font-weight:700;padding:6px 0}.iu-files{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:12px}.iu-file{font-size:12.5px;background:#F9FAFB;border:1px solid rgba(27,34,51,.08);border-radius:999px;padding:3px 10px}
.iu-study .grid2{grid-template-columns:1fr}.iu-study .panel{box-shadow:none;border:1px solid rgba(27,34,51,.08)}
.iu-mini{display:flex;gap:4px;align-items:center;margin:0 0 8px;padding:6px 10px;border-radius:999px;background:#fff;border:1px solid rgba(27,34,51,.08);width:max-content;max-width:100%}
.iu-mini button{width:18px;height:18px;border:0;background:none;padding:0;cursor:pointer;position:relative;display:grid;place-items:center}.iu-mini button i{width:10px;height:10px;border-radius:50%;background:#D7DBE3;display:block}.iu-mini button.done i{background:#2FB36B}.iu-mini button.cur i{width:14px;height:14px;background:#C9A24A;box-shadow:0 0 0 4px rgba(201,162,74,.25)}.iu-mini button:not(:last-child)::after{content:"";position:absolute;inset-inline-start:100%;top:50%;width:4px;height:2px;background:#D7DBE3}.iu-mini button.done::after{background:#2FB36B}
.iu-rail{position:fixed;left:18px;top:96px;width:236px;max-height:calc(100vh - 120px);overflow:auto;z-index:30;background:#fff;border:1px solid rgba(27,34,51,.08);border-radius:18px;box-shadow:0 14px 40px rgba(60,50,20,.12);padding:14px;direction:rtl}
.iu-rh{display:flex;justify-content:space-between;align-items:center;margin-bottom:6px}.iu-rh b{font-size:15px}.iu-rh small{color:#8a93a6}.iu-rp{height:6px;border-radius:999px;background:#EEF0F4;margin-bottom:10px;overflow:hidden}.iu-rp i{display:block;height:100%;background:linear-gradient(90deg,#C9A24A,#E9CF86)}
.iu-rail ol{list-style:none;margin:0;padding:0;display:grid;gap:4px}.iu-rail li>*{display:flex;align-items:center;gap:9px;width:100%;text-align:right;border:0;background:none;padding:7px 8px;border-radius:10px;font:inherit;font-size:13px;color:#5f6b82;cursor:pointer}
.iu-rail li>span{cursor:default;opacity:.55}.iu-rail li i{width:22px;height:22px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:11px;font-weight:800;background:#EEF0F4;flex:none}
.iu-rail li.done>*{color:#1E7A3C}.iu-rail li.done i{background:#2FB36B;color:#fff}.iu-rail li.cur>*{color:#1B2233;background:#FFF8E6;font-weight:800}.iu-rail li.cur i{background:#C9A24A;color:#1b1406}.iu-rail li button:hover{background:#F3F4F6}
@media(max-width:1500px){.iu-rail{display:none}}@media(max-width:700px){.iu-dmain{grid-template-columns:28px 1fr}.iu-dmain select,.iu-dmain .iu-more{grid-column:2}}`;document.head.appendChild(css);
})();
