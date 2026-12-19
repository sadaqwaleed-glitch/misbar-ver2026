/* ── المِسْبار داخل القضية: «عقل القضية» ──
   تبويب في ملف كل قضية يربط المسبار بالقضية بمعرّفها:
   - قراءة مستندات القضية محلياً (PDF وWord والصور بالتعرف على النص العربي) دون إنترنت؛ لا يخرج الملف من المكتب.
   - فحص القضية · ميزان الحجج · الخطوة التالية · تحضير الجلسة: بعد تفعيل الإرسال لهذه القضية فقط،
     ويُرسل ما يلزم من مقاطع بعد إخفاء أرقام الهويات والحسابات والهواتف والبريد.
   - كل نتيجة سجل بسلسلة الثقة (الواقعة ← البينة ← النص ← الاستنتاج ← المخاطر ← الرد ← قرار طاقم العمل). */
(function(){
'use strict';
if(typeof V==='undefined')return;
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MK='<img src="misbar-emblem.webp" alt="" class="mbc-mk">';
const SUBS=[['next','الخطوة التالية'],['strategy','خطة الدفاع الاستراتيجية'],['facts','خريطة الوقائع'],['brain','الثغرات والتعارضات'],['mizan','ميزان الحجج'],['rebut','الرد على لائحة الخصم'],['judgment','تشريح الحكم'],['hearing','تحضير ذكي للجلسة'],['draft','الصياغة'],['client','رسالة للموكل'],['docs','المستندات المقروءة'],['log','سجل الإرسال']];
const HINT={strategy:'شريك أول يرسم استراتيجية الدفاع من الملف كله: موقف الموكل، كيف نستغل كل ثغرة لصالحه، خطة العمل العاجلة لهذا الأسبوع، أقوى حجة للخصم والرد عليها، وسيناريوهات النتيجة ومتى نفاوض. تُعرض الخطة في نافذة منسقة وتُحفظ في المستندات.',judgment:'يشرّح حكماً كاملاً: خلاصته، والوقائع التي أثبتها، والمسائل التي فصل فيها وتسبيبها، والنصوص التي استند إليها، والمبدأ المستخلص، ثم يقارنه بقضية الموكل: ما يصلح للاستشهاد به وما يميّزه عنها. كل اقتباس يُطابَق حرفياً على نص الحكم، وما لم يُطابَق يُعلَّم.',facts:'يرتّب وقائع القضية زمنياً، ويبيّن لكل واقعة: مثبتة بمستند، أم ادعاء بلا دليل، أم متنازع عليها، ويكشف التناقضات وما يلزم جمعه.',
 next:'يفحص: هل يوجد إجراء عاجل؟ ما آخر إجراء مثبت؟ ماذا طلبت المحكمة؟ هل الملف جاهز؟ ثم يقترح الإجراء وسببه والمسؤول.',
 brain:'الاختصاص والصفة والمصلحة والتمثيل والتبليغات والمدد وشروط القبول، والتعارض بين الأقوال والمستندات، والبينات الناقصة.',
 mizan:'ثلاث قراءات مستقلة لكل مسألة: ما يؤيد الموكل، وما قد يدفع به الخصم مع الرد، والفجوات المحايدة.',
 rebut:'ارفع لائحة الخصم كما وصلتك (صورة ممسوحة أو ملف ثابت التنسيق أو مستند وورد)، فيقرؤها المسبار على جهازك ثم يُعدّ الرد على كل بند وكل مطلب فيها، مسنداً إلى القوانين الفلسطينية وقرارات المحاكم.',
 client:'يكتب المسبار رسالة قصيرة بلغة بسيطة للموكل عن مستجدات قضيته وما المطلوب منه؛ تراجعها وتعدّلها، ثم ترسلها عبر بوابة الموكل.',
 draft:'يكتب المسبار الورقة كاملة من عقل القضية: الوقائع وبيناتها، وردود ميزان الحجج، والنصوص والأحكام من القاعدة؛ وما لا يعرفه يتركه بين معقوفين [..] لتكمله.',
 hearing:'ورقة جاهزة: ما جرى سابقاً، المطلوب، المستندات، الردود الممكنة، أسئلة الشهود، نقاط المرافعة.'};
/* «تعديل»: لكل ملاحظة تكشف خطأً أو نقصاً — تصحيح مباشر في ملف القضية مع سجل لما عُدّل */
const FIXABLE=['gap','contradiction','missing_evidence','deadline','procedure','next_step','con','neutral'];
const FIXF={subject:'الموضوع',type:'نوع القضية',role:'صفة الموكل',stage:'المرحلة',status:'الحالة',no:'رقم القضية'};
const FIXI='<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';
const URG={high:['عاجل','u-h'],medium:['متوسط','u-m'],low:['عادي','u-l']};
const STAT={proposed:['مقترح — بانتظار المراجعة','s-p'],approved:['معتمد','s-a'],rejected:['مرفوض','s-r'],fixed:['عُدّل — عولج الخطأ','s-f']};
const VIA={pdf:'نص PDF',ocr:'تعرّف على النص',docx:'Word',txt:'نص',local:'محلي',manual:'يدوي',draft:'مسودة في التطبيق'};
const ST={k:null,data:null,err:'',busy:'',sub:'next',rd:{},note:{},ff:'',added:{},stage:'',dtype:''};
const DICON={claim:'⚖️',answer:'🛡️',appeal:'📜',evidence_list:'📋',evidence_request:'📑',reply:'↩️',exec_request:'📨',exec_jail:'🔒',exec_seize:'📌',exec_objection:'✋',exec_petition:'📝',exec_appeal:'📜',exec_release:'🔓',exec_stay:'⏸️',notice:'📯',expert_request:'🔬',expert_objection:'🧾',cassation:'🏛️',closing:'🎤',amend_claim:'✏️',add_party:'➕',intervene:'🙋',dismiss_pre:'🚫',reopen_pleading:'🔓',criminal_appeal:'⚖️',sharia_appeal:'🕌'};
const DDESC={appeal:'أسباب الاستئناف، الميعاد، فسخ الحكم أو تعديله',claim:'الأطراف، الوقائع المسندة، الأسانيد، الطلبات',answer:'الدفوع الشكلية، الرد بنداً بنداً، الطلبات',evidence_list:'البينات الخطية والشهود والخبرة، كل بينة بواقعتها',evidence_request:'بيان ما قُدّم وما تبقى، أو إلزام الخصم بحصر بيناته',reply:'كل دفع للخصم ورده المسند',exec_request:'السند التنفيذي، المطلوب تنفيذه، إخطار المدين',exec_jail:'الإخطار، عدم التسوية أو الإخلال بها، طلب الحبس',exec_seize:'عقار، مركبة، منقول، أو مال لدى الغير',exec_objection:'إنكار الدين، أو منازعة في الإجراء ووقفه',exec_petition:'تسوية وتقسيط، استرداد أمر حبس، رفع حجز أو منع سفر',exec_appeal:'قرار رئيس أو قاضي التنفيذ: القرار المستأنف، أسباب الاستئناف، الطلبات',exec_release:'المال المحجوز، سبب الفك، ما يبقى محجوزاً',exec_stay:'الإجراء المطلوب وقفه، سببه، الضرر',notice:'بواسطة كاتب العدل: الوقائع، المطلوب، المهلة',expert_request:'المسألة الفنية، سبب اللزوم، مهمة الخبير',expert_objection:'أوجه الاعتراض الشكلية والموضوعية، الطلبات',cassation:'الحكم المطعون فيه، أسباب قانونية، الطلبات',closing:'الوقائع الثابتة ببيناتها، مناقشة بينات الخصم، الطلبات',amend_claim:'التعديل المطلوب، الظرف الطارئ، اللائحة بعد التعديل',add_party:'المراد إدخاله، صلته بالنزاع، الطلبات في مواجهته',intervene:'نوع التدخل، مصلحة طالبه، الطلبات',dismiss_pre:'أسباب عدم القبول قبل الأساس، الطلبات',reopen_pleading:'الأسباب الجدية والضرورية، المستندات الجديدة، الطلبات',criminal_appeal:'الحكم المستأنف، أسباب الاستئناف، البراءة أو تعديل العقوبة',sharia_appeal:'إلى محكمة الاستئناف الشرعية: الحكم المستأنف، الأسباب، الطلبات'};
const THINK=['يقرأ ملف القضية…','يستخرج الوقائع والتواريخ…','يطابق كل واقعة ببينتها…','يبحث في التشريعات والأحكام…','يختبر حجج الخصم…','يكشف التناقضات والثغرات…','يصوغ النتيجة بسندها…'];let thinkT=null;
const extOf=f=>{const x=String(f||'').split('?')[0].split('.').pop().toLowerCase();return x==='jpeg'?'jpg':x};
const READABLE=['pdf','png','jpg','webp','gif','txt','docx'];

async function api(a,body){
 const r=body?await fetch('/api/admin/misbar/case/'+a,{method:'POST',headers:{'content-type':'application/json'},credentials:'same-origin',body:JSON.stringify({k:ST.k,...body})})
  :await fetch('/api/admin/misbar/case/get?k='+encodeURIComponent(ST.k),{credentials:'same-origin'});
 const j=await r.json().catch(()=>({}));if(!r.ok){const er=new Error(j.error||'تعذّر الطلب ('+r.status+')');er.j=j;throw er}return j}
let caseEpoch=0,loadSeq=0;
function switchBrainCase(id){if(String(ST.k)===String(id))return;caseEpoch++;loadSeq++;clearInterval(thinkT);ST.k=id;ST.data=null;ST.err='';ST.busy='';ST.note={};ST.rd={};ST.ff='';ST.dtype='';ST.added={};ST.stage='';if(document.querySelector('.mbc-plan-modal')){const m=document.getElementById('modal');if(m)m.innerHTML='';}}
async function load(id){switchBrainCase(id);const epoch=caseEpoch,seq=++loadSeq;ST.data=null;ST.err='';paint();try{const r=await api('get');if(epoch!==caseEpoch||seq!==loadSeq)return;ST.data=r}catch(x){if(epoch!==caseEpoch||seq!==loadSeq)return;ST.err=x.message}paint()}
function paint(){const b=document.getElementById('mbcBox');if(b)b.innerHTML=html()}

window.MQ_caseMisbar=k=>{if(String(ST.k)!==String(k.id)){switchBrainCase(k.id);const epoch=caseEpoch;setTimeout(()=>{if(epoch===caseEpoch&&String(ST.k)===String(k.id))load(k.id)});}return `<div id="mbcBox" class="mbc">${html()}</div>`};
const ct0=window.caseTab;
if(typeof ct0==='function')window.caseTab=k=>S.caseTab==='misbar'?((window.DOCREG&&DOCREG.nowCard)?DOCREG.nowCard(k):'')+MQ_caseMisbar(k):ct0(k);

/* ── العرض ── */
function html(){
 if(ST.err)return `<div class="mbc-card"><p class="mbc-err">${e(ST.err)}</p><button class="btn sm" data-act="mbcReload">إعادة المحاولة</button></div>`;
 const d=ST.data;if(!d)return '<div class="mbc-card"><p class="m">جارٍ تحميل عقل القضية…</p></div>';
 const cnt=t=>d.findings.filter(f=>f.task===t&&f.status==='proposed').length;
 const unread=d.docs.filter(x=>!x.hasText).length;
 return `${head(d)}${conflictBar(d)}${chg(d)}${now(d)}
 <nav class="mbc-subs" role="tablist">${SUBS.map(([id,lb])=>{const n=id==='docs'?unread:id==='log'?0:cnt(id);return `<button type="button" class="${ST.sub===id?'on':''}" data-act="mbcSub" data-v="${id}">${lb}${n?`<i>${n}</i>`:''}</button>`}).join('')}</nav>
 <div class="mbc-body">${ST.sub==='docs'?docsView(d):ST.sub==='log'?logView(d):taskView(d,ST.sub)}</div>`}

/* تعارض الصفة الإجرائية: تنبيه أحمر مع تصحيح الصفة في بيانات القضية مباشرة */
const ROLE_OPTS=['مدعي','مدعى عليه','مستأنف','مستأنف ضده','مشتكي','مشتكى عليه','متهم','طالب تنفيذ','منفذ ضده'];
function conflictBar(d){const c=d.conflict;if(!c)return '';const k=typeof K==='function'?K(ST.k):null,cur=String((k&&k.role)||c.role||'');
 const opts=[...new Set([cur,...ROLE_OPTS,...(typeof cases!=='undefined'?cases.map(x=>x.role):[])].filter(Boolean))].map(v=>`<option value="${e(v)}" ${v===cur?'selected':''}>${e(v)}</option>`).join('');
 return `<section class="mbc-conflict" role="alert"><div><b>⛔ ${e(c.message)}</b><ul>${c.items.map(x=>`<li>${e(x)}</li>`).join('')}</ul><small>لن تُرسل «خطة الدفاع الاستراتيجية» إلى عقل المسبار قبل التصحيح؛ وبقية المهام تعمل مع هذا التنبيه.</small></div>
 ${d.canWrite?`<div class="mbc-cfix"><label>صفة الموكل الصحيحة<select class="field" id="mbcRoleSel">${opts}</select></label><button type="button" class="btn pri sm" data-act="mbcRoleFix">تصحيح في بيانات القضية</button></div>`:''}</section>`}
A.mbcRoleFix=()=>{const sel=document.getElementById('mbcRoleSel'),k=typeof K==='function'?K(ST.k):null;if(!sel||!k)return toast('تعذّر فتح القضية');const v=sel.value.trim();if(!v)return;
 if(v===String(k.role||''))return toast('هذه هي الصفة الحالية؛ إن كانت صحيحة فصحّح المهلة أو الإجراء المتعارض من «المواعيد» أو «مسار التقاضي»');
 k.role=v;if(window.MQ&&MQ.saveState)MQ.saveState();toast('صُحّحت صفة الموكل إلى «'+v+'»');persist()};
function head(d){return `<section class="mbc-head" style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap">
 <div class="mbc-ttl">${MK}<div><b>المِسْبار · عقل القضية</b><small>يحلل ويقترح ويكشف النواقص؛ الاعتماد لطاقم العمل على القضية.</small></div></div></section>`}

/* ما تغيّر في القضية منذ آخر تحليل */
function chg(d){if(!(d.changes||[]).length)return '';
 return `<section class="mbc-chg"><div><b>🔄 تغيّر في القضية منذ آخر تحليل${d.snapAt?' ('+e(String(d.snapAt).slice(0,10))+')':''}</b><ul>${d.changes.map(x=>`<li>${e(x)}</li>`).join('')}</ul></div>${d.canWrite?`<button type="button" class="btn pri mbc-go" data-act="mbcRefresh" ${ST.busy?'disabled':''}>${MK}<span>تحديث عقل القضية</span></button>`:''}</section>`}
/* «المسبار يوصي الآن»: آخر خطوة تالية معتمدة أو مقترحة */
function now(d){const f=d.findings.filter(x=>x.kind==='next_step'&&x.status!=='rejected'&&x.status!=='fixed'&&!isIg(x)).sort((a,b)=>(a.status==='approved'?-1:0)-(b.status==='approved'?-1:0)||String(b.at).localeCompare(String(a.at)))[0];
 if(!f)return `<section class="mbc-now empty">${MK}<span>لم يحدد المسبار الخطوة التالية بعد. ${d.enabled?'شغّل «الخطوة التالية».':'فعّل التحليل لهذه القضية ثم شغّل «الخطوة التالية».'}</span></section>`;
 const u=URG[f.urgency]||URG.medium,s=STAT[f.status]||STAT.proposed;
 return `<section class="mbc-now">${MK}<div><small>المسبار يوصي الآن</small><b>${nd(f.title)}</b><p>${nd(f.reply||f.conclusion||'')}</p>
  <div class="mbc-tags"><span class="mbc-u ${u[1]}">${u[0]}</span>${f.due?`<span>الموعد: ${e(f.due)} (بعد التحقق)</span>`:''}${f.owner?`<span>المسؤول: ${e(f.owner)}</span>`:''}<span class="mbc-s ${s[1]}">${s[0]}</span></div></div>
  ${f.status==='proposed'?`<button type="button" class="btn sm gold" data-act="mbcSub" data-v="next">مراجعة</button>`:''}${d.canWrite?`<div class="mbc-nowa"><button type="button" class="btn sm pri" data-act="mbcDone" data-v="${e(f.id)}" title="أُنجزت؛ احذفها من القائمة">✓ تمّت</button><button type="button" class="btn sm" data-act="mbcTask" data-v="${e(f.id)}">＋ كمهمة</button></div>`:''}</section>`}

function runBox(d,t){
 const weakN=d.docs.filter(x=>x.hasText&&x.quality&&x.quality.weak).length,used=d.docs.filter(x=>x.hasText).length-weakN,unread=d.docs.filter(x=>!x.hasText&&x.file&&READABLE.includes(extOf(x.file))).length;
 if(ST.busy===t)return `<div class="mbc-think" role="status" aria-live="polite"><div class="mbc-orb">${MK}<i></i><i></i><i></i></div><div><b>عقل المسبار يعمل</b><span id="mbcStage">${e(ST.stage||THINK[0])}</span><small style="display:block;opacity:.75;margin-top:4px">قد يستغرق حتى ثلاث دقائق. لا تغيّر التبويب ولا تضغط الزر مرة ثانية.</small></div></div>`;
 return `<div class="mbc-run"><p>${e(HINT[t])}</p>
  <details class="mbc-opt"${ST.note[t]?' open':''}><summary>توجيه للمسبار (اختياري)</summary><textarea class="field" id="mbcNote" data-voice="nofile" rows="2" maxlength="${t==='strategy'?20000:600}" placeholder="${t==='strategy'?'أضف توجيهاً أو وقائع تحتاج إلى بحث؛ الأصل هو الوقائع المسجلة في ملف القضية':'مثلاً: ركّز على التبليغات، أو على شهادة الشاهد الثاني'}">${e(ST.note[t]||'')}</textarea></details>
  ${['strategy','mizan'].includes(t)&&d.hujja?'<div class="mbc-opt"><small>اختيار المزود تلقائياً</small></div>':''}
  ${emptyWarn(d)}<div class="mbc-rowb"><small>${unread?`سيقرأ أولاً ${unread} مستنداً لم يُقرأ بعد (على هذا الجهاز)، ثم `:''}${used+unread?`يرسل ملف القضية ومقاطع من ${used+unread} مستند بعد إخفاء الأرقام الحساسة.`:'لا توجد مستندات مقروءة؛ سيُعتمد على بيانات الملف فقط (بعد إخفاء الأرقام الحساسة).'}${weakN?` <b style="color:#9a3412">⚠ ${weakN} مستنداً قراءتها الآلية ضعيفة لن يُرسل نصها.</b>`:''}</small>
  <button type="button" class="btn pri mbc-go${t==='strategy'?' mbc-xl':''}" data-act="mbcRun" data-v="${t}" ${ST.busy||!d.canWrite?'disabled':''}>${MK}<span>${e(t==='draft'?(ST.dtype?'صياغة «'+d.drafts[ST.dtype]+'»':'اختر نوع الورقة أولاً'):(t==='strategy'?'تشغيل التحليل الآن':t==='brain'?'تشغيل فحص الثغرات والتعارضات':(d.tasks[t]||'تشغيل')))}</span></button></div></div>`}

/* المستندات الفارغة: لا تُرسل، ويُنبَّه المحامي */
function emptyWarn(d){const em=d.docs.map((x,i)=>({...x,n:i+1})).filter(x=>!x.hasText);if(!em.length)return '';
 return `<div class="mbc-notes mbc-emptyw"><b>⚠ مستندات بلا نص مقروء (لن تُرسل):</b><ul>${em.map(x=>`<li>المستند «${e(x.title)}» فارغ — ${x.file&&READABLE.includes(extOf(x.file))?'شغّل القراءة (OCR) من «المستندات المقروءة»':'ارفعه كملف نصي أو PDF أو صورة ثم اقرأه'}.</li>`).join('')}</ul><p class="m" style="margin:6px 0">كلما قرأ المسبار الحكم وإشعار التبليغ كانت الخطة أدق، لأنه سيبني على منطوق الحكم وأسبابه لا على بيانات الملف وحدها.</p><div class="mbc-act2">${d.canWrite&&em.some(x=>x.file&&READABLE.includes(extOf(x.file)))?`<button type="button" class="btn sm pri" data-act="mbcReadAll" ${ST.busy?'disabled':''}>📖 قراءة المستندات الآن</button>`:''}<button type="button" class="btn sm" data-act="mbcGoDocs">📎 رفع الحكم أو إشعار التبليغ</button></div></div>`}
A.mbcGoDocs=()=>{try{A.close&&A.close()}catch(x){}(A.cdBrainClose||(()=>document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))))();setTimeout(()=>{if(typeof S!=='undefined'){S.caseTab='docs';if(typeof render==='function')render()}toast('أنت الآن في «المستندات» — الأحدث في أعلى القائمة')},200)};
function taskView(d,t){return taskTools2(d,t)+taskView0(d,t)}
function taskView0(d,t){const fs=d.findings.filter(f=>f.task===t&&(ST.showIg||!isIg(f))&&passF(f,t));
 if(t==='strategy')return runBox(d,t)+(fs.filter(f=>f.kind==='report').map(stratCard).join('')||'<p class="m mbc-empty">لم تُرسم خطة بعد. اضغط «تشغيل التحليل الآن» وسيقرأ المسبار الملف كله.</p>');
 if(t==='draft')return draftView(d,fs);
 if(t==='rebut')return rebutView(d,fs);
 if(t==='judgment')return judgView(d,fs);
 if(t==='client')return runBox(d,t)+(fs.filter(f=>f.kind==='client_msg').map(clientCard).join('')||'<p class="m mbc-empty">لا رسائل بعد.</p>');
 if(t==='facts')return runBox(d,t)+(fs.length?fs.map(mapView).join(''):'<p class="m mbc-empty">لم تُبنَ خريطة الوقائع بعد. اضغط الزر أعلاه، وسيقرأ المسبار المستندات ويرتّب الوقائع.</p>');
 let list='';
 if(!fs.length)list=`<p class="m mbc-empty">${ST.busy===t?'يعمل الآن… تظهر النتائج هنا عند الانتهاء.':'لم يُشغَّل هذا الفحص بعد على هذه القضية؛ اضغط الزر أعلاه.'}</p>`;
 else if(t==='mizan'){list=mizanMatrix(fs)}
 else list=fs.map(card).join('');
 return runBox(d,t)+ltrDates(list)}

function mizanMatrix(fs){
 const batches=new Map();for(const f of fs){const k=f.mizanBatch||'legacy';if(!batches.has(k))batches.set(k,[]);batches.get(k).push(f)}
 return [...batches.entries()].map(([id,items])=>{
 if(id==='legacy')return '<div class="mbsp-legacy">نتائج سابقة غير مرتبطة بمصفوفة المسائل؛ أعد التحليل.</div>'+items.map(card).join('');
 const first=items[0],a=first.engineAudit||{},groups=new Map();
 for(const f of items){if(!groups.has(f.groupId))groups.set(f.groupId,[]);groups.get(f.groupId).push(f)}
 const audit='<article class="mbsp-card" style="margin:10px 0"><h4>ميزان الحجج · سجل المشاركة</h4><p>المحرك الأساسي: '+e(a.primary==='openai'?'رقم 2 — الحُجّة':a.primary&&a.primary!=='unknown'?'رقم 1 — الحُجّة':'غير متحقق')+' · '+e({COMPLETED_NOT_CERTIFIED:'اكتملت المراجعة الثانية دون اعتماد',FAILED:'فشلت المراجعة الثانية',UNAVAILABLE:'لم تتم المراجعة الثانية',NOT_REQUESTED:'المراجعة الثانية غير مطلوبة'}[a.review]||'غير متحقق')+'</p>'+(first.stale?'<p class="mbsp-pending">هذه النتائج من مدخلات سابقة؛ أعد التحليل.</p>':'')+(a.findings?.length?'<details><summary>ملاحظات المراجعة الثانية</summary>'+a.findings.map(x=>'<p>'+e(x)+'</p>').join('')+'</details>':'')+(first.mizanWarnings||[]).map(x=>'<p class="mbsp-pending">'+e(x)+'</p>').join('')+'</article>';
 return audit+[...groups.entries()].map(([k,rs],i)=>'<section class="mbsp-section" style="margin-bottom:16px"><h3>'+e(rs[0].groupTitle)+' · '+e({merits:'موضوعية',procedure:'إجرائية',evidence:'إثبات',consistency:'فحص اتساق محلي',unresolved:'غير محسومة'}[rs[0].category]||'غير محسومة')+'</h3><p class="mbsp-fact">'+e(rs[0].fact||'')+'</p><div class="mbc-mizan">'+[['pro','يؤيد الموكل','pro'],['con','حجة الخصم والرد','con'],['neutral','الفجوة المحايدة','neu']].map(([kind,title,cls])=>'<div class="mbc-col '+cls+'"><h4>'+title+'</h4>'+(rs.filter(f=>f.kind===kind).map(card).join('')||'<p class="m">لا نتائج ظاهرة ضمن الفلتر</p>')+'</div>').join('')+'</div></section>').join('');
 }).join('');
}
function stratCard(f){const st=STAT[f.status]||STAT.proposed,saved=typeof docs!=='undefined'&&docs.some(x=>x.mbFinding===f.id);
 const dec=f.status==='proposed'&&ST.data.canWrite?`<button type="button" class="btn sm" data-act="mbcDecide" data-v="${e(f.id)}|approved">اعتماد الخطة</button><button type="button" class="btn sm" data-act="mbcDecide" data-v="${e(f.id)}|rejected">رفض</button>`:f.status!=='proposed'?`<span class="mbc-who">${st[0]} بواسطة ${e(f.decidedName||f.decidedBy)}</span>`:'';
 const first=String(f.text||'').split('\n').filter(l=>l.trim()&&!/^#/.test(l.trim())).slice(0,3).join(' ');
 return `<article class="mbc-rb mbc-strat is-${e(f.status)}"><header><span class="mbc-di">🎯</span><div><b>${nd(f.title)}</b><small>${e(first.slice(0,220))}…</small></div><span class="mbc-s ${st[1]}">${st[0]}</span></header>
 <footer><div class="mbc-dec"><button type="button" class="btn sm pri" data-act="mbcStratOpen" data-v="${e(f.id)}">📖 عرض الخطة كاملة</button><button type="button" class="btn sm" data-act="mbcStratSave" data-v="${e(f.id)}" >${saved?'✓ محفوظة · افتحها في المستندات':'حفظ في مستندات القضية'}</button><button type="button" class="btn sm" data-act="mbcStratCopy" data-v="${e(f.id)}">نسخ</button></div><div class="mbc-dec">${dec}</div></footer></article>`}
function strategyVisual(f){
 const p=f.strategyPlan;if(f.stale)return '<div class="mbsp-legacy">خطة محفوظة من مدخلات سابقة أو غير مبصومة؛ أعد تشغيل التحليل قبل الاستعمال.</div>'+richText(f.text||'',f);if(!p||p.version!==1)return '<div class="mbsp-legacy">خطة من الإصدار السابق؛ أعد تشغيل التحليل للحصول على الخطة البصرية والتحقق من اكتمال الأقسام.</div>'+richText(f.text||'',f);
 const A0=v=>Array.isArray(v)?v:[], E0=v=>e(String(v??'')), label=(k,v)=>'<div class="mbsp-field"><b>'+E0(k)+'</b><div>'+E0(v||'غير محسوم')+'</div></div>';
 const pri=v=>({high:'عالية',medium:'متوسطة',low:'منخفضة'}[v]||'غير محددة');
 const cls=v=>['high','medium','low'].includes(v)?v:'medium';
 const ref=a=>'<details class="mbsp-ref"><summary><button type="button" class="mbc-ref" data-act="mbRefOpen" data-v="'+E0(a.source_id)+'">'+(a.article?'المادة '+E0(a.article)+' — ':'')+E0(a.law)+'</button> <span>مرجع مرشح</span></summary><blockquote>'+E0(a.quote)+'</blockquote><small>'+E0(a.full_text_checked?'مطابقة حرفية مع نص المادة الكامل في الفهرس المحلي.':'مطابقة مع المقتطف المسترجع فقط.')+' لم يثبت الانطباق أو السريان.</small>'+(a.scope_note?'<small class="mbsp-pending">قيد الانطباق: '+E0(a.scope_note)+'</small>':'')+'</details>';
 const refs=xs=>A0(xs).length?'<div class="mbsp-refs">'+A0(xs).map(ref).join('')+'</div>':'<small class="mbsp-pending">يحتاج تحققاً من السند المنطبق</small>';
 const fact=x=>x&&x.quote?'<div class="mbsp-fact"><span>'+E0(x.status==='CLAIMED'?'رواية غير مثبتة':'قول وارد في مستند')+' · '+E0(x.source_label||x.source)+'</span><blockquote>'+E0(x.quote)+'</blockquote></div>':'<div class="mbsp-fact mbsp-pending">لم يثبت الربط الحرفي بمدخل الواقعة.</div>';
 const section=(id,title,body)=>'<section class="mbsp-section" id="mbsp-'+id+'"><h3>'+E0(title)+'</h3>'+body+'</section>';
 const nav=[...(p.consistency?.checks?.length?[['consistency','فحص الاتساق']]:[]),['issues','المسائل والمخاطر'],['balance','ميزان الموقف'],['actions','خطة العمل'],['opponent','المواجهة'],['scenarios','السيناريوهات'],['review','النواقص']];
 const issues=A0(p.issues).map((x,i)=>'<article class="mbsp-card mbsp-issue '+cls(x.priority)+'"><header><span class="mbsp-num">'+(i+1)+'</span><h4>'+E0(x.title)+'</h4><span class="mbsp-pri '+cls(x.priority)+'">أولوية '+pri(x.priority)+'</span></header>'+fact(x.fact)+label('التحليل',x.assessment)+label('المخاطر',x.risk)+label('البينة المطلوبة',x.need)+refs(x.references)+'</article>').join('');
 const points=(xs,title,type)=>'<article class="mbsp-card mbsp-balance '+type+'"><h4>'+E0(title)+' <span>'+A0(xs).length+'</span></h4>'+(A0(xs).length?A0(xs).map(x=>'<div class="mbsp-point"><b>'+E0(x.title)+'</b><p>'+E0(x.detail)+'</p>'+refs(x.references)+'</div>').join(''):'<p>لم تُحدد عناصر كافية في الرد.</p>')+'</article>';
 const actions=A0(p.actions).map((x,i)=>{
 const d=x.deadline||{};const deadline=d.status==='SOURCE_LITERAL_ONLY'?'<div class="mbsp-deadline"><b>نص الميعاد المرجعي (لا تاريخ انتهاء محسوب)</b><div>'+E0(d.law)+' — المادة '+E0(d.article)+'</div><blockquote>'+E0(d.quote)+'</blockquote>'+fact(d.event)+'</div>':'<div class="mbsp-deadline"><b>الميعاد القانوني: غير متحقق</b><small>يلزم النص النافذ وواقعة بدء الميعاد.</small></div>';
 return '<div class="mbsp-step"><div class="mbsp-stepno">'+(i+1)+'</div><article class="mbsp-card"><header><h4>'+E0(x.title)+'</h4><span class="mbsp-pri '+cls(x.priority)+'">أولوية '+pri(x.priority)+'</span></header><div class="mbsp-meta">'+E0(x.owner||'المسؤول غير محدد')+' · '+E0(x.timing||'التوقيت العملي غير محدد')+'</div>'+label('الشروط / ما يسبق الإجراء',x.prerequisite)+label('المستندات',x.evidence)+deadline+refs(x.references)+'</article></div>';
 }).join('');
 const opponent=A0(p.opponent).map((x,i)=>'<article class="mbsp-card mbsp-duel"><div><span>حجة الخصم المحتملة '+(i+1)+'</span><p>'+E0(x.argument)+'</p></div><div><span>الرد المقترح</span><p>'+E0(x.response)+'</p></div><div class="mbsp-duel-bottom">'+label('ما يلزم لإسناد الرد',x.need)+refs(x.references)+'</div></article>').join('');
 const scenarios=A0(p.scenarios).map((x,i)=>'<article class="mbsp-card mbsp-scenario"><header><span class="mbsp-num">'+(i+1)+'</span><h4>إذا تحقق الشرط</h4></header><div class="mbsp-condition">'+E0(x.condition)+'</div>'+label('الأثر المحتمل',x.effect)+label('الاستجابة',x.response)+refs(x.references)+'</article>').join('');
 const counts=[['المسائل المطروحة',A0(p.issues).length],['المهام المقترحة',A0(p.actions).length],['السيناريوهات',A0(p.scenarios).length],['مدخلات الرواية',p.factsCount],['مقاطع المستندات',p.docsCount]];
 const n=p.negotiation||{};
 const money=v=>Number(v).toLocaleString('en-US',{maximumFractionDigits:2});
 const t=p.temporal||{},pos=p.positions||{};
 const positionPanel=p.positions?'<article class="mbsp-card"><div class="mbsp-money-grid">'+[['رواية المدعي',pos.claimant],['رواية المدعى عليه',pos.defendant],['رواية غير محددة النسبة',pos.unattributed]].map(([l,ids])=>'<div class="mbsp-money-cell"><span>'+l+'</span><strong>'+A0(ids).length+'</strong><small>'+E0(A0(ids).join('، ')||'لا نص مستقل')+'</small></div>').join('')+'</div>' +A0(pos.questions).map(q=>'<div class="mbsp-point"><b>'+E0(q.title)+'</b>'+label('السؤال المطلوب حسمه',q.detail)+label('البينة المطلوبة',q.need)+'</div>').join('')+(pos.defendantStatus==='NOT_PROVIDED'?'<p class="mbsp-pending">لم يُقدَّم موقف مستقل للمدعى عليه؛ الدفوع المحتملة ليست إقراراً أو إنكاراً منه. اطلب جوابه عن كل مطالبة.</p>':'<p>أقوال الطرفين مستقلة؛ لا يُعد أي قول ثابتاً بمجرد وروده.</p>')+'</article>':'';
 const timeline=A0(t.schedules).map(s=>'<article class="mbsp-card mbsp-time"><h4>المدة والمقابل الدوري · '+E0(s.source)+'</h4>'+label('المدة الاسمية المحسوبة (بافتراض البدء في التاريخ المذكور)',s.start+' — '+(s.endExclusive||'غير محسوم')+' (حد نهاية غير شامل)')+label('المقابل الشهري',money(s.monthly)+' '+E0(s.currency))+label('تاريخ قيد الدعوى المروي',t.filing||'غير متحقق؛ ليس تاريخ فتح الملف')+(A0(s.rows).length?'<div class="mbsp-time-table"><table><thead><tr><th>الشهر</th><th>الاستحقاق المروي</th><th>القيمة</th><th>السداد المروي</th><th>مقارنة بتاريخ القيد</th></tr></thead><tbody>'+A0(s.rows).map(r=>'<tr><td>'+E0(r.month)+'</td><td>'+E0(r.due||'غير محسوم')+'</td><td>'+money(r.amount)+'</td><td>'+E0({REPORTED_PAID:'مسدد وفق الرواية',REPORTED_UNPAID:'غير مسدد وفق الرواية'}[r.status]||'غير محسوم')+'</td><td>'+E0({ON_OR_BEFORE_FILING:'في القيد أو قبله',AFTER_FILING:'بعد القيد'}[r.atFiling]||'غير متحقق')+'</td></tr>').join('')+'</tbody></table></div>':'<p class="mbsp-pending">لا تتوافر فترة خدمة وتوزيع دفعات محددان كفاية.</p>')+'<small>حساب تقويمي مشروط؛ لا يثبت استحقاقاً قانونياً أو أداءً فعلياً.</small></article>').join('')+A0(t.restrictions).map(r=>'<article class="mbsp-card mbsp-time"><h4>سريان الالتزام المقيِّد</h4><div class="mbsp-money-grid">'+label('بداية المدة الاسمية',r.start)+label('نهاية المدة الأصلية (حد غير شامل)',r.endExclusive)+label('نهاية الفترة اللاحقة (حد غير شامل)',r.postEndExclusive)+label('تاريخ الواقعة المروي',r.incident)+'</div><div class="mbsp-termbar"><span>المدة الأصلية</span>'+(r.postEndExclusive?'<span>الفترة اللاحقة</span>':'')+'</div><p class="mbsp-condition">'+E0({DURING_CONTRACT:'الواقعة داخل المدة الأصلية حسابياً',POST_CONTRACT:'الواقعة داخل الفترة اللاحقة حسابياً'}[r.phase]||'النطاق الزمني غير محسوم')+'</p><small>بافتراض استمرار العقد وعدم إنهائه مبكراً؛ يراجع العقد ونطاق القيد ومشروعيته.</small></article>').join('');
 const componentSim=g=>{const x=g.componentSimulation,c=E0(g.currency);const slider=(k,l,v)=>'<div class="mbsp-comp-line"><b>'+l+' — '+money(v)+' '+c+'</b><output>100%</output><input type="range" min="0" max="100" value="100" step="1" class="mbsp-comp-range" data-role="'+k+'" data-amount="'+Number(v)+'" aria-label="'+l+'"></div>';
 return '<div class="mbsp-sim mbsp-components"><b>محاكي بنود المطالبة</b>'+slider('fees','الأتعاب المطالب بها',x.fees)+slider('penalty','التعويض / الجزاء المطالب به',x.penalty)+(x.repair!==null?slider('repair','الخصم الافتراضي لتكاليف الإصلاح',x.repair):'')+'<div class="mbsp-fin-results"><div><small>صافي السيناريو الحسابي (دون الرسوم والفوائد)</small><strong class="mbsp-comp-net">'+money(x.claim-(x.repair||0))+' '+c+'</strong></div></div><small>النسب ليست احتمالات نجاح؛ لا يثبت النموذج حق التعويض أو المقاصة.</small></div>';};
 const fin=A0(p.financial?.groups).map(g=>{
 const r=g.roles||{},c=E0(g.currency),labels={total:r.total?.status==='CALCULATED_CONDITIONAL'?'القيمة الاسمية المحسوبة':'قيمة العقد',paid:'المدفوع المروي',claim:'المطالب به',repair:'تكاليف الإصلاح المدعاة'};
 const items=Object.entries(labels).map(([k,l])=>'<div class="mbsp-money-cell"><span>'+l+'</span><strong>'+ (r[k]?money(r[k].value)+' '+c:'غير محدد')+'</strong>'+(r[k]?'<small>مصدر: '+E0(r[k].source)+(r[k].status==='CALCULATED_CONDITIONAL'?' · حساب مشروط':' · غير مثبت')+'</small>':'')+'</div>').join('');
 const ratio=g.consistent&&r.total&&r.paid?Math.max(0,Math.min(100,r.paid.value/r.total.value*100)):null;
 const bar=ratio===null?'':'<div class="mbsp-money-bar" aria-label="توزيع قيمة العقد"><span style="width:'+ratio+'%"></span></div><div class="mbsp-money-legend"><span>● المدفوع المروي</span><span>● الرصيد المطالب به</span></div>';
 const sim=g.componentSimulation?componentSim(g):g.simulation?'<div class="mbsp-sim"><b>محاكاة تسوية حسابية</b><p>نسبة قبول تكلفة الإصلاح في الخصم الافتراضي: <output class="mbsp-fin-pct">100%</output></p><input aria-label="نسبة الخصم الافتراضي" class="mbsp-fin-range" type="range" min="0" max="100" step="1" value="100" data-claim="'+Number(g.simulation.claim)+'" data-repair="'+Number(g.simulation.repair)+'"><div class="mbsp-fin-results"><div><small>الخصم الافتراضي</small><strong class="mbsp-fin-discount">'+money(g.simulation.repair)+' '+c+'</strong></div><div><small>الرصيد الحسابي المحتمل</small><strong class="mbsp-fin-net">'+money(g.simulation.net)+' '+c+'</strong></div></div><small>محاكاة فقط، لا تثبت حق الخصم أو المقاصة أو التعويض. لا تشمل الفوائد والرسوم.</small></div>':'<p class="mbsp-pending">لا تتوافر مبالغ كافية غير متعارضة لإجراء المحاكاة.</p>';
 return '<article class="mbsp-card mbsp-money" data-currency="'+c+'"><h4>التحليل المالي · '+c+'</h4><div class="mbsp-money-grid">'+items+'</div>'+bar+(A0(g.conflicting).length?'<p class="mbsp-pending">توجد أرقام متعددة للدور المالي نفسه؛ تحتاج مراجعة.</p>':'')+sim+'</article>';
 }).join('');

 return '<div class="mbsp" dir="rtl"><div class="mbsp-head"><div class="mbsp-eyebrow">خريطة استراتيجية للقضية · مسودة للمراجعة</div><h2>موقف الموكل</h2><p>'+E0(p.summary)+'</p><small>الوقائع المروية غير مثبتة بذاتها. الأولويات تقديرية والمراجع مرشحة؛ لا اعتماد قانونياً.</small></div><div class="mbsp-counts">'+counts.map(([l,c])=>'<div><strong>'+E0(c??0)+'</strong><span>'+E0(l)+'</span></div>').join('')+'</div><nav class="mbsp-nav" aria-label="أقسام الخطة">'+nav.map(([k,l])=>'<button type="button" data-act="mbcPlanJump" data-v="'+k+'">'+E0(l)+'</button>').join('')+'</nav>'+
 (p.engineAudit?'<article class="mbsp-card" style="margin:10px 0"><h4>سجل مشاركة المحركات</h4>'+label('المحرك الأساسي',p.engineAudit.primary==='openai'?'رقم 2 — الحُجّة':'رقم 1 — الحُجّة')+label('المراجعة الثانية',({COMPLETED_NOT_CERTIFIED:'اكتملت — غير معتمدة',FAILED:'فشلت؛ النتيجة من محرك واحد',UNAVAILABLE:'لم تتم؛ المحرك الثاني غير متاح',NOT_REQUESTED:'غير مطلوبة'}[p.engineAudit.review]||'غير متحقق'))+'</article>':'')+
 (p.consistency?.checks?.length?section('consistency','فحص الاتساق المحلي — يحتاج مراجعة','<div class="mbsp-grid">'+A0(p.consistency.checks).map(c=>'<article class="mbsp-card mbsp-issue high"><h4>'+E0(c.title)+'</h4>'+label('المؤشر',c.detail)+label('المطلوب',c.need)+'<small>المصدر: '+E0(c.source)+' · مؤشر آلي وليس حكماً قضائياً</small><details><summary>المواضع المستخرجة (نص مطبّع)</summary>'+A0(c.quotes).map(q=>'<blockquote>'+E0(q)+'</blockquote>').join('')+'</details></article>').join('')+'</div>'):'')+
 (positionPanel?'<section class="mbsp-section"><h3>نسبة الروايات وموقف الأطراف</h3>'+positionPanel+'</section>':'')+
 (timeline?'<section class="mbsp-section"><h3>الحساب الزمني للعقد والاستحقاقات</h3>'+timeline+'</section>':'')+
 (fin?'<section class="mbsp-section"><h3>التحليل المالي والسيناريوهات الحسابية</h3>'+fin+'</section>':'')+
 section('issues','01 · المسائل القانونية والمخاطر','<div class="mbsp-grid">'+issues+'</div>')+
 section('balance','02 · ميزان الموقف','<div class="mbsp-three">'+points(p.strengths,'نقاط القوة المحتملة','strength')+points(p.weaknesses,'الثغرات ونقاط الضعف','weakness')+points(p.opportunities,'الدفوع والفرص','opportunity')+'</div>')+
 section('actions','03 · تسلسل العمل والأولويات','<div class="mbsp-timeline">'+actions+'</div>'+(A0(p.review).length?'<h4 style="margin:14px 0 8px;color:#806429">فحوص لازمة قبل القيد القضائي</h4><div class="mbsp-grid">'+A0(p.review).map(x=>'<article class="mbsp-card"><h4>'+E0(x.title)+'</h4><p>'+E0(x.detail)+'</p>'+refs(x.references)+'</article>').join('')+'</div>':''))+
 section('opponent','04 · حجة الخصم والرد المضاد',opponent)+
 section('scenarios','05 · السيناريوهات والتفاوض','<div class="mbsp-grid">'+scenarios+'</div>'+(A0(p.branches).length?'<h4 style="margin:14px 0 8px;color:#806429">مسارات بديلة — بحسب الوثيقة التي يتأكد وجودها</h4><div class="mbsp-grid">'+A0(p.branches).map(x=>'<article class="mbsp-card"><small>'+E0(x.group)+'</small><h4>'+E0(x.title)+'</h4>'+label('الشرط',x.condition)+label('الفحص المطلوب',x.review)+'</article>').join('')+'</div>':'')+'<article class="mbsp-card mbsp-negotiate"><h4>مسار التسوية</h4>'+label('متى نفاوض',n.when)+label('البنود المقترحة',n.terms)+label('حدود التنازل',n.limits)+'</article>')+
 section('review','06 · ما يحتاج استكمالاً','<article class="mbsp-card">'+(A0(p.unknowns).length?'<ul>'+A0(p.unknowns).map(x=>'<li>'+E0(x)+'</li>').join('')+'</ul>':'<p>لم تُذكر نواقص إضافية في الرد.</p>')+A0(p.warnings).map(x=>'<p class="mbsp-pending">'+E0(x)+'</p>').join('')+'</article>'+(p.secondReview?'<article class="mbsp-card"><h4>المراجعة الآلية الثانية</h4><p>'+E0(p.secondReview.status==='COMPLETED_NOT_CERTIFIED'?'اكتملت المراجعة؛ ليست اعتماداً قانونياً':'لم تكتمل المراجعة الثانية')+'</p>'+A0(p.secondReview.findings).map(x=>'<p class="mbsp-pending">'+E0(x)+'</p>').join('')+'</article>':''))+'</div>';
}
document.addEventListener('input',ev=>{const x=ev.target;if(!x.matches?.('.mbsp-fin-range'))return;const box=x.closest('.mbsp-money'),p=Number(x.value),claim=Number(x.dataset.claim),repair=Number(x.dataset.repair);if(!box||!Number.isFinite(claim)||!Number.isFinite(repair)||p<0||p>100)return;const d=Math.round(repair*p)/100,n=Math.round((claim-d)*100)/100,fmt=v=>v.toLocaleString('en-US',{maximumFractionDigits:2})+' '+box.dataset.currency;box.querySelector('.mbsp-fin-pct').textContent=p+'%';box.querySelector('.mbsp-fin-discount').textContent=fmt(d);box.querySelector('.mbsp-fin-net').textContent=fmt(n);});
document.addEventListener('input',ev=>{const x=ev.target;if(!x.matches?.('.mbsp-comp-range'))return;const card=x.closest('.mbsp-components'),box=x.closest('.mbsp-money');if(!card||!box)return;let net=0;for(const a of card.querySelectorAll('.mbsp-comp-range')){const n=Number(a.value),v=Number(a.dataset.amount);if(!Number.isFinite(n)||!Number.isFinite(v)||n<0||n>100)return;a.parentElement.querySelector('output').textContent=n+'%';net+=(a.dataset.role==='repair'?-1:1)*v*n/100;}card.querySelector('.mbsp-comp-net').textContent=(Math.round(net*100)/100).toLocaleString('en-US',{maximumFractionDigits:2})+' '+box.dataset.currency;});
A.mbcPlanJump=id=>{const el=document.getElementById('mbsp-'+id);if(el)el.scrollIntoView({block:'start',behavior:'smooth'})};

A.mbcStratOpen=id=>{const f=ST.data?.findings.find(x=>x.id===id);if(!f||(f.strategyPlan?.caseId&&String(f.strategyPlan.caseId)!==String(ST.k)))return;const saved=typeof docs!=='undefined'&&docs.some(x=>x.mbFinding===f.id);
 document.getElementById('modal').innerHTML=`<div class="modal-bg" data-act="close"><div class="modal mbc-smodal mbc-plan-modal" role="dialog" aria-modal="true" aria-label="خطة الدفاع الاستراتيجية"><div class="head"><div><h1 style="font-size:22px">🎯 ${nd(f.title)}</h1><small class="m">أعدّها المسبار لـ ${e(f.byName||f.by)} · ${e(String(f.at).slice(0,16).replace('T',' '))} — مسودة استراتيجية للمراجعة، لا تُعتمد قبل تدقيق المحامي.</small></div><button class="btn sm" data-act="close">إغلاق</button></div>
 <div class="mbc-paper mbc-sbody">${strategyVisual(f)}</div>${(f.law||[]).length?`<div class="mbc-refs">${f.law.map(refBtn).join('')}</div>`:''}
 <div class="mk-dmact"><button type="button" class="btn pri" data-act="mbcStratSave" data-v="${e(f.id)}" >${saved?'✓ محفوظة · افتحها في المستندات':'💾 حفظ في مستندات القضية'}</button><button type="button" class="btn" data-act="mbcStratPrint" data-v="${e(f.id)}">طباعة</button><button type="button" class="btn" data-act="mbcStratCopy" data-v="${e(f.id)}">نسخ</button></div></div></div>`};
A.mbcStratSave=id=>{const f=ST.data?.findings.find(x=>x.id===id);if(!f||typeof docs==='undefined')return;if(f.stale)return toast('الخطة قديمة؛ أعد التحليل قبل الحفظ');if(docs.some(d=>d.mbFinding===f.id))return A.mbcGoDocs();
 docs.push({id:'d'+Date.now().toString(36),k:ST.k,title:'خطة الدفاع الاستراتيجية (المِسْبار) — '+String(f.at).slice(0,10),kind:'خطة دفاع',date:new Date().toISOString().slice(0,10),src:'المِسْبار',pages:1,shared:false,aiDraft:true,mbFinding:f.id,text:(draftFlags(f).length?'⚠ مسودة غير صالحة للتقديم قبل المراجعة:\n'+draftFlags(f).map(x=>'- '+x).join('\n')+'\n\n———\n\n':'')+(f.strategyPlan?f.text:cleanDraft(f)),refs:(f.law||[]).map(x=>({id:x.ref,title:x.title,src:x.source}))});
 if(window.MQ&&MQ.saveState)MQ.saveState();toast('حُفظت الخطة في تبويب المستندات');if(document.querySelector('.mbc-smodal'))A.mbcStratOpen(id);paint();if(typeof drawNav==='function')drawNav()};
A.mbcStratCopy=id=>{const f=ST.data?.findings.find(x=>x.id===id);if(f?.stale)return toast('أعد التحليل قبل نسخ الخطة القديمة');if(f)navigator.clipboard.writeText(f.strategyPlan?f.text:cleanDraft(f)).then(()=>toast('نُسخت الخطة'),()=>toast('تعذّر النسخ'))};
A.mbcStratPrint=id=>{const f=ST.data?.findings.find(x=>x.id===id);if(!f)return;if(f.stale)return toast('أعد التحليل قبل طباعة الخطة القديمة');const w=open('','_blank');if(!w)return toast('اسمح بالنوافذ المنبثقة للطباعة');
 w.document.write('<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>'+nd(f.title)+'</title><style>body{font-family:"Traditional Arabic",Arial;font-size:15pt;line-height:1.8;margin:2cm}h4{margin:14pt 0 4pt}.w{border:1px solid #999;padding:4pt;font-size:11pt;text-align:center;margin-bottom:10pt}</style></head><body><div class="w">ورقة عمل داخلية — خطة استراتيجية للمراجعة، لا تُقدَّم للمحكمة أو الخصم</div>'+richText(f.text||'',f)+'</body></html>');w.document.close();setTimeout(()=>w.print(),300)};
const refBtn=x=>`<button type="button" class="mbc-ref ${x.primary?'':'cmp'}" data-act="mbRefOpen" data-v="${x.id}" title="${e(window.MQ_AR.value(x.source,"source"))}${x.primary?'':' — للمقارنة والاستئناس'}">[${e(x.ref)}] ${e(String(x.title||'').slice(0,90))}</button>${x.amended?`<span class="mbc-amd" role="note" title="${e((ST.data&&ST.data.amdWarn)||'')}">⚠ ${e(x.amended)}</span>`:''}${window.MQREFS?`<button type="button" class="mbc-ref" data-act="crLinkDoc" data-v="${x.id}" title="اعتماد هذا المرجع وربطه بالقضية (يمكن تحديد المادة من القارئ)">🔗 اعتماد</button>`:''}`;
const ORDA=['الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن','التاسع','العاشر','الحادي عشر','الثاني عشر','الثالث عشر','الرابع عشر','الخامس عشر','السادس عشر','السابع عشر','الثامن عشر','التاسع عشر','العشرون'];
const ordA=n=>ORDA[n-1]?'المستند '+ORDA[n-1]:'المستند رقم '+n;
const docTitleN=n=>{const x=ST.data&&ST.data.docs&&ST.data.docs[n-1];return x?x.title:''};
/* تسمية عربية للرمز: D1.2 ← المستند 1: العنوان · مقطع 2 (الرمز نفسه لا يتغير في البيانات) */
function docLabel(tag,title){const m=/^D(\d+)(?:\.(\d+))?$/.exec(String(tag||''));if(!m)return String(tag||'');const n=+m[1],t=title||docTitleN(n);
 return 'المستند '+n+(t?': '+t:'')+(m[2]?' · مقطع '+m[2]:'')}
const docChip=x=>`<span class="mbc-doc" title="الرمز: ${e(x.tag)}">📄 [${e(docLabel(x.tag,x.title))}]</span>`;
window.MQ_docLabel=docLabel;window.MQ_docOrd=ordA;window.MQ_richText=(t,f)=>richText(t,f);window.MQ_mbcState=()=>ST;
/* يحوّل وسم D1 إلى «اسم المستند» في النصوص القصيرة (البطاقات والتوصيات) */
function nd(t){return e(t).replace(/\[(D\d+(?:\.\d+)?)\]/g,'$1').replace(/(?:المستند\s+)?(?<![\w\[])D(\d+)(?:\.(\d+))?(?![\w\]])/g,(m,n)=>{const ti=docTitleN(+n);return ti?'المستند «'+e(ti)+'»':'المستند '+n})}
/* التواريخ بصيغة 2026-03-09 تنقلب في السياق العربي؛ تُعزل اتجاهياً عند العرض فقط (لا في النص المنسوخ أو المحفوظ) */
const ltrDates=h=>String(h).replace(/\d{4}-\d{2}-\d{2}/g,m=>'\u2066'+m+'\u2069');
function richText(t,f){return ltrDates(richText0(t,f))}
function richText0(t,f){const dm=new Map((f.evidence||[]).map(x=>[x.tag,x]));
 const BARE_D=/(?:المستند\s+)?(?<![\w\[])D(\d+)(?:\.(\d+))?(?![\w\]])/g;
 return e(t).replace(BARE_D,(m,n,s)=>{const tg='D'+n+(s?'.'+s:''),x=dm.get(tg),ti=(x&&x.title)||docTitleN(+n);return `<span class="mbc-doc sm" title="${e(ti||'')}">المستند ${n}${s?' · مقطع '+s:''}</span>`}).split(/\n{1,}/).map(l=>{l=l.trim();if(!l)return '';
  l=l.replace(/\[M(\d+)\]/g,(m,n)=>{const x=(f.law||[]).find(r=>r.id===Number(n));return x?`<button type="button" class="mbc-ref ${x.primary?'':'cmp'}" data-act="mbRefOpen" data-v="${x.id}" title="${e(x.title)}">[M${n}]</button>`:'<span class="mbc-unv" title="مرجع غير موجود في المراجع المسترجعة">[M'+n+'؟]</span>'})
   .replace(/\[(D\d+(?:\.\d+)?)\]/g,(m,t)=>{const x=dm.get(t);return `<span class="mbc-doc sm" title="الرمز: ${e(t)}">[${e(docLabel(t,x&&x.title))}]</span>`}).replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/\(يحتاج تحقق\)/g,'<span class="mbc-unv">(يحتاج تحقق)</span>');
  if(/^#{1,4}\s/.test(l))return `<h4>${l.replace(/^#+\s*/,'')}</h4>`;
  if(/^[-•*]\s/.test(l))return `<li>${l.replace(/^[-•*]\s*/,'')}</li>`;
  return `<p>${l}</p>`}).join('').replace(/(<li>[\s\S]*?<\/li>)(?!\s*<li>)/g,'$1</ul>').replace(/(?<!<\/li>)<li>/g,'<ul><li>')}

function card(f){let h=card0(f);if(listable(f)){const op=!!(ST.open&&ST.open[f.id]);h=h.replace('<article class="mbc-f ','<article data-fid="'+e(f.id)+'" class="mbc-f '+(op?'mbc-op':'mbc-c1')+' ').replace('</header>','</header><div class="mbc-sumrow"><p>'+nd(f.issue||f.fact||'')+'</p><button type="button" class="link" data-act="mbcOpen" data-v="'+e(f.id)+'">'+(op?'▴ إخفاء التفاصيل':'▾ التفاصيل')+'</button></div>')}return h.replace(/<\/article>\s*$/,acts(f)+'</article>')}
function card0(f){const u=URG[f.urgency]||URG.medium,s=STAT[f.status]||STAT.proposed;
 const row=(lb,v,cls='')=>v?`<div class="mbc-ch ${cls}"><span>${lb}</span><div>${v}</div></div>`:'';
 const dec=f.status==='proposed'&&ST.data.canWrite?`<div class="mbc-dec"><button type="button" class="btn sm pri" data-act="mbcDecide" data-v="${e(f.id)}|approved">اعتماد</button><button type="button" class="btn sm" data-act="mbcDecide" data-v="${e(f.id)}|rejected">رفض</button>${FIXABLE.includes(f.kind)?`<button type="button" class="btn sm mbc-fixb" data-act="mbcFix" data-v="${e(f.id)}" title="صحّح الخطأ في ملف القضية مباشرة وسجّل ما عُدّل">${FIXI}تعديل</button>`:''}</div>`
  :f.status!=='proposed'?`<div class="mbc-who">${s[0]} بواسطة ${e(f.decidedName||f.decidedBy)} · ${e(String(f.decidedAt||'').slice(0,16).replace('T',' '))}${f.note&&f.status!=='fixed'?' — '+nd(f.note):''}${ST.data.canWrite?`${f.status==='approved'&&FIXABLE.includes(f.kind)?` <button type="button" class="link" data-act="mbcFix" data-v="${e(f.id)}">تعديل</button>`:''} <button type="button" class="link" data-act="mbcDecide" data-v="${e(f.id)}|proposed">تراجع</button>`:''}</div>`:'';
 const fixRec=f.status==='fixed'&&f.fix?`<div class="mbc-fixrec">${FIXI}<div><b>ما عُدّل:</b> ${e(f.fix.note)}${(f.fix.actions||[]).length?`<ul>${f.fix.actions.map(a=>`<li>${e(a)}</li>`).join('')}</ul>`:''}</div></div>`:'';
 const sug=f.status==='proposed'&&f.suggest?`<div class="mbc-ch reply"><span>التصحيح المقترح</span><div>${e(FIXF[f.suggest.field]||f.suggest.field)}: ${e(f.suggest.value)}</div></div>`:'';
 if(f.kind==='report')return `<article class="mbc-f rep is-${e(f.status)}"><header><b>${nd(f.title)}</b><span class="mbc-s ${s[1]}">${s[0]}</span></header><div class="mbc-rep">${richText(f.text||'',f)}</div>
  ${(f.law||[]).length?`<div class="mbc-refs">${f.law.map(refBtn).join('')}</div>`:''}<footer><small>أعدّها المسبار لـ ${e(f.byName||f.by)} · ${e(String(f.at).slice(0,16).replace('T',' '))} — لا تُعتمد قبل مراجعة المحامي.</small>${dec}</footer></article>`;
 return `<article class="mbc-f is-${e(f.status)}"><header><span class="mbc-k">${e((ST.data.kinds||{})[f.kind]||f.kind)}</span><b>${nd(f.title)}</b><span class="mbc-u ${u[1]}">${u[0]}</span><span class="mbc-s ${s[1]}">${s[0]}</span></header>
 <div class="mbc-chain">
  ${row('المسألة',nd(f.issue))}${row('الواقعة',nd(f.fact))}
  ${row('البينة',(f.evidence||[]).length?f.evidence.map(docChip).join(' '):'<span class="mbc-unv">لا بينة من مستندات القضية</span>')}
  ${row('النص والحكم',(f.law||[]).length?f.law.map(refBtn).join(' '):'<span class="mbc-unv">لا مرجع من القاعدة — يحتاج تحقق</span>')}
  ${row('الاستنتاج',nd(f.conclusion))}${row('المخاطر',nd(f.risk),'risk')}${row(f.kind==='con'?'الرد المضاد':'الرد / الإجراء المقترح',nd(f.reply),'reply')}${row(f.task==='mizan'?'البينة أو المعلومة اللازمة':'🎯 كيف نستغلها لصالح الموكل',nd(f.leverage||''),'lev')}${f.escalated?row('⚠ تصعيد تلقائي','<b>'+nd(f.escalated)+'</b> — صُنّفت عاجلةً بقاعدة المكتب (لا بتقدير النموذج) واقتُرح إجراء إجرائي فوري.','risk'):''}
  ${f.due||f.owner?row('الموعد والمسؤول',[f.due?'الموعد: '+e(f.due)+' (بعد التحقق)':'',f.owner?'المسؤول: '+e(f.owner):''].filter(Boolean).join(' · ')):''}${sug}
 </div>${fixRec}${f.unverified?'<p class="mbc-warn sm">بعض ما ورد هنا بلا سند مسترجع من القاعدة؛ تحقّق منه قبل الاعتماد.</p>':''}
 <footer><small>${e(String(f.at).slice(0,16).replace('T',' '))} · طلبه ${e(f.byName||f.by)}</small>${dec}</footer></article>`}

const FST={proven:['مثبتة بمستند','ok'],claimed:['ادعاء بلا دليل','warn'],disputed:['متنازع عليها','bad']};
const fmtD=f=>f.date?new Date(f.date+'T12:00:00').toLocaleDateString('ar-EG-u-nu-latn',{day:'numeric',month:'long',year:'numeric'}):(f.date_text||'بلا تاريخ');
function mapView(f){const s=STAT[f.status]||STAT.proposed,fs=f.facts||[],c=f.contradictions||[];
 const n=st=>fs.filter(x=>x.status===st).length,pv=n('proven'),pct=fs.length?Math.round(pv/fs.length*100):0;
 const show=fs.filter(x=>!ST.ff||x.status===ST.ff);
 const chip=(v,lb,cnt,cls)=>`<button type="button" class="mbc-fc ${cls} ${ST.ff===v?'on':''}" data-act="mbcFF" data-v="${v}"><b>${cnt}</b>${lb}</button>`;
 const dec=f.status==='proposed'&&ST.data.canWrite?`<div class="mbc-dec"><button type="button" class="btn sm pri" data-act="mbcDecide" data-v="${e(f.id)}|approved">اعتماد الخريطة</button><button type="button" class="btn sm" data-act="mbcDecide" data-v="${e(f.id)}|rejected">رفض</button></div>`
  :f.status!=='proposed'?`<div class="mbc-who">${s[0]} بواسطة ${e(f.decidedName||f.decidedBy)} · ${e(String(f.decidedAt||'').slice(0,16).replace('T',' '))}${ST.data.canWrite?` <button type="button" class="link" data-act="mbcDecide" data-v="${e(f.id)}|proposed">تراجع</button>`:''}</div>`:'';
 return `<article class="mbc-map is-${e(f.status)}">
 <header class="mbc-mhead"><div class="mbc-ring" style="--p:${pct}"><b>${pct}٪</b><small>تغطية الإثبات</small></div>
  <div class="mbc-msum"><b>خريطة وقائع القضية</b><small>${fs.length} واقعة مرتبة زمنياً · ${e(String(f.at).slice(0,16).replace('T',' '))} · <span class="mbc-s ${s[1]}">${s[0]}</span></small>
  <div class="mbc-fcs">${chip('','الكل',fs.length,'all')}${chip('proven','مثبتة بمستند',pv,'ok')}${chip('claimed','بلا دليل',n('claimed'),'warn')}${chip('disputed','متنازع عليها',n('disputed'),'bad')}${c.length?`<a class="mbc-fc bolt" href="#mbcCx"><b>${c.length}</b>تعارض</a>`:''}</div></div></header>
 <ol class="mbc-tl">${show.map(x=>{const st=FST[x.status]||FST.claimed,i=fs.indexOf(x),key=f.id+':'+i;return `<li class="${st[1]} imp-${e(x.importance)}"><span class="mbc-dot"></span>
  <div class="mbc-date">${e(fmtD(x))}</div>
  <div class="mbc-fx"><p>${e(x.fact)}</p><div class="mbc-meta"><span class="mbc-st ${st[1]}">${st[0]}</span>${x.party?`<span class="mbc-pt">${e(x.party)}</span>`:''}${x.source?`<span class="m">${e(window.MQ_AR.value(x.source,"source"))}</span>`:''}${(x.evidence||[]).map(docChip).join('')}</div>
  ${x.downgraded?'<p class="mbc-warn sm">قدّمها التحليل كمثبتة دون مقطع مستند يثبتها، فاعتبرها المسبار ادعاءً حتى يُرفق دليلها.</p>':''}
  ${x.status!=='proven'&&x.need?`<div class="mbc-need"><span>🔎 ما يلزم: ${e(x.need)}</span>${ST.data.canWrite?(ST.added[key]?'<b class="mbc-ok">✓ أُضيف لقائمة الجمع</b>':`<button type="button" class="btn sm" data-act="mbcNeed" data-v="${e(key)}">+ إلى قائمة البينات المطلوبة</button>`):''}</div>`:''}</div></li>`}).join('')||'<li class="m">لا وقائع بهذا التصنيف.</li>'}</ol>
 ${c.length?`<section class="mbc-cx" id="mbcCx"><h4>⚡ تعارضات كشفها المسبار</h4>${c.map(x=>`<div class="mbc-cxi"><b>${e(x.title)}</b><div class="mbc-vs"><div>${e(x.a)}</div><span>⚡</span><div>${e(x.b)}</div></div>${(x.evidence||[]).length?`<div class="mbc-meta">${x.evidence.map(docChip).join('')}</div>`:''}${x.risk?`<p><span class="mbc-l">الأثر:</span> ${e(window.MQ_AR.value(x.risk,"risk"))}</p>`:''}${x.reply?`<p><span class="mbc-l">المعالجة:</span> ${e(x.reply)}</p>`:''}</div>`).join('')}</section>`:''}
 <footer><small>لا تُعدّ واقعة «مثبتة» إلا بمقطع من مستندات القضية. راجع الخريطة قبل اعتمادها.</small>${dec}</footer></article>`}

/* ── الرد على لائحة الخصم بنداً بنداً ── */
const POSC={'إنكار':'bad','تسليم':'ok','تسليم جزئي':'warn','غير منتج':'neu'};
function rebutView(d,fs){
 if(ST.busy==='rebut')return runBox(d,'rebut');
 const docsT=d.docs.filter(x=>x.hasText||(x.file&&READABLE.includes(extOf(x.file))));
 const up=d.canWrite?`<label class="mbc-drop"><input type="file" id="mbcPlFile" accept="image/*,.pdf,.docx,.txt" multiple hidden><span class="mbc-di">📥</span><b>ارفع لائحة الخصم من جهازك</b><small>صورة ممسوحة (يمكن اختيار عدة صفحات بالترتيب) أو ملف ثابت التنسيق أو مستند وورد — تُقرأ على هذا الجهاز ثم يُعدّ المسبار الرد على كل بند ومطلب.</small></label>`:'';
 const pick=docsT.length?`<div class="mbc-rowb mbc-or"><small>أو اختر لائحة موجودة في مستندات القضية:</small><select class="field" id="mbcPlDoc">${docsT.map(x=>`<option value="${e(x.id)}">${e(x.title)}${x.hasText?'':' (ستُقرأ أولاً)'}</option>`).join('')}</select><button type="button" class="btn pri mbc-go" data-act="mbcRebutDoc" ${ST.busy||!d.canWrite?'disabled':''}>${MK}<span>الرد على هذه اللائحة</span></button></div>`:'';
 return `<div class="mbc-run"><p>${e(HINT.rebut)}</p>${up}${d.canWrite?`<details class="mbc-paste"${MIC.on?' open':''}><summary>✍️ أو الصق نص اللائحة أو أملِه بصوتك</summary><div class="mbc-rowb"><small>للإملاء: اضغط المايكروفون واقرأ اللائحة بنداً بنداً، ثم اضغط مرة أخرى للإيقاف.</small><button type="button" class="btn sm mbc-mic ${MIC.on?'on':''}" data-act="mbcMic">🎙️ ${MIC.on?'إيقاف الإملاء':'إملاء صوتي'}</button></div><textarea class="field" id="mbcPlText" ${window.mqDesktop&&window.mqDesktop.stt?'data-voice':''} rows="7" placeholder="الصق هنا نص لائحة الخصم كما هو، ببنوده وطلباته…"></textarea><div class="mbc-rowb"><small>يُحفظ النص في مستندات القضية باسم «لائحة الخصم (نص)».</small><button type="button" class="btn pri mbc-go" data-act="mbcRebutText" ${ST.busy?'disabled':''}>${MK}<span>الرد على هذا النص</span></button></div></details>`:''}${pick}
  <details class="mbc-opt"${ST.note.rebut?' open':''}><summary>توجيه للمسبار (اختياري)</summary><textarea class="field" id="mbcNote" data-voice="nofile" rows="2" maxlength="600" placeholder="مثلاً: الموكل ينكر استلام الدفعة الثانية، وركّز على عدم الاختصاص القيمي">${e(ST.note.rebut||'')}</textarea></details></div>
  ${fs.filter(f=>f.kind==='rebuttal').map(rebutCard).join('')||'<p class="m mbc-empty">لم يُعدّ ردّ على لائحة بعد.</p>'}`}
function rebutCard(f){const s=STAT[f.status]||STAT.proposed;
 const lawB=a=>(a||[]).length?`<div class="mbc-meta">${a.map(refBtn).join('')}</div>`:'<span class="mbc-unv">بلا سند من القاعدة — يحتاج تحقق</span>';
 const dec=f.status==='proposed'&&ST.data.canWrite?`<button type="button" class="btn sm" data-act="mbcDecide" data-v="${e(f.id)}|approved">اعتماد الردود</button><button type="button" class="btn sm" data-act="mbcDecide" data-v="${e(f.id)}|rejected">رفض</button>`:f.status!=='proposed'?`<span class="mbc-who">${s[0]} بواسطة ${e(f.decidedName||f.decidedBy)}</span>`:'';
 return `<article class="mbc-rb is-${e(f.status)}"><header><span class="mbc-di">🛡️</span><div><b>${nd(f.title)}</b>${f.summary?`<small>${nd(f.summary)}</small>`:''}</div><span class="mbc-s ${s[1]}">${s[0]}</span></header>
 ${(f.formal||[]).length?`<section class="mbc-rbs"><h4>الدفوع الشكلية</h4>${f.formal.map(x=>`<div class="mbc-fd"><div><b>${e(x.defense)}</b><span class="mbc-u ${x.strength==='قوي'?'u-l':x.strength==='ضعيف'?'u-h':'u-m'}">${e(x.strength)}</span></div><p>${e(x.basis)}</p>${lawB(x.law)}</div>`).join('')}</section>`:''}
 <section class="mbc-rbs"><h4>الرد على بنود اللائحة</h4>${(f.points||[]).map(x=>`<div class="mbc-pt2"><div class="mbc-cl"><span class="mbc-pn">البند ${e(x.n)}</span><p>${e(x.claim)}</p></div>
  <div class="mbc-rp"><span class="mbc-pos ${POSC[x.position]||'neu'}">${e(x.position)}</span><p>${e(x.reply)}</p>${lawB(x.law)}${(x.evidence||[]).length?`<div class="mbc-meta">${x.evidence.map(docChip).join('')}</div>`:''}${x.needed?`<div class="mbc-need"><span>🔎 يلزم لدعم الرد: ${e(x.needed)}</span></div>`:''}</div></div>`).join('')}</section>
 ${(f.requests||[]).length?`<section class="mbc-rbs"><h4>الرد على المطالب</h4>${f.requests.map(x=>`<div class="mbc-pt2"><div class="mbc-cl"><span class="mbc-pn">المطلب</span><p>${e(x.request)}</p></div><div class="mbc-rp"><p>${e(x.reply)}</p>${lawB(x.law)}</div></div>`).join('')}</section>`:''}
 ${(f.notes||[]).length?`<div class="mbc-notes"><b>للتحقق قبل التقديم</b><ul>${f.notes.map(n=>`<li>${e(n)}</li>`).join('')}</ul></div>`:''}
 <footer><div class="mbc-dec"><button type="button" class="btn sm pri" data-act="mbcToAnswer" data-v="${e(f.id)}" ${ST.data.canWrite?'':'disabled'}>تحويلها إلى لائحة جوابية كاملة ←</button><button type="button" class="btn sm" data-act="mbcRbSave" data-v="${e(f.id)}">حفظ الردود في المستندات</button><button type="button" class="btn sm gold" data-act="mbcRbToMakanz" data-v="${e(f.id)}" title="ينقل الردود والوقائع إلى مختبر الحُجّة لتوليد مذكرة دفاع موثّقة بالنصوص">⚖ استخدام هذا الرد في مذكرة دفاع</button><button type="button" class="btn sm" data-act="mbcRbCopy" data-v="${e(f.id)}">نسخ</button></div><div class="mbc-dec">${dec}</div></footer></article>`}
const refName=l=>'('+l.title+')';
function rebutText(f){const L=[`الرد على «${f.docTitle}»`,''];
 if((f.formal||[]).length){L.push('أولاً: الدفوع الشكلية');f.formal.forEach((x,i)=>L.push(`${i+1}. ${x.defense}: ${x.basis} ${(x.law||[]).map(refName).join(' ')}`.trim()));L.push('')}
 L.push('ثانياً: الرد على بنود اللائحة');(f.points||[]).forEach(x=>L.push(`- البند ${x.n} (${x.position}): ${x.reply} ${(x.law||[]).map(refName).join(' ')}`.trim()));
 if((f.requests||[]).length){L.push('','ثالثاً: الرد على المطالب');f.requests.forEach(x=>L.push(`- ${x.request}: ${x.reply} ${(x.law||[]).map(refName).join(' ')}`.trim()))}
 return L.join('\n')}


/* ── تشريح الحكم ── */
function judgView(d,fs){
 if(ST.busy==='judgment')return runBox(d,'judgment');
 const P=ST.judgPend,docsT=d.docs.filter(x=>x.hasText||(x.file&&READABLE.includes(extOf(x.file))));
 const pend=P?`<div class="mbc-rowb mbc-or"><small>حكم محال من قارئ الأحكام: <b>${e(P.title)}</b></small><button type="button" class="btn pri mbc-go" data-act="mbcJgRuling" ${d.canWrite?'':'disabled'}>${MK}<span>تشريح هذا الحكم</span></button><button type="button" class="btn sm" data-act="mbcJgClear">إلغاء</button></div>`:'';
 const up=d.canWrite?`<label class="mbc-drop"><input type="file" id="mbcJgFile" accept="image/*,.pdf,.docx,.txt" multiple hidden><span class="mbc-di">⚖️</span><b>ارفع حكماً من جهازك</b><small>صورة ممسوحة (عدة صفحات بالترتيب) أو ملف ثابت التنسيق أو مستند وورد — يُقرأ على هذا الجهاز ثم يُشرَّح. ولحكم من قاعدة المسبار افتحه في «الأحكام» واضغط «تشريح الحكم».</small></label>`:'';
 const pick=docsT.length?`<div class="mbc-rowb mbc-or"><small>أو اختر حكماً موجوداً في مستندات القضية:</small><select class="field" id="mbcJgDoc">${docsT.map(x=>`<option value="${e(x.id)}">${e(x.title)}${x.hasText?'':' (سيُقرأ أولاً)'}</option>`).join('')}</select><button type="button" class="btn pri mbc-go" data-act="mbcJgDoc" ${d.canWrite?'':'disabled'}>${MK}<span>تشريح هذا الحكم</span></button></div>`:'';
 return `<div class="mbc-run"><p>${e(HINT.judgment)}</p>${pend}${up}${d.canWrite?`<details class="mbc-paste"><summary>✍️ أو الصق نص الحكم</summary><textarea class="field" id="mbcJgText" rows="7" placeholder="الصق نص الحكم كاملاً"></textarea><div class="mbc-rowb"><button type="button" class="btn pri mbc-go" data-act="mbcJgText">${MK}<span>تشريح النص</span></button></div></details>`:''}${pick}
  <details class="mbc-opt"${ST.note.judgment?' open':''}><summary>توجيه للمسبار (اختياري)</summary><textarea class="field" id="mbcNote" data-voice="nofile" rows="2" maxlength="600" placeholder="مثلاً: ركّز على مسألة التقادم وهل تنطبق على وقائع الموكل">${e(ST.note.judgment||'')}</textarea></details></div>
  ${fs.filter(f=>f.kind==='judgment').map(judgCard).join('')||'<p class="m mbc-empty">لم يُشرَّح حكم بعد.</p>'}`}
const qchip=q=>q?`<blockquote class="mbc-q ${q.found?'ok':'bad'}">«${e(q.text)}» <small>${q.found?'✔ اقتباس حرفي من الحكم':'⚠ لم يُطابَق على نص الحكم — لا تعتمد عليه'}</small></blockquote>`:'';
function judgCard(f){const s=STAT[f.status]||STAT.proposed,u=f.use||{};
 const dec=f.status==='proposed'&&ST.data.canWrite?`<button type="button" class="btn sm" data-act="mbcDecide" data-v="${e(f.id)}|approved">اعتماد التشريح</button><button type="button" class="btn sm" data-act="mbcDecide" data-v="${e(f.id)}|rejected">رفض</button>`:f.status!=='proposed'?`<span class="mbc-who">${s[0]} بواسطة ${e(f.decidedName||f.decidedBy)}</span>`:'';
 const meta=[f.court,f.case_no&&'رقم '+f.case_no,f.date,f.meta].filter(Boolean).filter((x,i,a)=>a.indexOf(x)===i).map(e).join(' · ');
 const pts=(a,lb)=>(a||[]).length?`<section class="mbc-rbs"><h4>${lb}</h4>${a.map(x=>`<div class="mbc-pt2"><div class="mbc-cl"><p>${e(x.point)}</p></div><div class="mbc-rp"><p>${e(x.why)}</p></div></div>`).join('')}</section>`:'';
 return `<article class="mbc-rb is-${e(f.status)}"><header><span class="mbc-di">⚖️</span><div><b>${nd(f.title)}</b>${meta?`<small>${meta}</small>`:''}</div><span class="mbc-s ${s[1]}">${s[0]}</span></header>
 ${f.comparative?`<div class="mbc-notes"><b>مرجع للمقارنة والاستئناس</b><ul><li>${e(f.source)} — ليس ملزماً أمام المحاكم الفلسطينية.</li></ul></div>`:''}
 ${f.unverified?`<div class="mbc-notes"><b>تنبيه</b><ul><li>${f.quotesBad} من ${f.quotesAll} اقتباساً لم يُطابَق حرفياً على نص الحكم؛ راجعها على النص الأصلي قبل الاستشهاد.</li></ul></div>`:''}
 ${f.summary?`<section class="mbc-rbs"><h4>خلاصة الحكم</h4><p>${nd(f.summary)}</p>${f.parties?`<small>الأطراف: ${e(f.parties)}</small>`:''}</section>`:''}
 ${f.principle?`<section class="mbc-rbs"><h4>المبدأ المستخلص</h4><p><b>${e(f.principle)}</b></p></section>`:''}
 ${(f.facts||[]).length?`<section class="mbc-rbs"><h4>الوقائع كما أثبتها الحكم</h4>${f.facts.map(x=>`<div class="mbc-pt2"><div class="mbc-cl"><p>${e(x.fact)}</p></div>${x.quote?`<div class="mbc-rp">${qchip(x.quote)}</div>`:''}</div>`).join('')}</section>`:''}
 <section class="mbc-rbs"><h4>المسائل القانونية وما قرره الحكم فيها</h4>${(f.issues||[]).map((x,i)=>`<div class="mbc-pt2"><div class="mbc-cl"><span class="mbc-pn">المسألة ${i+1}</span><p>${e(x.issue)}</p></div><div class="mbc-rp"><p><b>القرار:</b> ${e(x.holding)}</p>${x.reasoning?`<p>${e(x.reasoning)}</p>`:''}${(x.law||[]).length?`<div class="mbc-meta">${x.law.map(l=>`<span class="mbc-doc">📜 ${e(l)}</span>`).join('')}</div>`:''}${qchip(x.quote)}</div></div>`).join('')}</section>
 ${f.result?`<section class="mbc-rbs"><h4>منطوق الحكم</h4><p>${e(f.result)}</p></section>`:''}
 ${pts(u.supports,'ما يصلح للاستشهاد به في قضية الموكل')}${pts(u.distinguish,'الفروق والقيود على الاستشهاد')}
 ${(f.notes||[]).length?`<div class="mbc-notes"><b>للتحقق قبل الاستشهاد</b><ul>${f.notes.map(n=>`<li>${e(n)}</li>`).join('')}</ul></div>`:''}
 <footer><div class="mbc-dec"><button type="button" class="btn sm" data-act="mbcJgSave" data-v="${e(f.id)}">حفظ في المستندات</button><button type="button" class="btn sm" data-act="mbcJgCopy" data-v="${e(f.id)}">نسخ</button></div><div class="mbc-dec">${dec}</div></footer></article>`}
function judgText(f){const L=[f.title,[f.court,f.case_no&&'رقم '+f.case_no,f.date].filter(Boolean).join(' · '),''];
 if(f.comparative)L.push('(مرجع للمقارنة والاستئناس وليس ملزماً)','');
 if(f.summary)L.push('الخلاصة: '+f.summary,'');if(f.principle)L.push('المبدأ: '+f.principle,'');
 if((f.facts||[]).length){L.push('الوقائع:');f.facts.forEach(x=>L.push('- '+x.fact));L.push('')}
 L.push('المسائل:');(f.issues||[]).forEach((x,i)=>{L.push(`${i+1}. ${x.issue}`,'   القرار: '+x.holding);if(x.reasoning)L.push('   التسبيب: '+x.reasoning);if((x.law||[]).length)L.push('   النصوص: '+x.law.join('، '));if(x.quote&&x.quote.found)L.push('   «'+x.quote.text+'»')});
 if(f.result)L.push('','المنطوق: '+f.result);
 const u=f.use||{};if((u.supports||[]).length){L.push('','ما يصلح للاستشهاد به:');u.supports.forEach(x=>L.push('- '+x.point+' — '+x.why))}
 if((u.distinguish||[]).length){L.push('','الفروق والقيود:');u.distinguish.forEach(x=>L.push('- '+x.point+' — '+x.why))}
 return L.join('\n')}
async function runJudg(o){const n=document.getElementById('mbcNote');if(n)ST.note.judgment=n.value;
 const r=await api('run',{task:'judgment',doc:o.doc,ruling:o.ruling,note:ST.note.judgment});ST.data=r;toast('اكتمل تشريح الحكم')}
async function judgGo(fn){try{if(!(await ensureEnabled()))return}catch(x){return toast(x.message)}
 ST.busy='judgment';ST.stage=THINK[0];paint();think(true);try{await fn()}catch(x){toast(x.message)}think(false);ST.busy='';paint()}
A.mbcJgRuling=()=>{const P=ST.judgPend;if(!P)return;judgGo(async()=>{await runJudg({ruling:P.ruling});ST.judgPend=null})};
A.mbcJgClear=()=>{ST.judgPend=null;paint()};
A.mbcJgDoc=()=>{const sel=document.getElementById('mbcJgDoc'),id=sel&&sel.value;if(!id)return;
 judgGo(async()=>{const x=ST.data.docs.find(d=>String(d.id)===String(id));if(x&&!x.hasText){if(!(await readOne(id,true)))throw new Error('تعذّرت قراءة الحكم.')}await runJudg({doc:id})})};
A.mbcJgText=()=>{const ta=document.getElementById('mbcJgText'),text=String(ta&&ta.value||'').trim();if(text.replace(/\s/g,'').length<200)return toast('الصق نص الحكم كاملاً (200 حرف على الأقل).');
 judgGo(async()=>{const did='d'+Date.now().toString(36);docs.push({id:did,k:ST.k,title:'حكم (نص) — '+new Date().toISOString().slice(0,10),kind:'حكم',date:new Date().toISOString().slice(0,10),src:'لصق في المسبار',pages:1,shared:false});
  MQ.saveState();if(MQ.flush)await MQ.flush();ST.data=await api('doctext',{doc:did,text,via:'manual'});await runJudg({doc:did})})};
A.mbcJgPick=async(v,el)=>{const files=[...((el&&el.files)||[])];if(!files.length)return;el.value='';
 judgGo(async()=>{const texts=[],stored=[];
  for(let i=0;i<files.length;i++){const f=files[i],ext=extOf(f.name),url=URL.createObjectURL(f);
   window.MQ_extractStage=t=>setStage('يقرأ '+(files.length>1?'الصفحة '+(i+1)+' من '+files.length:'الحكم')+': '+t);
   try{const r=await MQ_extract(url,ext);texts.push(String(r.text||'').trim())}finally{URL.revokeObjectURL(url);window.MQ_extractStage=null}
   setStage('يحفظ الحكم في مستندات القضية…');
   const up=await fetch('/api/admin/case-file?name='+encodeURIComponent(f.name),{method:'POST',headers:{'content-type':f.type||'application/octet-stream'},credentials:'same-origin',body:f});const j=await up.json().catch(()=>({}));if(!up.ok)throw new Error(j.error||'تعذّر حفظ الملف');stored.push(j.file)}
  const text=texts.filter(Boolean).join('\n\n');if(text.replace(/\s/g,'').length<200)throw new Error('لم يُقرأ نص كافٍ من الحكم. جرّب صورة أوضح أو ملف PDF.');
  const did='d'+Date.now().toString(36),name=files[0].name.replace(/\.[^.]+$/,'');
  docs.push({id:did,k:ST.k,title:'حكم — '+name,kind:'حكم',date:new Date().toISOString().slice(0,10),src:'رفع إلى المسبار',pages:files.length,shared:false,file:stored[0],files:stored});
  MQ.saveState();if(MQ.flush)await MQ.flush();ST.data=await api('doctext',{doc:did,text,via:'ocr'});ST.stage=THINK[0];await runJudg({doc:did})})};
document.addEventListener('change',ev=>{if(ev.target&&ev.target.id==='mbcJgFile')A.mbcJgPick(null,ev.target)});
A.mbcJgCopy=id=>{const f=ST.data.findings.find(x=>x.id===id);if(f)navigator.clipboard.writeText(judgText(f)).then(()=>toast('نُسخ التشريح'),()=>toast('تعذّر النسخ'))};
A.mbcJgSave=id=>{const f=ST.data.findings.find(x=>x.id===id);if(!f||typeof docs==='undefined')return;if(docs.some(d=>d.mbFinding===f.id))return toast('التشريح محفوظ في مستندات القضية');
 docs.push({id:'d'+Date.now().toString(36),k:ST.k,title:'تشريح '+f.docTitle+' (المِسْبار)',kind:'مذكرة',date:new Date().toISOString().slice(0,10),src:'المِسْبار',pages:1,shared:false,mbFinding:f.id,text:judgText(f)});MQ.saveState();toast('حُفظ التشريح في مستندات القضية')};
/* من قارئ الأحكام: يفتح تبويب المسبار في القضية المختارة على «تشريح الحكم» */
window.MQ_judgOpen=(kid,ruling,title)=>{ST.judgPend={ruling:Number(ruling),title:String(title||'حكم')};ST.sub='judgment';if(ST.k!==kid){ST.k=null;ST.data=null}};

function clientCard(f){const s=STAT[f.status]||STAT.proposed,sent=f.status==='approved'&&/أُرسلت/.test(f.note||'');
 return `<article class="mbc-cm is-${e(f.status)}"><header><span class="mbc-di">💬</span><b>${nd(f.title)}</b><span class="mbc-s ${s[1]}">${sent?'أُرسلت عبر البوابة':s[0]}</span></header>
 <textarea class="field mbc-cmt" id="mbcCm_${e(f.id)}" rows="6" ${sent?'readonly':''}>${e(f.text||'')}</textarea>
 <footer><small>${sent?'أرسلها '+e(f.decidedName||f.decidedBy)+' · '+e(String(f.decidedAt||'').slice(0,16).replace('T',' ')):'راجع الرسالة وعدّلها قبل الإرسال؛ تصل إلى الموكل في تطبيقه.'}</small><div class="mbc-dec">${!sent&&ST.data.canWrite?`<button type="button" class="btn sm pri" data-act="mbcSendClient" data-v="${e(f.id)}">إرسال عبر البوابة</button>`:''}<button type="button" class="btn sm" data-act="mbcCopyCm" data-v="${e(f.id)}">نسخ</button></div></footer></article>`}

function draftView(d,fs){const ex=new Set(d.draftExec||[]),FIT=d.draftFit||{},fitOf=id=>(FIT[id]||{}).fit||'';
 const byFit=arr=>[...arr].sort((a,b)=>({fit:0,'':1,misfit:2}[fitOf(a[0])])-({fit:0,'':1,misfit:2}[fitOf(b[0])]));
 /* القضية التنفيذية: تُقدَّم أوراق التنفيذ ولا تُقترح «لائحة دعوى»؛ وغيرها يُقترح له بحسب صفة الموكل */
 const rec=d.exec?'':/مدع[يى]\s*عليه|مدعى عليها|مستأنف ضده/.test(d.role||'')?'answer':'claim';
 const tile=([id,lb])=>`<button type="button" class="mbc-dt ${ST.dtype===id?'on':''}${fitOf(id)==='misfit'?' mis':''}" data-act="mbcDT" data-v="${id}"${fitOf(id)==='misfit'?' title="لا توافق صفة الموكل المسجّلة"':''}><span class="mbc-di">${DICON[id]||'📄'}</span><b>${e(lb)}</b><small>${e(DDESC[id]||'')}</small>${id===rec?'<i>مقترح لصفة الموكل</i>':fitOf(id)==='fit'?'<i>توافق صفة الموكل</i>':fitOf(id)==='misfit'?'<i style="color:#9a3412">لا توافق صفة الموكل</i>':''}${id==='exec_request'&&(d.execOngoing||[]).length?'<i style="color:#9a3412">⚠ التنفيذ جارٍ في هذا الملف</i>':''}</button>`;
 const all=Object.entries(d.drafts||{}),gS=byFit(all.filter(([id])=>!ex.has(id))),gX=byFit(all.filter(([id])=>ex.has(id)));
 const grp=(lb,arr,note)=>arr.length?`<h4 class="mbc-dgh">${lb}${note?` <small>${note}</small>`:''}</h4><div class="mbc-dts">${arr.map(tile).join('')}</div>`:'';
 const tiles=gX.length?(d.exec?grp('أوراق التنفيذ',gX,'هذه قضية تنفيذية')+grp('أوراق الدعوى',gS,'⚠ صيغ دعوى حقوقية؛ قد لا تلائم ملفاً تنفيذياً'):grp('أوراق الدعوى',gS)+grp('أوراق التنفيذ',gX)):`<div class="mbc-dts">${gS.map(tile).join('')}</div>`;
 const list=fs.filter(f=>f.kind==='draft').map(draftCard).join('');
 return `${tiles}${runBox(d,'draft')}${list||'<p class="m mbc-empty">لا مسودات بعد. اختر نوع الورقة ثم اضغط «صياغة».</p>'}`}
/* شريط تحذير المسودة: صيغت رغم تنبيه الحاجز، أو تسرّبت إلى نصها ألفاظ تحليل. يبقى معها في العرض وعند الحفظ في المستندات. */
/* تنبيه «محرك التحقق» لا يُعرض إلا للمواد التي تُذكر فعلاً في متن الورقة (ظهر حياً 2026-11-13: المادة 84 جاءت من المراجع المسترجعة ولم يستشهد بها أحد فملأت الشاشة بتنبيه أحمر) */
const vOf=f=>{const v=f.verify||{},tx=String(f.text||'');if(!tx)return v;const cited=x=>x.n==null||new RegExp('ماد[^\\n]{0,60}?\\(\\s*'+x.n+'\\s*(?:/[^)]{1,6})?\\)').test(tx);return {...v,verified:(v.verified||[]).filter(cited)}};
const draftFlags=f=>{const g=(f.guard||[]).map(x=>'صيغت رغم تنبيه: '+x),lk=f.leaksV>=2?(f.leaks||[]):[];const by={};for(const x of lk)(by[x.why]=by[x.why]||[]).push(x.n);const am=f.amended||[];if(am.length)g.push(((ST.data&&ST.data.amdWarn)||'تنبيه: نص معدَّل')+' المراجع المعنية: '+am.map(x=>x.title+' ('+x.note+(x.cited?'؛ مستشهد به في الورقة':'')+')').join('؛ ')+'.');const lv=vOf(f),lvl=x=>(x.n!=null?'المادة ('+x.n+') من ':'مادة لم يُلتقط رقمها من ')+x.title;if((lv.missing||[]).length)g.push('محرك التحقق: لا نص نافذ معتمد لـ'+lv.missing.map(lvl).join('؛ ')+' — حُجب نصها السابق عن النموذج؛ يُطابق النص النافذ من الجريدة الرسمية.');if((lv.verified||[]).length)g.push('محرك التحقق: استُعمل النص النافذ المعتمد من المستشار لـ'+lv.verified.map(x=>lvl(x)+(x.repealed?' (ملغاة)':'')).join('؛ ')+' — طابقه مع الورقة. '+(lv.typo||'')+'.');for(const [why,ns] of Object.entries(by)){const u=[...new Set(ns.filter(Boolean))];g.push(why+(u.length?' — البنود: '+u.join('، '):'')+'.')}return g};
/* «قارن في المرجع الإلكتروني للجريدة الرسمية» (قرار المستشار 2026-11-13: المصدر الدائم للتحقق بدل مقام): رابط فقط يفتحه المستخدم في متصفحه، بلا سحب ولا دخول */
const MUQ_URL='http://muqtafi.birzeit.edu/Legislation/ConsLegSearch.aspx?mid=0',MJR_BASE='https://mjr.ogb.gov.ps/MergedLegislations',MJR_NAMES={11154:'أصول المحاكمات',11153:'التنفيذ',11157:'البينات',11151:'العمل'};
const mjrUrl=id=>id==11154?MJR_BASE+'/ViewText/92/'+encodeURIComponent('قانون-أصول-المحاكمات-المدنية-والتجارية-رقم-2-لسنة-2001م-فلسطين'):MJR_NAMES[id]?MJR_BASE+'/Index?LegislationTitle='+encodeURIComponent(MJR_NAMES[id])+'&LegislationTypeId=&CatagoryId=&DecreeText=':'';
const mjrLinks=f=>{const v=vOf(f),by=new Map();for(const x of [...(v.verified||[]),...(v.missing||[])]){const u=mjrUrl(x.lawId);if(!u)continue;if(!by.has(x.lawId))by.set(x.lawId,{u,ns:[]});if(x.n!=null&&!by.get(x.lawId).ns.includes(x.n))by.get(x.lawId).ns.push(x.n)}
 return by.size?`<div class="mbc-mjr" style="margin:6px 0 10px;font-size:12.5px;line-height:1.9;color:var(--mq-slate,#5A6B80)">قارن النص الموحّد (يُفتح في المتصفح): <a href="${MUQ_URL}" target="_blank" rel="noopener noreferrer">المقتفي</a> · المرجع الإلكتروني للجريدة الرسمية — ${[...by.entries()].map(([id,x])=>`<a href="${x.u}" target="_blank" rel="noopener noreferrer">قانون ${e(MJR_NAMES[id])}</a>${x.ns.length?' (م'+x.ns.map(e).join('، م')+')':''}`).join(' · ')}</div>`:''};
const draftWarn=f=>{const g=draftFlags(f);return (g.length?`<div class="mbc-dwarn" role="alert"><b>⚠ لا تُقدَّم هذه المسودة قبل معالجة الآتي</b><ul>${g.map(x=>`<li>${e(x)}</li>`).join('')}</ul></div>`:'')+mjrLinks(f)};
function draftCard(f){const s=STAT[f.status]||STAT.proposed,lb=(ST.data.drafts||{})[f.dtype]||'مسودة',saved=typeof docs!=='undefined'&&docs.some(x=>x.mbFinding===f.id);
 const dec=f.status==='proposed'&&ST.data.canWrite?`<button type="button" class="btn sm" data-act="mbcDecide" data-v="${e(f.id)}|approved">اعتماد</button><button type="button" class="btn sm" data-act="mbcDecide" data-v="${e(f.id)}|rejected">رفض</button>`:f.status!=='proposed'?`<span class="mbc-who">${s[0]} بواسطة ${e(f.decidedName||f.decidedBy)}</span>`:'';
 const first=cleanDraft(f).split('\n').filter(l=>l.trim()).slice(0,4).join(' ').slice(0,200);
 return `<article class="mbc-draft mbc-dcompact is-${e(f.status)}"><header><span class="mbc-di">${DICON[f.dtype]||'📄'}</span><b>${e(lb)}</b><span class="mbc-s ${s[1]}">${s[0]}</span><small>${e(String(f.at).slice(0,16).replace('T',' '))} · ${e(f.byName||f.by)}</small></header>
 ${draftWarn(f)}<p class="mbc-dex">${e(first)}…</p>
 <footer><div class="mbc-dec"><button type="button" class="btn sm pri" data-act="mbcDraftOpen" data-v="${e(f.id)}">📖 عرض المسودة</button>${ST.data.canWrite?`<button type="button" class="btn sm" data-act="mbcSaveDraft" data-v="${e(f.id)}" >${saved?'✓ محفوظة · افتحها في المستندات':'حفظ في مستندات القضية'}</button>`:''}<button type="button" class="btn sm" data-act="mbcCopyDraft" data-v="${e(f.id)}">نسخ</button></div><div class="mbc-dec">${dec}</div></footer></article>`}
/* المسودة في نافذة منبثقة بعرض مريح (بدل شريط تمرير داخل بطاقة ضيقة) */
A.mbcDraftOpen=id=>{const f=ST.data.findings.find(x=>x.id===id);if(!f)return;const lb=(ST.data.drafts||{})[f.dtype]||'مسودة',saved=typeof docs!=='undefined'&&docs.some(x=>x.mbFinding===f.id);
 document.getElementById('modal').innerHTML=`<div class="modal-bg" data-act="close"><div class="modal mbc-smodal mbc-dwide" role="dialog" aria-label="${e(lb)}"><div class="head"><div><h1 style="font-size:22px">${DICON[f.dtype]||'📄'} ${e(lb)}</h1><small class="m">أعدّها المسبار لـ ${e(f.byName||f.by)} · ${e(String(f.at).slice(0,16).replace('T',' '))} — مسودة تُراجع قبل الاعتماد.</small></div><button class="btn sm" data-act="close">إغلاق ✕</button></div>
 ${draftWarn(f)}<div class="mbc-dbody"><div class="mbc-paper mbc-sbody mbc-dpaper">${richText(fillBlanks(f.text||'',f),f)}</div>
 <aside class="mbc-dside">${f.notes?`<div class="mbc-notes"><b>ملاحظات المسبار للمراجعة قبل التقديم</b>${window.MQ_notesFold?MQ_notesFold(f.notes,t=>richText(t,f)):richText(f.notes,f)}</div>`:''}
 ${(f.law||[]).length?`<div class="mbc-refs">${f.law.map(refBtn).join('')}</div>`:''}</aside></div>
 <div class="mk-dmact">${ST.data.canWrite?`<button type="button" class="btn pri" data-act="mbcSaveDraft" data-v="${e(f.id)}" >${saved?'✓ محفوظة · افتحها في المستندات':'💾 حفظ في مستندات القضية'}</button>`:''}${blanksOf(f.text).length?`<button type="button" class="btn" data-act="mbcFill" data-v="${e(f.id)}" ${ST.data.canWrite?'':'disabled'}>✍ تعبئة الفراغات (${openBlanks(f).length?'بقي '+openBlanks(f).length+' من '+blanksOf(f.text).length:'مكتملة · '+blanksOf(f.text).length})</button>`:''}<button type="button" class="btn" data-act="mbcViewDraft" data-v="${e(f.id)}">شاشة كاملة وطباعة</button><button type="button" class="btn" data-act="mbcCopyDraft" data-v="${e(f.id)}">نسخ</button></div></div></div>`};

function docsView(d){
 if(!d.docs.length)return '<p class="m mbc-empty">لا مستندات في هذه القضية بعد. أضف المستندات من «سجل القضية».</p>';
 const can=d.canWrite&&typeof window.MQ_extract==='function';
 const pend=d.docs.filter(x=>!x.hasText&&x.file&&READABLE.includes(extOf(x.file)));
 return `<div class="mbc-run"><p>يقرأ المسبار المستندات على هذا الجهاز دون إنترنت: نص المستند الثابت مباشرة، والصفحات الممسوحة والصور بالتعرّف على النص العربي، وملفات وورد. لا يخرج الملف من المكتب.</p>
 ${can&&pend.length?`<div class="mbc-rowb"><small>${pend.length} مستند قابل للقراءة لم يُقرأ بعد.</small><button type="button" class="btn pri" data-act="mbcReadAll" ${ST.busy?'disabled':''}>قراءة كل المستندات غير المقروءة</button></div>`:''}</div>
 <div class="mbc-rowb mbc-dsearch"><label>🔎 ابحث برقم المستند أو عنوانه<input class="field" id="mbcDocQ" value="${e(ST.dq||'')}" placeholder="مثال: 2 أو الفواتير" autocomplete="off"></label><small class="m">الرمز D1 الذي يذكره المسبار يعني «المستند 1» في هذا الجدول (بترتيبه هنا).</small></div>
 <table class="mbc-tbl"><thead><tr><th>الرقم</th><th>المستند</th><th>النوع</th><th>التاريخ</th><th>النص</th><th></th></tr></thead><tbody>
 ${d.docs.map((x,i)=>({x,n:i+1})).filter(({x,n})=>{const q=String(ST.dq||'').trim();if(!q)return true;const qn=q.replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c));return /^\d+$/.test(qn)?String(n)===qn:String(x.title||'').toLowerCase().includes(q.toLowerCase())||ordA(n).includes(q)}).map(({x,n})=>{const ext=extOf(x.file),st=ST.rd[x.id];return `<tr><td><b class="mbc-dn">${ordA(n)}</b><small class="m">D${n}</small></td><td><b>${e(x.title)}</b></td><td>${e(x.kind)}</td><td>${e(x.date)}</td>
  <td>${st?`<span class="mbc-prog">${e(st)}</span>`:x.hasText?(x.quality&&x.quality.weak?`<span class="mbc-weak" style="color:#9a3412;font-weight:700" title="نسبة الكلمات السليمة ${x.quality.good}٪${x.quality.conf!=null?' · ثقة القراءة '+x.quality.conf+'٪':''}. لا يُرسل نصه إلى عقل المسبار؛ صحّحه يدوياً أو أعد قراءته.">⚠ قراءة ضعيفة · ${Number(x.chars).toLocaleString('en')} حرف · لا يُرسل</span>`:`<span class="mbc-ok">✓ ${Number(x.chars).toLocaleString('en')} حرف · ${e(window.MQ_AR.value(VIA[x.via]||x.via,"via"))}</span>`):x.file?(READABLE.includes(ext)?'<span class="m">لم يُقرأ</span>':'<span class="m">نوع لا يُقرأ آلياً</span>'):'<span class="m">لا ملف مرفق</span>'}</td>
  <td>${can&&x.file&&READABLE.includes(ext)&&!st?`<button type="button" class="btn sm" data-act="mbcRead" data-v="${e(x.id)}">${x.hasText?'إعادة القراءة':'قراءة'}</button>`:''}${d.canWrite&&(!x.hasText||(x.quality&&x.quality.weak)||x.via==='manual')?`<button type="button" class="btn sm" data-act="mbcManual" data-v="${e(x.id)}" title="اكتب نص المستند أو خلاصته بنفسك؛ يُعتمد بدل القراءة الآلية">✎ ${x.via==='manual'?'تعديل النص اليدوي':'إدخال النص يدوياً'}</button>`:''}${x.file?`<button type="button" class="btn sm" data-act="mbcOrig" data-v="${e(x.id)}">📄 الأصل</button>`:''}${docBtns(x)}</td></tr>`}).join('')}</tbody></table>`}

function logView(d){
 if(!d.sends.length)return '<p class="m mbc-empty">لم يُرسل شيء من هذه القضية للتحليل.</p>';
 const hid=h=>Object.entries(h||{}).map(([k,n])=>window.MQ_AR.field(k)+' '+n).join('، ')||'لا شيء';
 return `<p class="m">كل إرسال لعقل المسبار الواعي من هذه القضية مسجّل هنا وفي سجل التدقيق.</p><table class="mbc-tbl"><thead><tr><th>الوقت</th><th>المستخدم</th><th>المهمة</th><th>حجم المرسل</th><th>مستندات</th><th>مراجع</th><th>بيانات أُخفيت</th></tr></thead><tbody>
 ${d.sends.map(s=>`<tr><td>${e(String(s.at).slice(0,16).replace('T',' '))}</td><td>${e(s.by)}</td><td>${e(d.tasks[s.task]||s.task)}</td><td>${Number(s.chars).toLocaleString('en')} حرف</td><td>${s.docs}</td><td>${s.refs}</td><td>${e(hid(s.hidden))}</td></tr>`).join('')}</tbody></table>`}

/* ── الأوامر ── */
A.mbcReload=()=>load(ST.k);
A.mbcSub=v=>{ST.sub=v;paint();const b=document.getElementById('mbcBox');if(b)b.scrollIntoView({block:'nearest',behavior:'smooth'})};
const ENABLE_MSG='تفعيل التحليل لهذه القضية:\n\n• يقرأ عقل المسبار الواعي ملف القضية ومقاطع مختارة من مستنداتها عند طلب التحليل فقط.\n• تُخفى أرقام الهويات والحسابات والهواتف والبريد قبل الإرسال.\n• يُسجَّل كل إرسال في سجل القضية وسجل التدقيق.\n\nهل تريد التفعيل؟';
A.mbcEnable=async(v,el)=>{const on=!!(el&&el.checked);
 if(on&&!true){if(el)el.checked=false;return}
 try{ST.data=await api('enable',{on});toast(on?'فُعّل التحليل لهذه القضية':'أُوقف التحليل لهذه القضية')}catch(x){toast(x.message)}paint()};
A.mbcRun=async t=>{if(!ST.data||ST.busy)return false;const epoch=caseEpoch,kid=ST.k;const active=()=>epoch===caseEpoch&&String(ST.k)===String(kid);const n=document.getElementById('mbcNote');ST.note[t]=n?n.value:'';const engine=document.getElementById('mbcHujjaEngine')?.value||'';if(['strategy','mizan'].includes(t)&&ST.data.hujja?.mode==='manual'&&!engine){toast('اختر محرك الحجة أولاً');return false;}
 if(t==='strategy'&&ST.data&&ST.data.conflict){toast(ST.data.conflict.message);const b=document.querySelector('.mbc-conflict');if(b)b.scrollIntoView({block:'center',behavior:'smooth'});return}
 if(!ST.data.enabled){if(!true)return;try{const enabled=await api('enable',{k:kid,on:true});if(!active())return false;ST.data=enabled}catch(x){if(active())toast(x.message);return false}}
 let succeeded=false;ST.busy=t;ST.stage=THINK[0];paint();let i=0;clearInterval(thinkT);thinkT=setInterval(()=>{i=(i+1)%THINK.length;ST.stage=THINK[i];const el=document.getElementById('mbcStage');if(el){el.classList.remove('in');void el.offsetWidth;el.textContent=ST.stage;el.classList.add('in')}},2200);
 try{
  /* قراءة المستندات غير المقروءة أولاً، على هذا الجهاز */
  const ids=typeof window.MQ_extract==='function'?ST.data.docs.filter(x=>!x.hasText&&x.file&&READABLE.includes(extOf(x.file))).map(x=>x.id):[];
  for(const id of ids){if(!active())return false;await readOne(id,true);if(!active())return false;}
  if(t==='draft'&&!ST.dtype)throw new Error('اختر نوع الورقة أولاً.');
  const rq={k:kid,task:t,engine,note:ST.note[t],dtype:t==='draft'?ST.dtype:undefined};let r;
  /* حاجز الصياغة: الخادم يوقف الطلب ويشرح السبب؛ لا يُرسل شيء إلا بتأكيد صريح */
  try{r=await api('run',rq)}catch(x){if(!active())return false;if(!(x.j&&x.j.needConfirm))throw x;
   /* لم يُرسل شيء: يُخفى شريط العمل أثناء السؤال، ثم يعود إن أكّد المحامي */
   ST.busy='';paint();const ok=await mbcConfirm('تنبيه قبل الصياغة',x.j.guards||[],'صياغة مع ذلك',window.MQ_easeFixes?MQ_easeFixes(x.j.guards||[]):[]);
   /* زر إصلاح: لم يُرسل شيء؛ يُفتح مكان الإصلاح وتُستأنف الصياغة بعده */
   if(!active())return false;if(typeof ok==='string'){clearInterval(thinkT);ST.busy='';paint();if(window.MQ_easeFix)MQ_easeFix(ok.slice(4),t);return}
   if(!ok)throw new Error('أُلغيت الصياغة؛ لم يُرسل شيء.');
   ST.busy=t;paint();r=await api('run',{...rq,confirm:true})}
  if(!active())return false;ST.data=r;ST.ff='';succeeded=true;
  toast(t==='facts'?'بُنيت خريطة الوقائع':'أضاف المسبار '+r.added+(r.added===1?' نتيجة':' نتائج')+' للمراجعة')}
 catch(x){if(active()){toast(x.message);if(x.j&&x.j.needEnable)load(ST.k)}}
 if(active()){clearInterval(thinkT);ST.busy='';paint();}return active()&&succeeded};
A.mbcDT=async v=>{const f=((ST.data&&ST.data.draftFit)||{})[v];
 if(f&&f.fit==='misfit'){const alt=f.alt&&((ST.data.drafts||{})[f.alt]);const ok=await mbcConfirm('تنبيه: الصيغة لا توافق صفة الموكل',[f.why,alt?'اضغط «إلغاء» للرجوع واختيار «'+alt+'»، أو تابع إن كانت الحالة خاصة (دعوى متقابلة مثلاً) أو صحّح صفة الموكل في بطاقة القضية إن كانت هي الخطأ.':'تابع فقط إن كانت الحالة خاصة، أو صحّح صفة الموكل في بطاقة القضية.'],'متابعة مع ذلك',[alt&&{id:'alt',label:'اختر «'+alt+'»'},{id:'role',label:'✎ صحّح صفة الموكل'}].filter(Boolean));
  if(typeof ok==='string'){if(ok==='fix:alt'){ST.dtype=f.alt;paint()}else if(window.MQ_easeFix)MQ_easeFix('role');return}
  if(!ok){if(f.alt&&(ST.data.drafts||{})[f.alt]){ST.dtype=f.alt;paint()}return}}
 ST.dtype=v;paint()};
/* بعد إصلاح سبب التنبيه (رفع لائحة الخصم مثلاً): يُعاد تحميل بيانات القضية ثم تُستأنف المهمة */
A.mbcReloadRun=async t=>{try{await load(ST.k)}catch(x){}A.mbcRun(t)};
/* حفظ المسودة في مستندات القضية: المراجع الداخلية [M..] و[D..] تُستبدل بأسمائها */
const EXH=/\(مبرز: [^)]*\)/g;
/* تخفيف الإحالات: لا مبرز في سطور الديباجة وبيانات الأطراف، ولا تكرار للمبرز نفسه في السطر، وثلاثة على الأكثر */
const thinExh=t=>String(t).split('\n').map(l=>{if(!EXH.test(l))return l;EXH.lastIndex=0;if(/رقم القضية|هوية رقم|وكيله|^\s*(?:\d+[.)]\s*)?(?:وكيل|المحامي)|الوكالة الخاصة المرفقة/.test(l))return l.replace(EXH,'').replace(/\s+([،.])/g,'$1').replace(/[ \t]{2,}/g,' ').trimEnd();const seen=new Set();let n=0;return l.replace(EXH,m=>seen.has(m)||++n>3?'':(seen.add(m),m))}).join('\n');
/* فراغات المسودة [..]: خانات يملؤها المحامي قبل التصدير (2026-11-13). القيم تُحفظ مع القضية؛ النموذج لا يملأ شيئاً. */
const BLANK=/\[(?![DM]\d)([^\[\]\n]{1,90})\]/g;
const blanksOf=t=>{const out=[];String(t||'').replace(BLANK,(m)=>{if(!out.includes(m))out.push(m);return m});return out};
const fillsOf=f=>{const k=kObj();return (k&&k.mbFill&&k.mbFill[f.id])||{}};
const fillBlanks=(t,f)=>{const v=fillsOf(f);return String(t||'').replace(BLANK,m=>v[m]&&String(v[m]).trim()?String(v[m]).trim():m)};
const openBlanks=f=>{const v=fillsOf(f);return blanksOf(f.text).filter(b=>!(v[b]&&String(v[b]).trim()))};
const cleanDraft=f=>thinExh(fillBlanks(cleanDraft0(f),f));
const cleanDraft0=f=>String(f.text||'').replace(/\[((?:\s*(?:المستند\s+)?D?\d+(?:\.\d+)?\s*[،,؛]?)+)\]/g,(m,g)=>{const ts=g.match(/\d+(?:\.\d+)?/g)||[];if(!/D|المستند/.test(g))return m;const seen=new Set();return ts.map(t=>{const tag='D'+t,x=(f.evidence||[]).find(v=>v.tag===tag||String(v.tag).split('.')[0]==='D'+t.split('.')[0]);const lb=x?x.title:'';if(!lb||seen.has(lb))return '';seen.add(lb);return '(مبرز: '+lb+')'}).join('')}).replace(/(?:المستند\s+)?(?<![\w\[])D(\d+)(?:\.(\d+))?(?![\w\]])/g,(m,n)=>'المستند '+n).replace(/\[M(\d+)\]/g,(m,n)=>{const x=(f.law||[]).find(r=>r.id===Number(n));return x?'('+x.title+')':''}).replace(/\[(D\d+(?:\.\d+)?)\]/g,(m,t)=>{const x=(f.evidence||[]).find(v=>v.tag===t);return x?'(مبرز: '+x.title+')':''}).replace(/^#{1,4}\s*/gm,'').replace(/\*\*([^*]+)\*\*/g,'$1').replace(/[ \t]+\n/g,'\n').trim();
/* اسم المسودة الحقيقي: «لائحة دعوى» قد تكون في نصها لائحة استئناف، فيُسمّى المستند بما هو عليه ليسهل إيجاده */
function draftLabel(f){const base=(ST.data.drafts||{})[f.dtype]||'مسودة';const head=String(cleanDraft(f)||'').slice(0,900);if(f.dtype==='claim'&&/المستأنف/.test(head)&&/الاستئناف/.test(head))return 'لائحة استئناف';return base}
A.mbcSaveDraft=id=>{const f=ST.data.findings.find(x=>x.id===id);if(!f||typeof docs==='undefined')return;
 const leftB=openBlanks(f).length;
 if(docs.some(d=>d.mbFinding===f.id))return A.mbcGoDocs();
 const did='d'+Date.now().toString(36);const dLbl=draftLabel(f),dK=kObj();docs.push({id:did,k:ST.k,title:dLbl+(dK&&dK.no?' — '+dK.no:'')+' (مسودة المِسْبار)',kind:dLbl,date:new Date().toISOString().slice(0,10),src:'المِسْبار',pages:1,shared:false,aiDraft:true,mbFinding:f.id,text:(draftFlags(f).length?'⚠ مسودة غير صالحة للتقديم قبل المراجعة:\n'+draftFlags(f).map(x=>'- '+x).join('\n')+'\n\n———\n\n':'')+cleanDraft(f),refs:(f.law||[]).map(x=>({id:x.ref,title:x.title,src:x.source}))});
 if(window.MQ&&MQ.saveState)MQ.saveState();paint();if(document.querySelector('.mbc-smodal'))A.mbcDraftOpen(id);toast(leftB?'حُفظت المسودة وفيها '+leftB+' فراغاً غير معبأ — عبّئها قبل التقديم':'حُفظت المسودة في مستندات القضية؛ يمكنك تعديلها من «المستندات»')};
A.mbcViewDraft=id=>{const f=ST.data.findings.find(x=>x.id===id);if(f&&A.ftOpen)A.ftOpen({title:ST.data.drafts[f.dtype]||'مسودة',sub:'مسودة المِسْبار — تُراجع قبل الاعتماد',text:cleanDraft(f)})};
/* أزرار المستندات في عقل القضية: فتح / تعديل / طباعة / Word / واتساب / حذف */
const locDoc=id=>typeof docs!=='undefined'?docs.find(d=>String(d.id)===String(id)):null;
const hasTxt=d=>!!d&&typeof d.text==='string'&&d.text.trim().length>0;
const isDraftDoc=d=>!!d&&d.shared!==true&&!!(d.aiDraft||d.mbFinding||d.tplStatus==='draft'||d.templateStatus==='draft');
const canEditDocs=()=>!!(ST.data&&ST.data.canWrite);
const escH=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const persist=()=>Promise.resolve(window.MQ&&MQ.saveState&&MQ.saveState()).catch(()=>{}).then(()=>new Promise(r=>setTimeout(r,500))).then(()=>load(ST.k));
function docBtns(x){const d=locDoc(x.id);if(!d)return '';
 const b=(a,t)=>'<button type="button" class="btn sm" data-act="'+a+'" data-v="'+e(x.id)+'">'+t+'</button>';
 const w=canEditDocs(),has=hasTxt(d)||!!d.file;
 return '<span class="mbc-dbt" style="display:inline-flex;flex-wrap:wrap;gap:4px;margin-inline-start:6px">'+(has?b('mbcDocOpen','فتح'):'')+(w?b('mbcDocEdit','تعديل'):'')+(has?b('mbcDocPrint','طباعة'):'')+(hasTxt(d)?b('mbcDocWord','وورد'):'')+b('mbcDocWa','واتساب')+(w?b('mbcDocDel','حذف'):'')+'</span>'}
function docHtml(d,draft){const body=String(d.text||'').replace(/\r/g,'').split('\n').map(l=>l.trim()?'<p>'+escH(l)+'</p>':'<p>&nbsp;</p>').join('');
 return '<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>'+escH(d.title)+'</title><style>body{font-family:"Traditional Arabic",Arial,sans-serif;font-size:16pt;line-height:1.8;direction:rtl;text-align:right;margin:2cm}p{margin:0 0 6pt}h1{font-size:18pt;text-align:center}.w{border:1px solid #999;padding:4pt;font-size:11pt;text-align:center;margin-bottom:10pt}</style></head><body dir="rtl">'+(draft?'<div class="w">مسودة غير معتمدة — تُراجع قبل الإيداع</div>':'')+'<h1>'+escH(d.title)+'</h1>'+body+'</body></html>'}
A.mbcDocOpen=async id=>{const d=locDoc(id);if(!d)return;
 if(hasTxt(d)){if(A.ftOpen)A.ftOpen({title:d.title,sub:isDraftDoc(d)?'مسودة غير معتمدة — تُراجع قبل الاعتماد':(d.kind||''),text:d.text,file:d.file||''});return}
 /* نص مستندات ميزان والملفات المرفوعة يُحفظ على الخادم بعد قراءته: يُعرض داخل التطبيق، ومعه زر الملف الأصلي (2026-11-13) */
 let t=null;try{const r=await fetch('/api/admin/misbar/case/doctext?k='+encodeURIComponent(ST.k||d.k||'')+'&doc='+encodeURIComponent(id),{credentials:'same-origin'});const j=await r.json().catch(()=>({}));if(r.ok&&String(j.text||'').trim())t=j}catch(x){}
 if(t&&A.ftOpen){A.ftOpen({title:d.title,sub:(d.kind?d.kind+' · ':'')+'النص المقروء على هذا الجهاز ('+t.text.length.toLocaleString('en')+' حرفاً) — قد لا يطابق الأصل حرفياً؛ قارن بالملف الأصلي',text:t.text,file:d.file||''});return}
 if(d.file){if(window.MQ_viewFile&&await MQ_viewFile(d.file,d.title))return;if(window.MQ_openMedia)MQ_openMedia(d.file);else window.open(String(d.file),'_blank','noopener');return}toast('لا يوجد نص أو ملف لهذا المستند')};
A.mbcDocEdit=id=>{const d=locDoc(id);if(!d||!canEditDocs())return toast('ليس لديك صلاحية التعديل');
 if(hasTxt(d)&&isDraftDoc(d)){if(!d.aiDraft){d.aiDraft=true;if(window.MQ&&MQ.saveState)MQ.saveState()}if(A.dvOpenDoc)A.dvOpenDoc(d.id);else toast('محرر المسودات غير متاح');return}
 /* prompt() غير مدعوم في تطبيق سطح المكتب: نافذة تعديل داخل التطبيق (2026-11-13) */
 mbcAsk('تعديل بيانات المستند',[{k:'title',label:'عنوان المستند',v:d.title||'',max:200},{k:'kind',label:'نوع المستند',v:d.kind||'',max:80}]).then(r=>{if(!r)return;
  if(!r.title.trim())return toast('العنوان لا يكون فارغاً');d.title=r.title.trim().slice(0,200);d.kind=r.kind.trim().slice(0,80)||d.kind;persist();toast('عُدّل المستند')})};
/* نافذة إدخال داخل التطبيق بدل prompt(): ترجع القيم أو null عند الإلغاء */
/* نافذة تأكيد داخل التطبيق (بدل نافذة النظام الإنجليزية): تعيد true عند التأكيد */
function mbcConfirm(title,lines,okLabel,fixes){return new Promise(res=>{const old=document.getElementById('mbcAsk');if(old)old.remove();
 const ov=document.createElement('div');ov.id='mbcAsk';ov.setAttribute('role','alertdialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label',title);ov.dir='rtl';
 ov.style.cssText='position:fixed;inset:0;z-index:10060;background:rgba(10,14,24,.5);display:flex;align-items:center;justify-content:center;padding:16px';
 ov.innerHTML='<div style="background:#fffdf8;color:#17283A;border-radius:14px;padding:20px 22px;width:min(520px,100%);box-shadow:0 20px 60px rgba(0,0,0,.3);border-top:5px solid #c2410c"><h3 style="margin:0 0 12px;font-size:18px">⚠ '+e(title)+'</h3>'
  +lines.map(l=>'<p style="margin:0 0 10px;line-height:1.8">'+e(l).replace(/\d{4}[-\/]\d{1,2}[-\/]\d{1,2}|\d+\/\d{4}/g,m=>'<bdi dir="ltr">'+m+'</bdi>')+'</p>').join('')+'<p style="margin:0 0 14px;font-weight:700">لم يُرسل شيء بعد. هل تريد الصياغة مع ذلك؟</p>'
  +'<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-start">'+(fixes||[]).map(x=>'<button type="button" class="btn gold" data-fix="'+e(x.id)+'">'+e(x.label)+'</button>').join('')+'<button type="button" class="btn pri" data-x autofocus>إلغاء</button><button type="button" class="btn" data-ok>'+e(okLabel||'متابعة')+'</button></div></div>';
 const done=v=>{ov.remove();document.removeEventListener('keydown',esc,true);res(v)},esc=ev=>{if(ev.key==='Escape'){ev.preventDefault();done(false)}};
 ov.addEventListener('click',ev=>{const fx=ev.target.closest('[data-fix]');if(fx)done('fix:'+fx.dataset.fix);else if(ev.target.closest('[data-ok]'))done(true);else if(ev.target===ov||ev.target.closest('[data-x]'))done(false)});document.addEventListener('keydown',esc,true);
 document.body.appendChild(ov);const b=ov.querySelector('[data-x]');if(b)b.focus()})}
function mbcAsk(title,fields){return new Promise(res=>{const old=document.getElementById('mbcAsk');if(old)old.remove();
 const ov=document.createElement('div');ov.id='mbcAsk';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label',title);ov.dir='rtl';
 ov.style.cssText='position:fixed;inset:0;z-index:10060;background:rgba(10,14,24,.5);display:flex;align-items:center;justify-content:center;padding:16px';
 ov.innerHTML='<form style="background:#fffdf8;color:#17283A;border-radius:14px;padding:20px 22px;width:min(520px,100%);max-height:86vh;overflow:auto;box-shadow:0 20px 60px rgba(0,0,0,.3)"><h3 style="margin:0 0 14px;font-size:18px">'+e(title)+'</h3>'
  +fields.map((f,i)=>'<label style="display:block;margin:0 0 12px;font-weight:600">'+e(f.label)+'<input class="field" name="'+e(f.k)+'" maxlength="'+(f.max||200)+'" value="'+e(f.v)+'" style="display:block;width:100%;margin-top:6px"'+(i===0?' autofocus':'')+'></label>').join('')
  +'<div style="display:flex;gap:8px;justify-content:flex-start;margin-top:6px"><button type="submit" class="btn pri">حفظ</button><button type="button" class="btn" data-x>إلغاء</button></div></form>';
 const done=v=>{ov.remove();document.removeEventListener('keydown',esc,true);res(v)},esc=ev=>{if(ev.key==='Escape'){ev.preventDefault();done(null)}};
 ov.addEventListener('click',ev=>{if(ev.target===ov||ev.target.closest('[data-x]'))done(null)});document.addEventListener('keydown',esc,true);
 ov.querySelector('form').addEventListener('submit',ev=>{ev.preventDefault();const o={};for(const f of fields)o[f.k]=String(ov.querySelector('[name="'+f.k+'"]').value||'');done(o)});
 document.body.appendChild(ov);const f0=ov.querySelector('input');if(f0){f0.focus();f0.select()}})}
A.mbcDocPrint=id=>{const d=locDoc(id);if(!d)return;
 if(!hasTxt(d)){if(d.file){const w=window.open(String(d.file),'_blank','noopener');toast(w?'اطبع من المستند المفتوح (Ctrl+P)':'اسمح بفتح النوافذ ثم أعد المحاولة')}else toast('لا يوجد ما يُطبع');return}
 const f=document.createElement('iframe');f.style.cssText='position:fixed;width:0;height:0;border:0;right:0;bottom:0';document.body.appendChild(f);
 f.onload=()=>{try{f.contentWindow.focus();f.contentWindow.print()}catch(x){toast('تعذّرت الطباعة')}setTimeout(()=>f.remove(),60000)};f.srcdoc=docHtml(d,isDraftDoc(d))};
A.mbcDocWord=id=>{const d=locDoc(id);if(!hasTxt(d))return toast('لا يوجد نص للتصدير');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+docHtml(d,isDraftDoc(d))],{type:'application/msword;charset=utf-8'}));
 a.download=String(d.title||'مستند').replace(/[\\/:*?"<>|]+/g,'-').slice(0,80)+'.doc';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500);toast('نُزّل المستند بصيغة Word')};
A.mbcDocWa=id=>{const d=locDoc(id);if(!d)return;
 const k=typeof K==='function'?K(d.k):null,c=k&&typeof C==='function'?C(k.client):null,n=c&&window.MQPhone?MQPhone.wa(c.whatsapp||c.phone):'';
 if(isDraftDoc(d)&&!confirm('هذه مسودة غير معتمدة. هل تريد إرسالها فعلاً عبر واتساب؟'))return;
 let txt=(c&&c.name?'السيد/ة '+c.name+'\n':'')+'بخصوص القضية '+(k?k.no:'')+'\nالمستند: '+d.title;
 if(hasTxt(d)){const t=String(d.text);txt+='\n\n'+(t.length>1500?t.slice(0,1500)+'\n… (النص كاملاً في الملف المرفق)':t)}
 window.open('https://wa.me/'+(n.length>=11?n:'')+'?text='+encodeURIComponent(txt),'_blank','noopener');
 toast(n.length<11?'لا رقم واتساب للموكل؛ اختر جهة الاتصال في واتساب':(hasTxt(d)?'فُتح واتساب برسالة جاهزة':'أُعدّت الرسالة؛ أرفق الملف يدوياً في واتساب'))};
A.mbcDocDel=id=>{const d=locDoc(id);if(!d||!canEditDocs())return toast('ليس لديك صلاحية الحذف');
 if(!confirm('حذف المستند «'+d.title+'» من القضية؟\nلا يمكن التراجع عن الحذف.'))return;
 const i=docs.indexOf(d);if(i<0)return;docs.splice(i,1);persist();toast('حُذف المستند من القضية')};
A.mbcFill=id=>{const f=ST.data.findings.find(x=>x.id===id),k=kObj();if(!f||!k)return;const bs=blanksOf(f.text);if(!bs.length)return toast('لا فراغات في هذه المسودة');const cur=fillsOf(f);
 mbcAsk('تعبئة فراغات المسودة ('+bs.length+') — اترك الخانة فارغة لتبقى كما هي',bs.map((x,i)=>({k:'b'+i,label:x.slice(1,-1).trim()==='..'||!x.slice(1,-1).trim()?'فراغ '+(i+1)+' (غير مسمّى)':x.slice(1,-1),v:cur[x]||'',max:300}))).then(r=>{if(!r)return;
  k.mbFill=k.mbFill||{};const o={};bs.forEach((x,i)=>{const v=String(r['b'+i]||'').trim();if(v)o[x]=v});k.mbFill[f.id]=o;if(window.MQ&&MQ.saveState)MQ.saveState();A.mbcDraftOpen(id);const left=openBlanks(f).length;toast(left?'حُفظت التعبئة؛ بقي '+left+' فراغاً':'عُبّئت كل الفراغات')})};
A.mbcCopyDraft=id=>{const f=ST.data.findings.find(x=>x.id===id);if(f)navigator.clipboard.writeText(cleanDraft(f)).then(()=>toast('نُسخ نص المسودة'),()=>toast('تعذّر النسخ'))};
/* رفع لائحة الخصم: قراءة محلية لكل صفحة، ثم حفظها في مستندات القضية، ثم الرد بنداً بنداً */
async function ensureEnabled(){if(ST.data.enabled)return true;if(!true)return false;ST.data=await api('enable',{on:true});return true}
function think(on){clearInterval(thinkT);if(!on)return;let i=0;thinkT=setInterval(()=>{if(/^يقرأ/.test(ST.stage))return;i=(i+1)%THINK.length;ST.stage=THINK[i];const el=document.getElementById('mbcStage');if(el){el.classList.remove('in');void el.offsetWidth;el.textContent=ST.stage;el.classList.add('in')}},2400)}
const setStage=t=>{ST.stage=t;const el=document.getElementById('mbcStage');if(el)el.textContent=t};
async function runRebut(docId){const n=document.getElementById('mbcNote');ST.note.rebut=n?n.value:'';
 const r=await api('run',{task:'rebut',doc:docId,note:ST.note.rebut});ST.data=r;toast('أُعدّت الردود على اللائحة بنداً بنداً')}
A.mbcPlPick=async(v,el)=>{const files=[...((el&&el.files)||[])];if(!files.length)return;el.value='';
 try{if(!(await ensureEnabled()))return}catch(x){return toast(x.message)}
 ST.busy='rebut';ST.stage='يقرأ اللائحة…';paint();think(true);
 try{const texts=[],stored=[];
  for(let i=0;i<files.length;i++){const f=files[i],ext=extOf(f.name),url=URL.createObjectURL(f);
   window.MQ_extractStage=t=>setStage('يقرأ '+(files.length>1?'الصفحة '+(i+1)+' من '+files.length:'اللائحة')+': '+t);
   try{const r=await MQ_extract(url,ext);texts.push(String(r.text||'').trim())}finally{URL.revokeObjectURL(url);window.MQ_extractStage=null}
   setStage('يحفظ اللائحة في مستندات القضية…');
   const up=await fetch('/api/admin/case-file?name='+encodeURIComponent(f.name),{method:'POST',headers:{'content-type':f.type||'application/octet-stream'},credentials:'same-origin',body:f});const j=await up.json().catch(()=>({}));if(!up.ok)throw new Error(j.error||'تعذّر حفظ الملف');stored.push(j.file)}
  const text=texts.filter(Boolean).join('\n\n');if(text.replace(/\s/g,'').length<80)throw new Error('لم يُقرأ نص كافٍ من اللائحة. جرّب صورة أوضح أو ملف PDF.');
  const did='d'+Date.now().toString(36),name=files[0].name.replace(/\.[^.]+$/,'');
  docs.push({id:did,k:ST.k,title:'لائحة الخصم — '+name,kind:'لائحة الخصم',date:new Date().toISOString().slice(0,10),src:'رفع إلى المسبار',pages:files.length,shared:false,file:stored[0],files:stored});
  MQ.saveState();if(MQ.flush)await MQ.flush();
  ST.data=await api('doctext',{doc:did,text,via:'ocr'});
  ST.stage=THINK[0];await runRebut(did)}
 catch(x){toast(x.message)}think(false);ST.busy='';paint()};
document.addEventListener('change',ev=>{if(ev.target&&ev.target.id==='mbcPlFile')A.mbcPlPick(null,ev.target)});
/* الإملاء الصوتي في مربع اللائحة (عبر خدمة التعرف على الكلام في المتصفح) */
const MIC={on:false,rec:null};
A.mbcMic=()=>{const SRc=window.SpeechRecognition||window.webkitSpeechRecognition,ta=()=>document.getElementById('mbcPlText');
 if(MIC.on){MIC.on=false;try{MIC.rec&&MIC.rec.stop()}catch(x){}MIC.rec=null;const v=ta()&&ta().value;paint();const t2=ta();if(t2&&v)t2.value=v;return}
 if(!SRc||/electron/i.test(navigator.userAgent)){{const v='mbcPlText';const t=document.getElementById(v),b=t&&t.parentNode&&t.parentNode.querySelector('.mq-mic:not(.mq-scan)');if(b){b.click();return}}toast('الإملاء المدمج غير جاهز. إملاء ويندوز (Win+H) لا يعمل مع لغة لوحة المفاتيح «العربية (مصر)»؛ استعمل زر 🎙 داخل المربع بعد تحديث التطبيق.');const t=ta();if(t)t.focus();return}
 const r=new SRc();r.lang='ar-PS';r.continuous=true;r.interimResults=false;
 r.onresult=ev=>{let fin='';for(let i=ev.resultIndex;i<ev.results.length;i++)if(ev.results[i].isFinal)fin+=ev.results[i][0].transcript;const t=ta();if(fin&&t){t.value=(t.value&&!/\s$/.test(t.value)?t.value+' ':t.value)+fin.trim()}};
 r.onerror=ev=>{if(ev.error==='not-allowed'||ev.error==='service-not-allowed'){toast('اسمح للمتصفح باستخدام المايكروفون');MIC.on=false}else if(ev.error==='language-not-supported'){r.lang='ar-JO'}else if(ev.error==='network'){toast('الإملاء الصوتي في المتصفح يحتاج اتصالاً بالإنترنت');MIC.on=false}};
 r.onend=()=>{if(MIC.on){try{r.start()}catch(x){}}};
 const keep=ta()&&ta().value;try{r.start();MIC.on=true;MIC.rec=r}catch(x){return toast('تعذّر تشغيل المايكروفون')}
 paint();const det=document.querySelector('.mbc-paste');if(det)det.open=true;const t=ta();if(t){if(keep)t.value=keep;t.focus()}};
A.mbcRebutText=async()=>{const ta=document.getElementById('mbcPlText');const text=String(ta&&ta.value||'').trim();if(text.replace(/\s/g,'').length<80)return toast('الصق نص اللائحة كاملاً (80 حرفاً على الأقل).');
 try{if(!(await ensureEnabled()))return}catch(x){return toast(x.message)}
 ST.busy='rebut';ST.stage='يحفظ نص اللائحة في مستندات القضية…';paint();think(true);
 try{const did='d'+Date.now().toString(36);docs.push({id:did,k:ST.k,title:'لائحة الخصم (نص) — '+new Date().toISOString().slice(0,10),kind:'لائحة الخصم',date:new Date().toISOString().slice(0,10),src:'لصق في المسبار',pages:1,shared:false});
  MQ.saveState();if(MQ.flush)await MQ.flush();ST.data=await api('doctext',{doc:did,text,via:'manual'});ST.stage=THINK[0];await runRebut(did)}catch(x){toast(x.message)}
 think(false);ST.busy='';paint()};
A.mbcRebutDoc=async()=>{const sel=document.getElementById('mbcPlDoc');const id=sel&&sel.value;if(!id)return;
 try{if(!(await ensureEnabled()))return}catch(x){return toast(x.message)}
 ST.busy='rebut';ST.stage=THINK[0];paint();think(true);
 try{const x=ST.data.docs.find(d=>String(d.id)===String(id));if(x&&!x.hasText){if(!(await readOne(id,true)))throw new Error('تعذّرت قراءة اللائحة.')}await runRebut(id)}catch(er){toast(er.message)}
 think(false);ST.busy='';paint()};
A.mbcToAnswer=async id=>{const f=ST.data.findings.find(x=>x.id===id);if(!f)return;ST.sub='draft';ST.dtype='answer';ST.note.draft='ابنِ اللائحة الجوابية على الردود المعدّة بنداً بنداً على «'+f.docTitle+'»، بالترتيب نفسه، مع الدفوع الشكلية أولاً.';paint();await A.mbcRun('draft')};
A.mbcRbToMakanz=id=>{const f=ST.data.findings.find(x=>x.id===id);if(!f)return;if(!window.MK_prefill)return toast('مختبر الحُجّة غير محمّل');
 const k=typeof K==='function'?K(ST.k):null,role=(window.MK_posOf&&window.MK_posOf((k&&k.role)||''))||'';
 const facts=['القضية: '+((k&&k.no)||'')+' — '+((k&&k.subject)||'')+' — صفة الموكل: '+((k&&k.role)||''),'',rebutText(f)].join('\n');
 window.MK_prefill({facts,role,caseId:ST.k,note:'الردود المعدّة في عقل القضية على «'+f.docTitle+'»'});
 toast('نُقلت الردود إلى مختبر الحُجّة — اضغط «تحليل» ثم «مذكرة دفاع»')};
A.mbcRbCopy=id=>{const f=ST.data.findings.find(x=>x.id===id);if(f)navigator.clipboard.writeText(rebutText(f)).then(()=>toast('نُسخت الردود'),()=>toast('تعذّر النسخ'))};
A.mbcRbSave=id=>{const f=ST.data.findings.find(x=>x.id===id);if(!f||typeof docs==='undefined')return;if(docs.some(d=>d.mbFinding===f.id))return toast('الردود محفوظة في مستندات القضية');
 docs.push({id:'d'+Date.now().toString(36),k:ST.k,title:'الردود على '+f.docTitle+' (المِسْبار)',kind:'مذكرة',date:new Date().toISOString().slice(0,10),src:'المِسْبار',pages:1,shared:false,mbFinding:f.id,text:rebutText(f)});MQ.saveState();toast('حُفظت الردود في مستندات القضية')};
A.mbcRefresh=async()=>{ST.sub='next';paint();await A.mbcRun('next');if(!ST.err){ST.sub='facts';paint();await A.mbcRun('facts')}};
A.mbcCopyCm=id=>{const t=document.getElementById('mbcCm_'+id);if(t)navigator.clipboard.writeText(t.value).then(()=>toast('نُسخت الرسالة'),()=>toast('تعذّر النسخ'))};
A.mbcSendClient=async id=>{const t=document.getElementById('mbcCm_'+id),text=String(t&&t.value||'').trim();if(text.length<10)return toast('اكتب نص الرسالة');
 const c=ST.data.case.client;if(!c)return toast('لا موكل مرتبط بهذه القضية');if(!confirm('إرسال هذه الرسالة إلى الموكل عبر البوابة الآن؟'))return;
 try{const r=await fetch('/api/admin/messages',{method:'POST',headers:{'content-type':'application/json'},credentials:'same-origin',body:JSON.stringify({client:c,text,k:ST.k})});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'تعذّر الإرسال');
  if(typeof messages!=='undefined'){(messages[c]=messages[c]||[]).push(j)}
  ST.data=await api('decide',{id,status:'approved',note:'أُرسلت عبر البوابة'});toast('أُرسلت الرسالة إلى الموكل')}catch(x){toast(x.message)}paint()};
A.mbcFF=v=>{ST.ff=v||'';paint()};
document.addEventListener('input',ev=>{const t=ev.target;if(!t||t.id!=='mbcDocQ')return;ST.dq=t.value;const pos=t.selectionStart;paint();const q=document.getElementById('mbcDocQ');if(q){q.focus();try{q.setSelectionRange(pos,pos)}catch(x){}}});
A.mbcNeed=key=>{const [fid,i]=String(key).split(':'),f=ST.data.findings.find(x=>x.id===fid),x=f&&f.facts[+i];const k=typeof K==='function'?K(ST.k):null;if(!x||!k)return;
 k.gather=k.gather||{};const need=k.gather.need||[];if(need.some(n=>n.t===x.need))return toast('موجود في قائمة البينات المطلوبة');
 k.gather.need=[...need,{id:'n'+Date.now().toString(36),t:x.need,st:'client',src:'المسبار',note:x.fact}];if(window.MQ&&MQ.saveState)MQ.saveState();
 ST.added[key]=1;paint();toast('أُضيف إلى البينات المطلوبة في «الدراسة والقرار»')};

/* ── إجراءات عملية على ملاحظات المسبار: إضافة كمهمة · تجاهل · رفع المستند · تمّت · تصدير PDF ── */
const kObj=()=>typeof K==='function'?K(ST.k):null;
const isIg=f=>{const k=kObj();return !!(k&&(k.mbIgnored||[]).includes(f.id))};
const taskOf=f=>{const k=kObj();const id=k&&k.mbTasks&&k.mbTasks[f.id];return id&&typeof deadlines!=='undefined'?deadlines.find(x=>x.id===id):null};
function acts(f){if(!ST.data.canWrite||f.kind==='report'||f.kind==='client_msg')return '';
 const ig=isIg(f),t=taskOf(f);
 return '<div class="mbc-act2">'+(ig?'<span class="mbc-igb">متجاهَلة</span><button type="button" class="btn sm" data-act="mbcIgn" data-v="'+e(f.id)+'|0">إرجاع إلى القائمة</button>'
  :(t?'<span class="mbc-tdone">✓ أُضيفت كمهمة'+(t.done?' (أُنجزت)':'')+' · '+e(t.due||'')+'</span>':'<button type="button" class="btn sm pri" data-act="mbcTask" data-v="'+e(f.id)+'">＋ إضافة كمهمة</button>')
  +(f.kind==='missing_evidence'?'<button type="button" class="btn sm" data-act="mbcUp" data-v="'+e(f.id)+'">📎 رفع المستند</button>':'')
  +'<button type="button" class="btn sm" data-act="mbcIgn" data-v="'+e(f.id)+'|1" title="تحققتُ منها؛ أخفِها من القائمة">تجاهل</button>')+'</div>'}
function taskTools(d,t){if(['strategy','draft','client','docs','log'].includes(t))return '';
 const ign=d.findings.filter(f=>f.task===t&&isIg(f)).length;
 return '<div class="mbc-tools2"><button type="button" class="btn sm" data-act="mbcExport">⬇ تصدير كقائمة مهام (مستند ثابت التنسيق)</button>'+(ign?'<button type="button" class="link" data-act="mbcShowIg">'+(ST.showIg?'إخفاء المتجاهَل':'عرض المتجاهَل ('+ign+')')+'</button>':'')+'</div>'}

/* ── تنظيم قائمة الثغرات: فلاتر سريعة، بطاقات قابلة للطي، وإضافة كل العاجل إلى المهام ── */
const FQ=[['all','الكل'],['urgent','عاجل جداً'],['missing','مستندات ناقصة'],['formal','دفوع شكلية']];
const FORMAL=/بطلان|تبليغ|اختصاص|الصفة|صفة|ميعاد|مواعيد|شكلاً|شكلية|تقادم|عدم قبول|المصلحة|مدة الطعن/;
const fKind=(f,q)=>q==='urgent'?(f.urgency==='high'||!!f.escalated||!!f.auto_escalated):q==='missing'?f.kind==='missing_evidence':q==='formal'?(['procedure','deadline'].includes(f.kind)||FORMAL.test(String(f.title||'')+' '+String(f.issue||''))):true;
const curQ=t=>(ST.bf&&ST.bf[t])||'all';
const listable=f=>!['report','client_msg'].includes(f.kind);
function passF(f,t){return !listable(f)||fKind(f,curQ(t))}
function taskTools2(d,t){if(['strategy','draft','client','docs','log'].includes(t))return '';
 const all=d.findings.filter(f=>f.task===t&&listable(f)&&(ST.showIg||!isIg(f)));
 const cnt=q=>all.filter(f=>fKind(f,q)).length,ign=d.findings.filter(f=>f.task===t&&isIg(f)).length,q=curQ(t);
 const urg=d.findings.filter(f=>listable(f)&&f.urgency==='high'&&!['rejected','fixed'].includes(f.status)&&!isIg(f)&&!taskOf(f)).length;
 return '<div class="mbc-fq" role="tablist">'+FQ.map(([k,l])=>'<button type="button" class="'+(q===k?'on':'')+'" data-act="mbcFq" data-v="'+k+'">'+l+' <i>'+cnt(k)+'</i></button>').join('')+'</div>'
 +'<div class="mbc-tools2"><button type="button" class="btn sm" data-act="mbcExport">⬇ تصدير كقائمة مهام (مستند ثابت التنسيق)</button>'
 +(d.canWrite&&urg?'<button type="button" class="btn sm pri" data-act="mbcTaskUrgent">＋ إضافة كل الثغرات العاجلة إلى المهام ('+urg+')</button>':'')
 +'<button type="button" class="link" data-act="mbcOpenAll" data-v="1">فتح الكل</button><button type="button" class="link" data-act="mbcOpenAll" data-v="0">طيّ الكل</button>'
 +(ign?'<button type="button" class="link" data-act="mbcShowIg">'+(ST.showIg?'إخفاء المتجاهَل':'عرض المتجاهَل ('+ign+')')+'</button>':'')+'</div>'}
A.mbcFq=v=>{ST.bf={...(ST.bf||{}),[ST.sub]:v};paint()};
ST.open=ST.open||{};
A.mbcOpen=(id,el)=>{const a=el&&el.closest('article');if(!a)return;const on=a.classList.contains('mbc-c1');a.classList.toggle('mbc-c1',!on);a.classList.toggle('mbc-op',on);ST.open[id]=on;el.textContent=on?'▴ إخفاء التفاصيل':'▾ التفاصيل'};
A.mbcOpenAll=v=>{ST.openAll=v==='1';document.querySelectorAll('.mbc-body article.mbc-f[data-fid]').forEach(a=>{const on=v==='1';a.classList.toggle('mbc-c1',!on);a.classList.toggle('mbc-op',on);ST.open[a.dataset.fid]=on;const b=a.querySelector('.mbc-sumrow button');if(b)b.textContent=on?'▴ إخفاء التفاصيل':'▾ التفاصيل'})};
A.mbcTaskUrgent=()=>{const k=kObj();if(!k||!ST.data)return;const me=(window.MQ&&MQ.user&&MQ.user.name)||'';
 const list=ST.data.findings.filter(f=>listable(f)&&f.urgency==='high'&&!['rejected','fixed'].includes(f.status)&&!isIg(f)&&!taskOf(f));
 if(!list.length)return toast('لا ثغرات عاجلة جديدة');if(!confirm('ستُضاف '+list.length+' مهمة عاجلة (موعدها بعد 3 أيام والمسؤول: '+(me||'أنت')+'). يمكنك تعديل أي موعد لاحقاً. متابعة؟'))return;
 k.mbTasks={...(k.mbTasks||{})};list.forEach((f,i)=>{const did='dl-mb'+Date.now().toString(36)+i;const due=f.due&&/^\d{4}-\d{2}-\d{2}$/.test(f.due)?f.due:fxIso(3);deadlines.push({id:did,k:k.id,title:String(f.reply||f.title||'').slice(0,160),due,kind:'مهمة عاجلة',done:false,src:'المسبار',finding:f.id,owner:me});k.mbTasks[f.id]=did});
 if(window.MQ&&MQ.saveState)MQ.saveState();paint();if(typeof render==='function')render();toast('أُضيفت '+list.length+' مهمة إلى المهام العاجلة')};
A.mbcShowIg=()=>{ST.showIg=!ST.showIg;paint()};
A.mbcIgn=v=>{const [id,on]=String(v).split('|'),k=kObj();if(!k)return;const l=new Set(k.mbIgnored||[]);on==='1'?l.add(id):l.delete(id);k.mbIgnored=[...l];if(window.MQ&&MQ.saveState)MQ.saveState();paint();toast(on==='1'?'أُخفيت من القائمة':'أُعيدت إلى القائمة')};
A.mbcTask=id=>{const f=ST.data.findings.find(x=>x.id===id),k=kObj();if(f?.stale)return toast('أعد التحليل قبل إضافة نتيجة قديمة كمهمة');if(!f||!k)return toast('تعذّر فتح القضية');
 const me=(window.MQ&&MQ.user&&MQ.user.name)||'';
 document.getElementById('modal').innerHTML='<div class="modal-bg" data-act="close"><div class="modal" role="dialog" aria-label="إضافة كمهمة" style="max-width:560px"><div class="head"><h1 style="font-size:20px">＋ إضافة كمهمة عاجلة</h1><button class="btn sm" data-act="close">إغلاق</button></div>'
 +'<p class="m" style="margin:6px 0 10px">«'+nd(f.title)+'» — تظهر في «المهام العاجلة» في لوحة القضية وفي المهام.</p>'
 +'<div class="mbx-g"><label class="wide">المهمة<input class="field" id="tkT" maxlength="160" value="'+e(String(f.reply||f.title||'').slice(0,160))+'"></label>'
 +'<label>المسؤول<input class="field" id="tkO" maxlength="80" value="'+e(f.owner||me)+'" placeholder="اسم المسؤول"></label>'
 +'<label>الموعد<input class="field" type="date" id="tkD" value="'+e(f.due&&/^\d{4}-\d{2}-\d{2}$/.test(f.due)?f.due:fxIso(3))+'"></label></div>'
 +'<div class="mbc-rowb" style="margin-top:12px"><button type="button" class="btn pri" data-act="mbcTaskSave" data-v="'+e(id)+'">حفظ المهمة</button></div></div></div>'};
A.mbcTaskSave=id=>{const f=ST.data.findings.find(x=>x.id===id),k=kObj();if(!f||!k)return;if(f.stale)return toast('أعد التحليل قبل حفظ مهمة من نتيجة قديمة');const g=i=>String((document.getElementById(i)||{}).value||'').trim();
 const t=g('tkT'),o=g('tkO'),d=g('tkD');if(!t||!/^\d{4}-\d{2}-\d{2}$/.test(d))return toast('اكتب المهمة وحدّد موعدها');
 const did='dl-mb'+Date.now().toString(36);deadlines.push({id:did,k:k.id,title:t,due:d,kind:'مهمة عاجلة',done:false,src:'المسبار',finding:id,owner:o});
 k.mbTasks={...(k.mbTasks||{}),[id]:did};if(window.MQ&&MQ.saveState)MQ.saveState();A.close();paint();if(typeof render==='function')render();toast('أُضيفت إلى المهام العاجلة')};
A.mbcUp=id=>{const k=kObj(),f=ST.data.findings.find(x=>x.id===id);if(k&&f){k.gather=k.gather||{};const need=k.gather.need||[],tt=String(f.fact||f.reply||f.title||'').slice(0,200);if(tt&&!need.some(x=>x.t===tt)){k.gather.need=[...need,{id:'n'+Date.now().toString(36),t:tt,st:'',src:'المسبار',note:f.title}];if(window.MQ&&MQ.saveState)MQ.saveState()}}
 (A.cdBrainClose||(()=>document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))))();
 setTimeout(()=>{if(typeof S!=='undefined'){S.caseTab='docs';if(typeof render==='function')render()}toast('ارفع المستند من هنا، وستُسجَّل الحاجة إليه ضمن البينات المطلوبة')},200)};
A.mbcDone=async id=>{try{ST.data=await api('decide',{id,status:'fixed',note:'أُنجزت',actions:['أُنجزت']});toast('✓ أُنجزت وحُذفت من القائمة')}catch(x){toast(x.message)}paint()};
A.mbcExport=()=>{const d=ST.data,k=kObj();if(!d)return;const rows=d.findings.filter(f=>!['report','client_msg'].includes(f.kind)&&f.status!=='rejected'&&f.status!=='fixed'&&!isIg(f)&&(!ST.sub||f.task===ST.sub||ST.sub==='next'));
 const items=(rows.length?rows:d.findings.filter(f=>!['report','client_msg'].includes(f.kind)&&f.status!=='rejected'&&f.status!=='fixed'&&!isIg(f)));
 if(!items.length)return toast('لا بنود لتصديرها');
 const rk={high:0,medium:1,low:2};items.sort((a,b)=>(rk[a.urgency]??1)-(rk[b.urgency]??1));
 const c=(k&&typeof C==='function'&&C(k.client))||{};const w=open('','_blank');if(!w)return toast('اسمح بالنوافذ المنبثقة للتصدير');
 const li=f=>{const t=taskOf(f);return '<li><span class="b">☐</span><div><b>'+nd(f.title)+'</b>'+(URG[f.urgency]?' <i>['+URG[f.urgency][0]+']</i>':'')+(f.reply||f.conclusion?'<p>'+nd(String(f.reply||f.conclusion).slice(0,300))+'</p>':'')+'<small>'+[t&&t.owner?'المسؤول: '+t.owner:'',t&&t.due?'الموعد: '+t.due:(f.due?'الموعد: '+f.due:'')].filter(Boolean).join(' · ')+'</small></div></li>'};
 w.document.write('<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>قائمة مهام القضية</title><style>body{font-family:"Traditional Arabic",Arial;font-size:14pt;line-height:1.7;margin:1.6cm}h1{font-size:19pt;margin:0 0 4pt}.m{color:#555;font-size:11pt;margin-bottom:12pt}ul{list-style:none;padding:0}li{display:flex;gap:10pt;border-bottom:1px solid #ccc;padding:8pt 0;break-inside:avoid}.b{font-size:18pt}p{margin:2pt 0;font-size:12pt}small{color:#555}i{font-style:normal;font-size:11pt;color:#a33}.w{border:1px solid #999;padding:4pt;font-size:10pt;text-align:center;margin-top:14pt}</style></head><body><h1>قائمة مهام القضية '+e((k&&k.no)||'')+'</h1><div class="m">'+e((k&&k.subject)||'')+(c.name?' — الموكل: '+e(c.name):'')+' — '+e(fxIso(0))+'</div><ul>'+items.map(li).join('')+'</ul><div class="w">ورقة عمل داخلية أعدّها المسبار للمراجعة، لا تُقدَّم للمحكمة أو الخصم</div></body></html>');
 w.document.close();setTimeout(()=>w.print(),300)};
A.mbcDecide=async v=>{const [id,status]=String(v).split('|');let note='';
 if(status==='rejected'){note=prompt('سبب الرفض (اختياري):','');if(note===null)return}
 try{ST.data=await api('decide',{id,status,note});toast(status==='approved'?'اعتُمدت النتيجة':status==='rejected'?'رُفضت النتيجة':'أعيدت للمراجعة')}catch(x){toast(x.message)}paint()};
/* نافذة «تعديل»: تصحيح بيان، مهلة أو إجراء، بينة مطلوبة، إرفاق المستند المصحّح — ثم تُعلَّم الملاحظة «عُدّل» مع سجل ما نُفّذ */
const fxIso=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
A.mbcFix=id=>{const f=ST.data.findings.find(x=>x.id===id),k=typeof K==='function'?K(ST.k):null;if(!f||!k)return toast('تعذّر فتح القضية');
 const sg=f.suggest||{},fld=sg.field||'subject',isDl=['deadline','procedure','next_step'].includes(f.kind),isEv=f.kind==='missing_evidence';
 const opts=Object.entries(FIXF).map(([v,l])=>`<option value="${v}" ${v===fld?'selected':''}>${l}</option>`).join('');
 const vals=fl=>[...new Set((typeof cases!=='undefined'?cases:[]).map(c=>c[fl]).filter(Boolean))].slice(0,40).map(v=>`<option value="${e(v)}">`).join('');
 const box=(id,on,ttl,sub,body)=>`<section class="mbx-sec ${on?'on':''}" id="${id}S"><label class="mbx-h"><input type="checkbox" id="${id}" ${on?'checked':''} onchange="this.closest('section').classList.toggle('on',this.checked)"><b>${ttl}</b><small>${sub}</small></label><div class="mbx-b">${body}</div></section>`;
 document.getElementById('modal').innerHTML=`<div class="modal-bg" data-act="close"><div class="modal mbx" role="dialog" aria-label="تعديل الخطأ" style="max-width:760px">
 <div class="head"><h1 style="font-size:21px">${FIXI} تعديل الخطأ</h1><button class="btn sm" data-act="close">إغلاق</button></div>
 <div class="mbx-f"><span class="mbc-k">${e((ST.data.kinds||{})[f.kind]||f.kind)}</span><b>${nd(f.title)}</b>
  ${f.fact?`<p><span>الواقعة</span>${nd(f.fact)}</p>`:''}${f.risk?`<p><span>المخاطر</span>${nd(f.risk)}</p>`:''}${f.reply?`<p class="r"><span>المقترح</span>${nd(f.reply)}</p>`:''}</div>
 <p class="m" style="margin:10px 0 6px">اختر ما تريد تنفيذه على ملف القضية ${e(k.no||'')} (واحداً أو أكثر):</p>
 ${box('fxF',!!sg.field,'تصحيح بيان في ملف القضية','يُستبدل البيان الخاطئ بالصحيح ويُحفظ أصله في السجل',`<div class="mbx-g"><label>البيان<select class="field" id="fxFld">${opts}</select></label><label>القيمة الحالية<input class="field" id="fxOld" readonly value="${e(k[fld]||'')}"></label><label class="wide">القيمة الصحيحة<input class="field" id="fxVal" list="fxVals" maxlength="300" value="${e(sg.value||'')}"><datalist id="fxVals">${vals(fld)}</datalist></label></div>`)}
 ${box('fxD',isDl,'إضافة مهلة / إجراء للمتابعة','تظهر في «المهل» وفي «اليوم في قضاياك»',`<div class="mbx-g"><label class="wide">الإجراء<input class="field" id="fxDt" maxlength="160" value="${e(String(f.reply||f.title||'').slice(0,160))}"></label><label>الموعد<input class="field" type="date" id="fxDd" value="${e(f.due||fxIso(7))}"></label><label>النوع<select class="field" id="fxDk"><option>إجراء</option><option>متابعة</option><option>تقديم بينة</option><option>طعن</option></select></label></div>`)}
 ${box('fxE',isEv,'إضافة إلى البينات المطلوبة','تُضاف إلى قائمة «الدراسة والقرار» ويمكن طلبها من الموكل عبر البوابة',`<div class="mbx-g"><label class="wide">البينة / المستند المطلوب<input class="field" id="fxEt" maxlength="200" value="${e(String(f.fact&&isEv?f.fact:f.reply||f.title||'').slice(0,200))}"></label><label>من يوفّرها<select class="field" id="fxEs"><option value="client">الموكل</option><option value="">المكتب</option></select></label></div>`)}
 ${box('fxA',false,'إرفاق المستند المصحّح','بعد الحفظ يُفتح تبويب «المستندات» لإرفاقه','')}
 <label class="mbx-n">ما الذي عُدّل؟ <small>(يُحفظ في سجل القضية وسجل المسبار)</small><textarea class="field" id="fxN" rows="3" maxlength="1200" placeholder="مثال: صُحّح تاريخ الإخطار وفق المستند D2، وأُضيفت مهلة لتقديم البينة"></textarea></label>
 <div class="toolbar" style="margin-top:12px"><button type="button" class="btn pri" data-act="mbcFixSave" data-v="${e(f.id)}">${FIXI} حفظ التعديل</button><button type="button" class="btn" data-act="close">إلغاء</button></div></div></div>`;
 const sel=document.getElementById('fxFld');if(sel)sel.onchange=()=>{document.getElementById('fxOld').value=k[sel.value]||'';document.getElementById('fxVals').innerHTML=vals(sel.value)};
 document.getElementById('fxN').focus()};
A.mbcFixSave=async id=>{const f=ST.data.findings.find(x=>x.id===id),k=typeof K==='function'?K(ST.k):null;if(!f||!k)return;
 const g=i=>{const el=document.getElementById(i);return el?(el.type==='checkbox'?el.checked:String(el.value||'').trim()):''};
 const acts=[],who=(window.MQ&&MQ.user&&MQ.user.name)||'',n=new Date(),at=fxIso(0)+' '+String(n.getHours()).padStart(2,'0')+':'+String(n.getMinutes()).padStart(2,'0');
 if(g('fxF')){const fl=g('fxFld'),v=g('fxVal');if(!FIXF[fl]||!v)return toast('اكتب القيمة الصحيحة للبيان');
  const old=String(k[fl]??'');if(old!==v){k.fixLog=[...(k.fixLog||[]),{at,by:who,field:fl,from:old,to:v,src:'المسبار',finding:f.id}].slice(-100);k[fl]=v;acts.push(FIXF[fl]+': «'+(old||'فارغ')+'» ← «'+v+'»')}}
 if(g('fxD')){const t=g('fxDt'),d=g('fxDd');if(!t||!/^\d{4}-\d{2}-\d{2}$/.test(d))return toast('حدّد الإجراء وموعده');
  if(typeof deadlines!=='undefined'&&!deadlines.some(x=>x.k===k.id&&x.title===t&&!x.done)){deadlines.push({id:'dl-mb'+Date.now().toString(36),k:k.id,title:t,due:d,kind:g('fxDk')||'إجراء',done:false,src:'المسبار',finding:f.id});acts.push('مهلة: '+t+' ('+d+')')}}
 if(g('fxE')){const t=g('fxEt');if(!t)return toast('اكتب البينة المطلوبة');k.gather=k.gather||{};const need=k.gather.need||[];
  if(!need.some(x=>x.t===t)){k.gather.need=[...need,{id:'n'+Date.now().toString(36),t,st:g('fxEs'),src:'المسبار',note:f.title}];acts.push('بينة مطلوبة: '+t)}}
 const att=g('fxA');if(att)acts.push('إرفاق المستند المصحّح');
 const note=g('fxN')||acts.join('؛ ');if(!note)return toast('اختر تعديلاً أو اكتب ما الذي عُدّل');
 k.notes=[...(k.notes||[]),{id:'n'+Date.now().toString(36),at,by:who,text:('تعديل بناءً على ملاحظة المسبار «'+f.title+'»: '+note+(acts.length&&g('fxN')?' — '+acts.join('؛ '):'')).slice(0,3000)}];
 if(window.MQ&&MQ.saveState)MQ.saveState();
 try{ST.data=await api('decide',{id,status:'fixed',note,actions:acts});A.close();toast('حُفظ التعديل وعُلّمت الملاحظة «عُدّل»')}catch(x){return toast(x.message)}
 if(att&&typeof S!=='undefined'){S.caseTab='docs';if(typeof render==='function')render();return}
 paint()};
async function readOne(id,quiet){const kid=ST.k,epoch=caseEpoch;const active=()=>epoch===caseEpoch&&String(kid)===String(ST.k);const x=ST.data?.docs.find(d=>String(d.id)===String(id));if(!x||!x.file)return false;
 ST.rd[id]='جارٍ التحضير…';if(!quiet)paint();window.MQ_extractStage=t=>{ST.rd[id]=t;if(quiet){const el=document.getElementById('mbcStage');if(el)el.textContent='يقرأ «'+x.title+'»: '+t}else paint()};
 try{const r=await MQ_extract(x.file,extOf(x.file));if(!r||String(r.text||'').trim().length<20)throw new Error('لم يُستخرج نص كافٍ من «'+x.title+'».');
  if(!active())return false;const updated=await api('doctext',{k:kid,doc:id,text:r.text,via:r.via,conf:r.conf});if(!active())return false;ST.data=updated;delete ST.rd[id];if(!quiet)paint();return true}
 catch(er){if(active()){delete ST.rd[id];if(!quiet)toast(er.message);paint();}return false}finally{if(active())window.MQ_extractStage=null}}
/* الأصل داخل التطبيق، والإدخال اليدوي لنص المستند ضعيف القراءة (2026-11-13): لا يخرج شيء من الجهاز؛ النص اليدوي يُعتمد ويُرسل بدل القراءة الآلية */
A.mbcOrig=async id=>{const x=ST.data.docs.find(v=>String(v.id)===String(id));if(!x||!x.file)return toast('لا ملف مرفق');if(!(window.MQ_viewFile&&await MQ_viewFile(x.file,x.title))){if(window.MQ_openMedia)MQ_openMedia(x.file)}};
function mbcText(title,note,init){return new Promise(res=>{const old=document.getElementById('mbcAsk');if(old)old.remove();
 const ov=document.createElement('div');ov.id='mbcAsk';ov.dir='rtl';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label',title);
 ov.style.cssText='position:fixed;inset:0;z-index:10040;background:rgba(10,14,24,.5);display:flex;align-items:center;justify-content:center;padding:16px';
 ov.innerHTML='<form style="background:#fffdf8;color:#17283A;border-radius:14px;padding:18px 20px;width:min(760px,100%);max-height:92vh;display:flex;flex-direction:column;box-shadow:0 20px 60px rgba(0,0,0,.3)"><h3 style="margin:0 0 6px;font-size:18px">'+e(title)+'</h3><p class="m" style="margin:0 0 10px;line-height:1.7">'+e(note)+'</p><textarea class="field" name="t" style="flex:1;min-height:320px;width:100%;line-height:1.9" maxlength="200000"></textarea><div style="display:flex;gap:8px;margin-top:10px;align-items:center"><button type="submit" class="btn pri">حفظ النص</button><button type="button" class="btn" data-o>📄 عرض الأصل (ثم أغلقه للعودة)</button><button type="button" class="btn" data-x>إلغاء</button></div></form>';
 const ta=ov.querySelector('textarea');ta.value=init||'';const done=v=>{ov.remove();res(v)};
 ov.addEventListener('click',ev=>{if(ev.target.closest('[data-x]'))done(null);else if(ev.target.closest('[data-o]'))res.orig&&res.orig()});
 ov.querySelector('form').addEventListener('submit',ev=>{ev.preventDefault();done(ta.value)});document.body.appendChild(ov);ta.focus();mbcText.onOrig=f=>{res.orig=f}})}
A.mbcManual=async id=>{const x=ST.data.docs.find(v=>String(v.id)===String(id));if(!x||!ST.data.canWrite)return;let cur='';
 try{const r=await fetch('/api/admin/misbar/case/doctext?k='+encodeURIComponent(ST.k)+'&doc='+encodeURIComponent(id),{credentials:'same-origin'});if(r.ok){const j=await r.json();cur=j.text||''}}catch(er){}
 const p=mbcText('نص المستند «'+(x.title||'')+'»','اكتب نص المستند أو خلاصة أمينة له (الأطراف، التواريخ، المبالغ، المنطوق). يُعتمد هذا النص بدل القراءة الآلية ويُرسل إلى عقل القضية بعد إخفاء الأرقام الحساسة.'+(cur?' النص الظاهر هو القراءة الآلية الحالية؛ صحّحه أو استبدله.':''),cur);
 if(x.file)mbcText.onOrig(()=>A.mbcOrig(id));const t=await p;if(t===null)return;if(String(t).trim().length<20)return toast('النص قصير جداً (20 حرفاً على الأقل)');
 try{ST.data=await api('doctext',{doc:id,text:t,via:'manual'});paint();toast('حُفظ النص اليدوي؛ سيُعتمد في التحليل القادم')}catch(er){toast(er.message)}};
A.mbcRead=async id=>{if(await readOne(id))toast('قُرئ المستند وحُفظ نصه في القضية')};
A.mbcReadAll=async()=>{ST.busy='read';const ids=ST.data.docs.filter(x=>!x.hasText&&x.file&&READABLE.includes(extOf(x.file))).map(x=>x.id);let ok=0;
 for(const id of ids)if(await readOne(id))ok++;ST.busy='';paint();toast('قُرئ '+ok+' من '+ids.length+' مستند')};

/* ── «اليوم في قضاياك» في الصفحة الرئيسية ── */
const TD={data:null,at:0,busy:false};
async function loadToday(){if(TD.busy)return;TD.busy=true;try{const r=await fetch('/api/admin/misbar/case/today',{credentials:'same-origin'});if(r.ok){TD.data=await r.json();TD.at=Date.now()}}catch(x){}TD.busy=false;const b=document.getElementById('mbToday');if(b)b.outerHTML=todayHtml()}
function todayHtml(){const d=TD.data;if(!d||(!d.cases.length&&!d.hearings.length&&!d.deadlines.length))return '<div id="mbToday"></div>';
 const dd=s=>{try{return new Date(s+'T12:00:00').toLocaleDateString('ar-EG-u-nu-latn',{weekday:'short',day:'numeric',month:'short'})}catch(x){return s}};
 /* شريط نصّي متحرك (بدل اللوحة الكبيرة): توصيات المسبار، ثم الجلسات والمهل القريبة. يتوقف عند مرور المؤشر، وكل بند يفتح قضيته */
 const it=(id,ic,t,sub,cls)=>`<button type="button" class="mbtk-i ${cls||''}" data-act="mbtOpen" data-v="${e(id)}"><i>${ic}</i><b>${e(t)}</b>${sub?`<small>${e(sub)}</small>`:''}</button>`;
 const items=[
  ...d.cases.map(c=>it(c.id,c.next&&c.next.urgency==='high'?'🔴':'🧭',c.next?c.next.title:(c.pending?c.pending+' بانتظار مراجعتك':c.changes+' تغيير جديد'),c.no+(c.client?' · '+c.client:''),c.next&&c.next.urgency==='high'?'hot':'')),
  ...d.hearings.map(h=>it(h.id,'⚖️',dd(h.date)+(h.time?' '+h.time:'')+' — '+(h.purpose||'جلسة'),h.no+(h.client?' · '+h.client:''))),
  ...d.deadlines.map(x=>it(x.id,'⏳',dd(x.due)+' — '+x.title,x.no+(x.client?' · '+x.client:'')))];
 const sec=Math.max(25,items.length*7);
 return `<section id="mbToday" class="mbtk" aria-label="المِسْبار · اليوم في قضاياك"><span class="mbtk-lb">${MK}<b>المِسْبار · اليوم</b></span><div class="mbtk-vp"><div class="mbtk-tr" style="--mbtkT:${sec}s"><span class="mbtk-set">${items.join('<i class="mbtk-sep">•</i>')}</span><span class="mbtk-set" aria-hidden="true">${items.join('<i class="mbtk-sep">•</i>')}</span></div></div></section>`}
A.mbtOpen=id=>{S.caseId=id;S.caseTab='misbar';if(A.openCase)A.openCase(id);else{S.view='case';render()}setTimeout(()=>{if(S.caseTab!=='misbar'&&A.caseTab)A.caseTab('misbar')},50)};
if(typeof V.dash==='function'){const d0=V.dash;V.dash=function(){const html=d0.apply(this,arguments);if(!TD.data||Date.now()-TD.at>60e3)setTimeout(loadToday,30);
 const i=html.indexOf('<div class="dgrid">');return i<0?todayHtml()+html:html.slice(0,i)+todayHtml()+html.slice(i)}}
{const css=document.createElement('style');css.textContent=`
.mbtk{display:flex;align-items:stretch;margin:0 0 16px;border-radius:14px;border:1px solid #D2BD8F;background:#FBF6EA;overflow:hidden;min-height:46px}
.mbtk-lb{flex:none;display:flex;align-items:center;gap:8px;padding:0 14px;background:#0B1B2B;color:#F3D58A;font-size:14px;white-space:nowrap}
.mbtk-lb img,.mbtk-lb svg{width:22px;height:22px;border-radius:50%}
.mbtk-vp{flex:1;min-width:0;overflow:hidden;display:flex;align-items:center;-webkit-mask-image:linear-gradient(90deg,transparent,#000 4%,#000 96%,transparent);mask-image:linear-gradient(90deg,transparent,#000 4%,#000 96%,transparent)}
.mbtk-tr{display:inline-flex;width:max-content;animation:mbtk var(--mbtkT,40s) linear infinite}
.mbtk:hover .mbtk-tr,.mbtk:focus-within .mbtk-tr{animation-play-state:paused}
.mbtk-set{display:inline-flex;align-items:center;gap:6px;padding-inline-end:6px}
.mbtk-i{display:inline-flex;align-items:baseline;gap:6px;white-space:nowrap;background:transparent;border:0;font:inherit;color:#0F2A45;cursor:pointer;padding:6px 8px;border-radius:8px}
.mbtk-i:hover{background:#F1E6CC}.mbtk-i b{font-size:14px}.mbtk-i small{font-size:12px;color:#6B5E44}.mbtk-i i{font-style:normal}
.mbtk-i.hot b{color:#9B1C1C}
.mbtk-sep{font-style:normal;color:#C9A24A}
@keyframes mbtk{from{transform:translateX(0)}to{transform:translateX(50%)}}
@media (prefers-reduced-motion:reduce){.mbtk-tr{animation:none}.mbtk-vp{overflow-x:auto}}
html.night .mbtk{background:#14213A;border-color:#2A3A55}html.night .mbtk-i{color:#F2E6C4}html.night .mbtk-i small{color:#C9D4DB}html.night .mbtk-i:hover{background:#1E2D4A}`;document.head.appendChild(css)}

const css=document.createElement('style');css.textContent=`
.mbc{display:grid;gap:12px;margin-top:6px}.mbc .m{color:var(--muted,#6b7280)}
.mbc-mk{width:28px;height:28px;border-radius:50%;filter:drop-shadow(0 0 6px rgb(201 162 74 / .55));flex:none}
.mbc-card{background:var(--panel,#FBF6EA);border:1px solid var(--brass,#C9A24A);border-radius:16px;padding:16px}.mbc-err{color:#A33}
.mbc-dcompact .mbc-dex{margin:8px 0 10px;color:#4b5563;line-height:1.8;font-size:13.5px}
.mbc-head{display:flex;flex-wrap:wrap;gap:12px 20px;align-items:center;justify-content:space-between;padding:14px 16px;border-radius:16px;background:linear-gradient(135deg,#0B1B2B,#1B3654);border:1px solid #C9A24A;color:#F2E6C4}
.mbc-ttl{display:flex;gap:10px;align-items:center}.mbc-ttl b{display:block;font-size:17px;color:#F3D58A}.mbc-ttl small{color:#C9D4DB;font-size:12.5px}
.mbc-sw{display:flex;gap:10px;align-items:center;cursor:pointer;max-width:520px}.mbc-sw input{position:absolute;opacity:0;width:1px;height:1px}
.mbc-tg{flex:none;width:44px;height:24px;border-radius:12px;background:#4b5563;position:relative;transition:.2s}.mbc-tg::after{content:"";position:absolute;top:3px;inset-inline-start:3px;width:18px;height:18px;border-radius:50%;background:#fff;transition:.2s}
.mbc-sw.on .mbc-tg{background:linear-gradient(180deg,#F3D58A,#C9A24A)}.mbc-sw.on .mbc-tg::after{inset-inline-start:23px}
.mbc-sw input:focus-visible+.mbc-tg{outline:2px solid #F3D58A;outline-offset:2px}
.mbc-sw b{display:block;font-size:14px}.mbc-sw small{display:block;color:#C9D4DB;font-size:12px}
.mbc-now{display:flex;gap:12px;align-items:flex-start;padding:12px 16px;border-radius:16px;background:var(--panel,#FBF6EA);border:1px solid var(--brass,#C9A24A);border-inline-start:5px solid #C9A24A}
.mbc-now>div{flex:1}.mbc-now small{color:#8A6A25;font-weight:700}.mbc-now b{display:block;font-size:16px;margin:2px 0}.mbc-now p{margin:2px 0 6px}.mbc-now.empty{align-items:center;color:var(--muted,#6b7280)}
.mbc-smodal{max-width:900px;width:94vw}
/* Defense plan: same paper, palette and font, structured data, responsive layout. */
.mbsp-time{margin:10px 0}.mbsp-time-table{overflow-x:auto;margin:10px 0}.mbsp-time-table table{width:100%;border-collapse:collapse;font-size:.88em}.mbsp-time-table td,.mbsp-time-table th{border-bottom:1px solid #e1d6bf;padding:7px;text-align:start}.mbsp-time-table th{background:#ede5d2}.mbsp-termbar{display:flex;gap:3px;margin:10px 0}.mbsp-termbar span{flex:2;text-align:center;background:#17364d;color:#fff;border-radius:5px;padding:8px}.mbsp-termbar span+span{flex:1;background:#b99a55;color:#172c40}.mbsp-comp-line{display:grid;grid-template-columns:1fr auto;gap:4px;margin:12px 0}.mbsp-comp-line input{grid-column:1/-1;width:100%;accent-color:#b99a55}.mbsp-comp-line output{color:#806429;font-weight:bold}

.mbsp-money{margin-bottom:10px}.mbsp-money-grid,.mbsp-fin-results{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin:10px 0}.mbsp-money-cell,.mbsp-fin-results>div{padding:12px;background:#f6f3e8;border:1px solid #e2d7bc;border-radius:9px;display:grid;gap:3px}.mbsp-money-cell strong,.mbsp-fin-results strong{font-size:1.35em;color:#142d40}.mbsp-money-cell small,.mbsp-fin-results small{color:#74684f}.mbsp-money-bar{height:18px;border-radius:10px;overflow:hidden;background:#b99a55;display:flex}.mbsp-money-bar>span{background:#557d68;display:block}.mbsp-money-legend{display:flex;gap:15px;font-size:.85em;color:#806429;margin:5px 0}.mbsp-money-legend span:first-child{color:#557d68}.mbsp-sim{padding:13px;margin-top:12px;background:#f8f5ed;border:1px solid #d8c8a6;border-radius:10px}.mbsp-fin-range{width:100%;accent-color:#b99a55}.mbsp-fin-pct{font-weight:bold;color:#806429}.mbsp-fin-results strong{font-variant-numeric:tabular-nums}@media(max-width:480px){.mbsp-money-grid,.mbsp-fin-results{grid-template-columns:1fr}}

.mbc-smodal.mbc-plan-modal{max-width:1260px;width:96vw;max-height:94vh;display:flex;flex-direction:column}
.mbc-plan-modal>.head,.mbc-plan-modal>.mk-dmact{flex:0 0 auto}.mbc-plan-modal>.mbc-refs{max-height:12vh;overflow:auto;flex:0 0 auto}
.mbc-plan-modal .mbc-sbody{flex:1;min-height:0;max-height:72vh;padding:14px;background:#f8f5ed;overflow:auto;overscroll-behavior:contain}
.mbsp{font:inherit;color:#172c40;line-height:1.75}.mbsp h2,.mbsp h3,.mbsp h4,.mbsp p{margin:0}.mbsp-head{padding:22px;background:linear-gradient(135deg,#102336,#203c52);color:#fff;border-radius:14px;border:1px solid #bda06a}.mbsp-head h2{color:#e8d5a6;font-size:1.45em;margin:4px 0 7px}.mbsp-head p{font-size:1em}.mbsp-head small{display:block;color:#e0d5c0;margin-top:10px;font-size:.83em}.mbsp-eyebrow{color:#d9bb7c;font-weight:bold;font-size:.85em}
.mbsp-counts{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;margin:12px 0}.mbsp-counts>div{background:#fff;border:1px solid #d9c8a0;border-radius:11px;padding:9px;text-align:center;display:grid;gap:2px}.mbsp-counts strong{font-size:1.45em;color:#142d40;line-height:1.2}.mbsp-counts span{font-size:.83em;color:#6b6250}
.mbsp-nav{position:sticky;top:0;z-index:2;background:#f8f5ed;padding:8px 0;display:flex;gap:6px;flex-wrap:wrap}.mbsp-nav button{font:inherit;font-weight:600;font-size:.83em;background:#fff;border:1px solid #cbb888;border-radius:20px;padding:6px 12px;color:#142d40;cursor:pointer}.mbsp-nav button:hover,.mbsp-nav button:focus-visible{background:#142d40;color:#f5dfac}
.mbsp-section{scroll-margin-top:70px;margin:15px 0}.mbsp-section h3{font-size:1.1em;margin:0 0 10px;padding:8px 12px;border-inline-start:4px solid #b69b60;background:#ede5d2;border-radius:7px;color:#142d40}.mbsp-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:11px}.mbsp-three{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.mbsp-card{min-width:0;background:#fff;border:1px solid #d8c8a6;border-radius:12px;padding:12px;overflow-wrap:anywhere;box-shadow:0 2px 7px #142d4009}.mbsp-card header{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px}.mbsp .mbsp-card h4{font-size:1em;color:#173049;border:0;padding:0;margin:0;flex:1}.mbsp-num,.mbsp-stepno{display:grid;place-items:center;background:#163044;color:#f5dfac;border-radius:50%;min-width:29px;width:29px;height:29px;font-weight:bold;font-size:.86em}.mbsp-pri{font-size:.75em;border-radius:12px;padding:2px 7px;font-weight:bold;background:#ede8dc;color:#6b6250}.mbsp-pri.high{background:#f8e7e2;color:#963c30}.mbsp-pri.medium{background:#f7edcf;color:#805a0d}.mbsp-pri.low{background:#e8eeeb;color:#486152}.mbsp-issue.high{border-inline-start:4px solid #ab6253}.mbsp-issue.medium{border-inline-start:4px solid #bba060}.mbsp-issue.low{border-inline-start:4px solid #789082}
.mbsp-field{margin-top:8px;display:grid;gap:1px}.mbsp-field>b{font-size:.83em;color:#806429}.mbsp-field>div{white-space:pre-wrap}.mbsp-fact,.mbsp-deadline{margin:7px 0;background:#f6f3e8;border:1px solid #e5dac0;border-radius:8px;padding:8px 10px}.mbsp-fact span,.mbsp-deadline>b{font-size:.82em;color:#82652c;font-weight:bold}.mbsp blockquote{margin:4px 0;padding:3px 9px;border-inline-start:2px solid #bda06a;white-space:pre-wrap}.mbsp-deadline small{display:block}.mbsp-pending{color:#97572c;display:block;font-size:.85em;margin-top:7px}.mbsp-ref{padding:6px;border-top:1px solid #e9e1d1;margin-top:6px;font-size:.83em}.mbsp-ref summary{cursor:pointer}.mbsp-ref summary>span{color:#896b35;font-size:.86em}.mbsp-ref button{white-space:normal;text-align:start;max-width:100%}.mbsp-ref small{display:block;color:#74684f}.mbsp-balance{border-top:4px solid #b69b60}.mbsp-balance.strength{border-top-color:#6f927b}.mbsp-balance.weakness{border-top-color:#ab6253}.mbsp-balance h4 span{float:left;border-radius:12px;background:#f0ebdf;padding:1px 8px}.mbsp-point{border-top:1px solid #e9e1d1;padding-top:9px;margin-top:9px}.mbsp-point p{margin:3px 0}.mbsp-timeline{display:grid;gap:10px}.mbsp-step{display:grid;grid-template-columns:34px minmax(0,1fr);gap:9px;align-items:start}.mbsp-stepno{margin-top:12px;position:relative}.mbsp-meta{font-size:.85em;color:#74684f;border-bottom:1px solid #e8dfcc;padding-bottom:5px}.mbsp-duel{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px}.mbsp-duel>div:first-child,.mbsp-duel>div:nth-child(2){background:#f5eee7;padding:9px;border-radius:8px}.mbsp-duel>div:nth-child(2){background:#edf2ed}.mbsp-duel>div>span{font-weight:bold;color:#765c2c}.mbsp-duel-bottom{grid-column:1/-1}.mbsp-condition{background:#f6f0de;padding:9px;border-radius:8px;font-weight:600}.mbsp-negotiate{margin-top:10px;border-top:3px solid #b69b60}.mbsp-legacy{padding:10px;margin-bottom:10px;border:1px solid #d9c8a0;color:#7c5c19;border-radius:8px;background:#f8f1dc}
@media(max-width:850px){.mbsp-three{grid-template-columns:1fr}.mbsp-grid{grid-template-columns:1fr}.mbsp-counts{grid-template-columns:repeat(3,minmax(0,1fr))}.mbsp-duel{grid-template-columns:1fr}.mbsp-duel-bottom{grid-column:auto}.mbc-plan-modal .mbc-sbody{padding:8px}}
@media(max-width:480px){.mbsp-counts{grid-template-columns:repeat(2,minmax(0,1fr))}.mbsp-nav{position:static}.mbsp-head{padding:14px}.mbc-smodal.mbc-plan-modal{width:calc(100vw - 32px);max-height:calc(100dvh - 32px);box-sizing:border-box}}
.mbc-sbody{max-height:62vh;overflow:auto;padding:18px 22px}.mbc-sbody h4{color:#7A5A06;border-bottom:1px solid rgba(184,137,43,.35);padding-bottom:3px;margin:14px 0 6px}.mbc-ch.lev>span{color:#2F6B1F}.mbc-emptyw{margin:0 0 8px}.mbc-strat header small{display:block;color:#666;font-weight:400;margin-top:3px}.mbc-conflict{display:flex;gap:14px;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;background:#FDECEC;border:1.5px solid #D33;border-inline-start:6px solid #C62828;border-radius:14px;padding:12px 16px;margin:10px 0;color:#7A1C1C}.mbc-conflict b{font-size:15.5px}.mbc-conflict ul{margin:6px 0 4px;padding-inline-start:18px}.mbc-conflict small{color:#9A3A3A}.mbc-cfix{display:flex;gap:8px;align-items:flex-end;flex-wrap:wrap}.mbc-cfix label{display:flex;flex-direction:column;gap:3px;font-weight:700;font-size:13px;min-width:200px}.mbc-dsearch{align-items:flex-end;margin-bottom:8px}.mbc-dsearch label{display:flex;flex-direction:column;gap:3px;font-weight:700;font-size:13px;min-width:260px}.mbc-dn{display:block;color:#7A5A06}.mbc-tags{display:flex;flex-wrap:wrap;gap:6px;font-size:12px}.mbc-tags span{padding:2px 8px;border-radius:999px;background:#F1E8D2}
.mbc-subs{display:flex;flex-wrap:wrap;gap:6px}.mbc-subs button{border:1px solid var(--line,#e5dccb);background:var(--panel,#FBF6EA);border-radius:999px;padding:7px 14px;font:inherit;cursor:pointer}
.mbc-subs button.on{background:linear-gradient(135deg,#0B1B2B,#1B3654);color:#F3D58A;border-color:#C9A24A}.mbc-subs i{font-style:normal;margin-inline-start:6px;background:#C9A24A;color:#0B1B2B;border-radius:999px;padding:0 7px;font-size:12px}
.mbc-body{display:grid;gap:10px}
.mbc-run{background:var(--panel,#FBF6EA);border:1px solid var(--line,#e5dccb);border-radius:14px;padding:12px 14px}.mbc-run p{margin:0 0 8px}.mbc-run textarea{width:100%;box-sizing:border-box}
.mbc-rowb{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;justify-content:space-between;margin-top:8px}.mbc-rowb small{color:var(--muted,#6b7280);flex:1;min-width:220px}
.mbc-warn{color:#8A4B00;background:#FFF3DC;border:1px solid #F0D49A;border-radius:10px;padding:8px 10px;margin:6px 0 0}.mbc-warn.sm{font-size:12.5px;padding:5px 8px}
.mbc-empty{padding:8px 4px}
.mbc-f{background:#fff;border:1px solid var(--line,#e5dccb);border-radius:14px;padding:12px 14px;border-inline-start:4px solid #C9A24A}
.mbc-f.is-fixed{border-inline-start-color:#B7791F}.mbc-s.s-f{background:#FDF3E1;color:#8A5A12}
.mbc-fixb{display:inline-flex;align-items:center;gap:5px;border-color:#D9B26A;color:#8A5A12;background:#FFFAF0}.mbc-fixb:hover{background:#FDF3E1}
.mbc-fixrec{display:flex;gap:8px;align-items:flex-start;margin:8px 0 0;padding:9px 12px;border-radius:10px;background:#FFFAF0;border:1px solid #F0DDB4;color:#5B4310;font-size:13.5px}.mbc-fixrec ul{margin:4px 0 0;padding-inline-start:18px}.mbc-fixrec svg{flex:none;margin-top:3px}
.mbx-f{background:#F8F6F1;border:1px solid #E7E1D4;border-radius:12px;padding:10px 14px}.mbx-f b{display:block;margin:4px 0 6px;font-size:15.5px}.mbx-f p{margin:3px 0;font-size:13.5px;display:flex;gap:8px}.mbx-f p span{flex:none;min-width:62px;color:#6B7280}.mbx-f p.r{color:#1F4D33}
.mbx-sec{border:1px solid #E5E7EB;border-radius:12px;margin:8px 0;background:#fff}.mbx-sec.on{border-color:#D9B26A;background:#FFFCF5}
.mbx-h{display:flex;align-items:center;gap:8px;padding:10px 12px;cursor:pointer;flex-wrap:wrap}.mbx-h small{color:#6B7280;font-size:12.5px;margin-inline-start:auto}
.mbx-b{display:none;padding:0 12px 12px}.mbx-sec.on .mbx-b{display:block}.mbx-b:empty{display:none!important}
.mbx-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px 10px}.mbx-g label{display:flex;flex-direction:column;gap:4px;font-size:13px}.mbx-g .wide{grid-column:1/-1}
.mbx-n{display:flex;flex-direction:column;gap:4px;margin-top:10px;font-size:13.5px}.mbx-n small{color:#6B7280}
html.night .mbx-f,html.night .mbx-sec,html.night .mbc-fixrec{background:#1d2433;border-color:#38425a;color:inherit}html.night .mbx-sec.on{border-color:#B7791F}
.mbc-f.is-approved{border-inline-start-color:#2F7D4F}.mbc-f.is-rejected{border-inline-start-color:#9CA3AF;opacity:.75}
.mbc-f header{display:flex;flex-wrap:wrap;gap:6px 8px;align-items:center;margin-bottom:8px}.mbc-f header b{flex:1;min-width:200px;font-size:15px}
.mbc-k{font-size:12px;font-weight:700;color:#0B1B2B;background:#F3D58A;border-radius:6px;padding:1px 8px}
.mbc-u,.mbc-s{font-size:11.5px;border-radius:999px;padding:1px 8px}.u-h{background:#FDE2E2;color:#9B1C1C}.u-m{background:#FEF3C7;color:#8A4B00}.u-l{background:#E5F4E4;color:#2F5D3A}
.s-p{background:#EEF2FF;color:#3730A3}.mbc-s.s-a{background:#E5F4E4;color:#2F5D3A}.mbc-s.s-r{background:#F3F4F6;color:#4B5563}
.mbc-chain{display:grid;gap:0;border:1px solid #efe6d0;border-radius:10px;overflow:hidden}
.mbc-ch{display:grid;grid-template-columns:130px 1fr;border-top:1px solid #efe6d0}.mbc-ch:first-child{border-top:0}
.mbc-ch>div{background:#fff}.mbc-ch>span{background:#FBF6EA;color:#8A6A25;font-weight:700;font-size:12.5px;padding:7px 10px}.mbc-ch>div{padding:7px 10px;line-height:1.7}
.mbc-ch.risk>div{background:#FFF8F0}.mbc-ch.reply>div{background:#F4FAF5}
.mbc-ref{border:1px solid #C9A24A;background:#FBF6EA;color:#0B1B2B;border-radius:8px;padding:1px 7px;font:inherit;font-size:12.5px;cursor:pointer;margin:2px 0}.mbc-ref.cmp{border-style:dashed;color:#6b5a3a}
.mbc-doc{display:inline-block;background:#EEF2F7;border-radius:8px;padding:1px 7px;font-size:12.5px;margin:2px 0}.mbc-doc.sm{font-size:11.5px}
.mbc-unv{background:#FFE4E4;color:#A33;padding:0 5px;border-radius:5px;font-size:12px}
.mbc-f footer{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;margin-top:8px}.mbc-f footer small{color:var(--muted,#6b7280)}
.mbc-dec{display:flex;gap:6px}.mbc-who{font-size:12.5px;color:#4B5563}
.mbc-rep{line-height:1.9}.mbc-rep h4{margin:10px 0 4px;color:#8A6A25}.mbc-rep p{margin:4px 0}.mbc-rep ul{margin:4px 0;padding-inline-start:20px}.mbc-refs{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.mbc-mizan{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;align-items:start}.mbc-col{display:grid;gap:8px;background:var(--panel,#FBF6EA);border-radius:14px;padding:10px;border:1px solid var(--line,#e5dccb)}
.mbc-col h4{margin:0;padding:6px 10px;border-radius:10px;color:#fff}.mbc-col.pro h4{background:#2F7D4F}.mbc-col.con h4{background:#9B1C1C}.mbc-col.neu h4{background:#4B5563}
.mbc-col .mbc-ch{grid-template-columns:1fr}.mbc-col .mbc-ch>span{padding:4px 10px}
@media (max-width:980px){.mbc-mizan{grid-template-columns:1fr}}
@media (max-width:640px){.mbc-ch{grid-template-columns:1fr}.mbc-ch>span{padding:4px 10px}}
.mbc-tbl{width:100%;border-collapse:collapse;background:#fff;border-radius:12px;overflow:hidden;font-size:13.5px}.mbc-tbl th,.mbc-tbl td{padding:8px 10px;border-bottom:1px solid #efe6d0;text-align:start;vertical-align:top}.mbc-tbl th{background:#FBF6EA;color:#8A6A25}
.mbc-ok{color:#2F5D3A}.mbc-prog{color:#8A4B00}
.mbc-opt summary{cursor:pointer;color:#8A6A25;font-size:13px;margin-bottom:6px}
.mbc-go{display:inline-flex;align-items:center;gap:8px;padding:10px 18px;font-size:15px;background:linear-gradient(135deg,#0B1B2B,#1B3654)!important;color:#F3D58A!important;border:1px solid #C9A24A!important;box-shadow:0 0 0 0 rgb(201 162 74 / .5);animation:mbcPulse 2.4s ease-in-out infinite}
.mbc-go .mbc-mk{width:22px;height:22px}.mbc-go:disabled{animation:none;opacity:.6}
@keyframes mbcPulse{0%,100%{box-shadow:0 0 0 0 rgb(201 162 74 / .45)}50%{box-shadow:0 0 0 8px rgb(201 162 74 / 0)}}
.mbc-think{display:flex;gap:18px;align-items:center;padding:18px 20px;border-radius:16px;background:radial-gradient(circle at 85% 50%,#1B3654,#0B1B2B 70%);border:1px solid #C9A24A;color:#F2E6C4;min-height:86px}
.mbc-think b{display:block;color:#F3D58A;font-size:16px;margin-bottom:4px}.mbc-think span{display:block;font-size:14px}.mbc-think span.in{animation:mbcIn .5s ease}
@keyframes mbcIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.mbc-orb{position:relative;width:64px;height:64px;flex:none;display:grid;place-items:center}.mbc-orb .mbc-mk{width:40px;height:40px;animation:mbcGlow 1.6s ease-in-out infinite}
.mbc-orb i{position:absolute;inset:0;border-radius:50%;border:2px solid transparent;border-top-color:#F3D58A;animation:mbcSpin 1.4s linear infinite}
.mbc-orb i:nth-child(3){inset:6px;border-top-color:transparent;border-left-color:#C9A24A;animation-duration:2.1s;animation-direction:reverse}.mbc-orb i:nth-child(4){inset:-6px;border-top-color:rgb(243 213 138 / .35);animation-duration:3.2s}
@keyframes mbcSpin{to{transform:rotate(360deg)}}@keyframes mbcGlow{50%{filter:drop-shadow(0 0 14px rgb(243 213 138 / .9))}}
.mbc-map{background:#fff;border:1px solid var(--brass,#C9A24A);border-radius:16px;padding:14px 16px;display:grid;gap:12px}
.mbc-mhead{display:flex;gap:16px;align-items:center;flex-wrap:wrap}
.mbc-ring{--p:0;width:92px;height:92px;border-radius:50%;flex:none;display:grid;place-content:center;text-align:center;background:radial-gradient(closest-side,#fff 78%,transparent 79%),conic-gradient(#2F7D4F calc(var(--p)*1%),#F1E8D2 0)}
.mbc-ring b{font-size:22px;color:#0B1B2B;line-height:1}.mbc-ring small{font-size:10.5px;color:#8A6A25}
.mbc-msum{flex:1;min-width:240px}.mbc-msum>b{font-size:17px;display:block}.mbc-msum>small{color:var(--muted,#6b7280)}
.mbc-fcs{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.mbc-fc{display:inline-flex;gap:6px;align-items:center;border:1px solid var(--line,#e5dccb);background:#FBF6EA;border-radius:999px;padding:4px 12px;font:inherit;font-size:13px;cursor:pointer;color:inherit;text-decoration:none}
.mbc-fc b{font-size:15px}.mbc-fc.on{outline:2px solid #C9A24A}.mbc-fc.ok b{color:#2F7D4F}.mbc-fc.warn b{color:#B45309}.mbc-fc.bad b{color:#9B1C1C}.mbc-fc.bolt{background:#FDE2E2}
.mbc-tl{list-style:none;margin:0;padding:0 0 0 0;position:relative}.mbc-tl::before{content:"";position:absolute;inset-inline-start:118px;top:6px;bottom:6px;width:2px;background:linear-gradient(#C9A24A,#efe6d0)}
.mbc-tl>li{display:grid;grid-template-columns:104px 28px 1fr;align-items:start;padding:8px 0;animation:mbcIn .4s ease both}
.mbc-tl>li:nth-child(n+2){animation-delay:.04s}.mbc-date{grid-column:1;text-align:end;font-size:12.5px;color:#8A6A25;font-weight:700;padding-top:3px}
.mbc-dot{grid-column:2;justify-self:center;width:14px;height:14px;border-radius:50%;margin-top:4px;border:3px solid #fff;box-shadow:0 0 0 2px #C9A24A;background:#C9A24A;position:relative;z-index:1}
.mbc-tl li.ok .mbc-dot{background:#2F7D4F;box-shadow:0 0 0 2px #2F7D4F}.mbc-tl li.warn .mbc-dot{background:#F59E0B;box-shadow:0 0 0 2px #F59E0B}.mbc-tl li.bad .mbc-dot{background:#B91C1C;box-shadow:0 0 0 2px #B91C1C}
.mbc-tl li.imp-high .mbc-fx p:first-child{font-weight:700}
.mbc-fx{grid-column:3;background:#FCFAF4;border:1px solid #efe6d0;border-radius:12px;padding:8px 12px}.mbc-fx p{margin:0 0 6px;line-height:1.75}
.mbc-meta{display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:12px}.mbc-st{border-radius:999px;padding:1px 8px;font-weight:700}.mbc-st.ok{background:#E5F4E4;color:#2F5D3A}.mbc-st.warn{background:#FEF3C7;color:#92400E}.mbc-st.bad{background:#FDE2E2;color:#9B1C1C}
.mbc-pt{background:#EEF2F7;border-radius:999px;padding:1px 8px}
.mbc-need{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;margin-top:8px;padding:6px 10px;border-radius:10px;background:#FFF8EB;border:1px dashed #F0D49A;font-size:13px}
.mbc-cx{border-top:1px solid #efe6d0;padding-top:10px}.mbc-cx h4{margin:0 0 8px;color:#9B1C1C}.mbc-cxi{border:1px solid #F5C2C2;background:#FFF7F7;border-radius:12px;padding:10px 12px;margin-bottom:8px}
.mbc-vs{display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:center;margin:6px 0}.mbc-vs>div{background:#fff;border:1px solid #f1d5d5;border-radius:10px;padding:6px 10px;font-size:13.5px}.mbc-vs>span{font-size:20px}
.mbc-l{font-weight:700;color:#8A6A25}.mbc-map footer{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between}.mbc-map footer small{color:var(--muted,#6b7280)}
@media (max-width:640px){.mbc-tl::before{inset-inline-start:13px}.mbc-tl>li{grid-template-columns:28px 1fr}.mbc-date{grid-column:2;text-align:start}.mbc-dot{grid-column:1;grid-row:1}.mbc-fx{grid-column:2}.mbc-vs{grid-template-columns:1fr}}
@media (prefers-reduced-motion:reduce){.mbc-go,.mbc-orb i,.mbc-orb .mbc-mk,.mbc-tl>li{animation:none}}
.mbc-dts{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px}
.mbc-amd{display:inline-block;background:#fef2f2;color:#991b1b;border:1px solid #fca5a5;border-radius:8px;padding:2px 8px;margin:2px 4px;font-size:12.5px;font-weight:700}
.mbc-dwarn{background:#fef2f2;border:1px solid #fca5a5;border-inline-start:5px solid #b91c1c;color:#7f1d1d;border-radius:10px;padding:10px 14px;margin:8px 0}.mbc-dwarn ul{margin:6px 0 0;padding-inline-start:20px}.mbc-dwarn li{margin:3px 0}
.mbc-dgh{margin:14px 0 8px;font-size:14px;font-weight:700}.mbc-dgh small{font-weight:400;opacity:.7;margin-inline-start:6px}
.mbc-dt{position:relative;display:grid;gap:4px;text-align:start;padding:12px 14px;border-radius:14px;border:1px solid var(--line,#e5dccb);background:#fff;font:inherit;cursor:pointer;transition:.15s}
.mbc-dt:hover{border-color:#C9A24A;transform:translateY(-1px)}.mbc-dt.on{background:linear-gradient(135deg,#0B1B2B,#1B3654);color:#F2E6C4;border-color:#C9A24A;box-shadow:0 6px 18px rgb(11 27 43 / .18)}
.mbc-dt b{font-size:15px}.mbc-dt.on b{color:#F3D58A}.mbc-dt small{color:var(--muted,#6b7280);font-size:12px}.mbc-dt.on small{color:#C9D4DB}
.mbc-dt i{position:absolute;top:8px;inset-inline-end:8px;font-style:normal;font-size:10.5px;background:#C9A24A;color:#0B1B2B;border-radius:999px;padding:1px 7px}
.mbc-di{font-size:22px;line-height:1}
.mbc-draft{background:#fff;border:1px solid var(--brass,#C9A24A);border-radius:16px;padding:14px 16px;display:grid;gap:10px}
.mbc-draft header{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.mbc-draft header b{font-size:16px;flex:1}.mbc-draft header small{color:var(--muted,#6b7280);width:100%}
.mbc-paper{background:#FFFEFA;border:1px solid #eadcb8;border-radius:6px;padding:28px 34px;font-family:'Amiri','Traditional Arabic',serif;font-size:17px;line-height:2.05;box-shadow:inset 0 0 0 6px #fbf7ec,0 2px 10px rgb(0 0 0 / .05);max-height:620px;overflow:auto}
.mbc-paper h4{text-align:center;color:#0B1B2B}.mbc-paper p{margin:2px 0}
.mbc-notes{background:#FFF8EB;border:1px dashed #F0D49A;border-radius:12px;padding:10px 14px;font-size:13.5px}.mbc-notes b{color:#8A4B00}
.mbc-draft footer{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between}
@media (max-width:640px){.mbc-paper{padding:16px;font-size:15.5px}}
html.night .mbc-dt,html.night .mbc-draft{background:#14213a;color:#e5e7eb}html.night .mbc-paper{background:#0f1a2e;color:#e5e7eb}
.mbc-drop{display:grid;justify-items:center;gap:4px;text-align:center;padding:22px 16px;margin:6px 0 10px;border:2px dashed #C9A24A;border-radius:16px;background:linear-gradient(180deg,#FFFDF6,#FBF3DE);cursor:pointer;transition:.15s}
.mbc-drop:hover{background:#FBF0D2;transform:translateY(-1px)}.mbc-drop b{font-size:16px;color:#0B1B2B}.mbc-drop small{color:var(--muted,#6b7280);max-width:560px}.mbc-drop .mbc-di{font-size:32px}
.mbc-or select{flex:1;min-width:200px}
.mbc-paste{margin:0 0 10px}.mbc-mic.on{background:#9B1C1C!important;color:#fff!important;animation:mbcPulse 1.2s infinite}.mbc-paste summary{cursor:pointer;font-weight:700;color:#0B1B2B;padding:6px 0}.mbc-paste textarea{width:100%;box-sizing:border-box;margin-top:6px}
.mbc-rb{background:#fff;border:1px solid var(--brass,#C9A24A);border-radius:16px;padding:14px 16px;display:grid;gap:12px}
.mbc-rb>header{display:flex;gap:10px;align-items:flex-start}.mbc-rb>header>div{flex:1}.mbc-rb>header b{font-size:16px;display:block}.mbc-rb>header small{color:var(--muted,#6b7280)}
.mbc-rbs h4{margin:0 0 8px;padding:6px 12px;border-radius:10px;background:linear-gradient(135deg,#0B1B2B,#1B3654);color:#F3D58A;font-size:14px}
.mbc-fd{border:1px solid #efe6d0;border-radius:12px;padding:8px 12px;margin-bottom:8px;background:#FCFAF4}.mbc-fd>div{display:flex;gap:8px;align-items:center;justify-content:space-between}.mbc-fd p{margin:4px 0}
.mbc-q{margin:6px 0 0;padding:6px 10px;border-inline-start:3px solid #4C8A5B;background:rgba(76,138,91,.08);font-size:13px;line-height:1.8}.mbc-q.bad{border-color:#B5483A;background:rgba(181,72,58,.08)}.mbc-q small{display:block;opacity:.75}
.mbc-pt2{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,3fr);gap:0;border:1px solid #efe6d0;border-radius:12px;overflow:hidden;margin-bottom:8px}
.mbc-cl{background:#F7F3EA;padding:10px 12px;border-inline-end:3px solid #C9A24A}.mbc-cl p{margin:4px 0 0;color:#4B5563;font-size:13.5px;line-height:1.75}
.mbc-pn{font-size:12px;font-weight:700;color:#8A6A25}
.mbc-rp{padding:10px 12px;display:grid;gap:6px}.mbc-rp p{margin:0;line-height:1.85}
.mbc-pos{justify-self:start;font-size:12px;font-weight:700;border-radius:999px;padding:1px 10px}.mbc-pos.bad{background:#FDE2E2;color:#9B1C1C}.mbc-pos.ok{background:#E5F4E4;color:#2F5D3A}.mbc-pos.warn{background:#FEF3C7;color:#92400E}.mbc-pos.neu{background:#F3F4F6;color:#4B5563}
.mbc-rb footer{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between}
@media (max-width:760px){.mbc-pt2{grid-template-columns:1fr}.mbc-cl{border-inline-end:0;border-bottom:3px solid #C9A24A}}
html.night .mbc-rb,html.night .mbc-rp{background:#14213a;color:#e5e7eb}html.night .mbc-cl,html.night .mbc-fd{background:#1b2a47;color:#e5e7eb}
.mbc-chg{display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center;justify-content:space-between;padding:12px 16px;border-radius:16px;background:#EEF6FF;border:1px solid #9CC3EE}
.mbc-chg b{color:#1E3A5F}.mbc-chg ul{margin:6px 0 0;padding-inline-start:20px;font-size:13.5px}
.mbc-cm{background:#fff;border:1px solid var(--brass,#C9A24A);border-radius:16px;padding:14px 16px;display:grid;gap:10px}.mbc-cm header{display:flex;gap:8px;align-items:center}.mbc-cm header b{flex:1}
.mbc-cmt{width:100%;box-sizing:border-box;font-size:15px;line-height:1.9;background:#F4FAF5}.mbc-cm footer{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between}.mbc-cm footer small{color:var(--muted,#6b7280)}
html.night .mbc-cm{background:#14213a;color:#e5e7eb}
.mbt{margin:0 0 16px;border-radius:18px;border:1px solid #C9A24A;background:linear-gradient(135deg,#0B1B2B,#1B3654);padding:14px 16px;color:#F2E6C4;animation:mbcIn .4s ease}
.mbt header{display:flex;gap:10px;align-items:center;margin-bottom:10px}.mbt header b{display:block;color:#F3D58A;font-size:17px}.mbt header small{color:#C9D4DB}
.mbt-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:12px}.mbt-c{background:rgb(255 255 255 / .05);border:1px solid rgb(201 162 74 / .35);border-radius:14px;padding:8px}
.mbt-c h4{margin:2px 6px 6px;color:#F3D58A;font-size:13.5px}
.mbt-r{display:flex;gap:10px;align-items:center;width:100%;text-align:start;background:transparent;border:0;border-top:1px solid rgb(255 255 255 / .08);color:inherit;font:inherit;padding:8px 6px;cursor:pointer;border-radius:8px}
.mbt-r:first-of-type{border-top:0}.mbt-r:hover{background:rgb(243 213 138 / .1)}
.mbt-no{flex:none;font-size:12px;color:#F3D58A;min-width:92px}.mbt-t{flex:1;min-width:0}.mbt-t b{display:block;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mbt-t small{color:#C9D4DB;font-size:12px}
.mbt-tags{display:flex;gap:4px;flex-wrap:wrap;justify-content:flex-end}.mbt-tags i{font-style:normal;font-size:11px;border-radius:999px;padding:1px 7px}.mbt-tags .h{background:#9B1C1C;color:#fff}.mbt-tags .c{background:#1E3A5F;color:#cfe3ff}.mbt-tags .p{background:#C9A24A;color:#0B1B2B}
html.night .mbc-map,html.night .mbc-fx{background:#14213a;color:#e5e7eb}
html.night .mbc-f,html.night .mbc-tbl{background:#14213a;color:#e5e7eb}html.night .mbc-ch>span,html.night .mbc-tbl th{background:#1b2a47;color:#F3D58A}`;

/* رفع مستندات إلى القضية من داخل حقيبتها (تبويب البينات): عدة ملفات، تُحفظ بملفها، ويُقرأ نص Word والنص وPDF النصي فور الرفع.
   كان الطريق الوحيد صفحة الأرشيف خارج القضية مع قائمة اختيار، وتسجّل الاسم دون الملف. */
const CD_KINDS=['عقد','محضر','كشف حساب','إنذار عدلي','مراسلة','وكالة','لائحة','حكم','قرار','تبليغ','إقرار','سند أو كمبيالة أو شيك','تقرير خبير','صورة هوية','مستند'];
const cdGuess=name=>{const base=String(name||'').replace(/\.[^.]+$/,''),dm=/(\d{4})-(\d{2})-(\d{2})/.exec(base);
 const t=base.replace(/(\d{4})-(\d{2})-(\d{2})/,'').replace(/^\s*\d{1,2}\s*[-_.]\s*/,'').replace(/[-_]+/g,' ').replace(/\s+/g,' ').trim();
 return{title:t||base,date:dm?dm[0]:'',kind:CD_KINDS.find(x=>t.startsWith(x.split(' ')[0]))||(/^(رد|رسالة|كتاب|خطاب|بريد)(\s|$)/.test(t)?'مراسلة':'مستند')}};
/* تصنيف حافظة المستندات (binder TYPES) من النوع الذي اختاره المحامي، حتى لا يُعاد تصنيفه من العنوان (ظهر حياً: «كشف حساب العقد» صُنّف عقداً) */
const CD_CAT={'عقد':'عقد','وكالة':'وكالة','لائحة':'لائحة','حكم':'حكم','قرار':'حكم','صورة هوية':'هوية','إنذار عدلي':'إنذار','تبليغ':'إنذار','مراسلة':'مراسلة','محضر':'بينة','كشف حساب':'بينة','إقرار':'بينة','سند أو كمبيالة أو شيك':'بينة','تقرير خبير':'بينة'};
const CD_AUTO=['docx','txt','pdf'];
function cdAsk(files){return new Promise(res=>{const old=document.getElementById('cdUpAsk');if(old)old.remove();
 const ov=document.createElement('div');ov.id='cdUpAsk';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','رفع مستندات إلى القضية');ov.dir='rtl';
 ov.style.cssText='position:fixed;inset:0;z-index:10060;background:rgba(10,14,24,.5);display:flex;align-items:center;justify-content:center;padding:16px';
 const inp='width:100%;box-sizing:border-box;padding:7px 9px;border:1px solid #d6cdb8;border-radius:8px;font:inherit;background:#fff;color:#17283A';
 ov.innerHTML='<div style="background:#fffdf8;color:#17283A;border-radius:14px;padding:18px 20px;width:min(760px,100%);max-height:90vh;overflow:auto;box-shadow:0 20px 60px rgba(0,0,0,.3)"><h3 style="margin:0 0 4px;font-size:18px">رفع مستندات إلى القضية</h3><p style="margin:0 0 12px;font-size:13px;color:#5b6472">راجع عنوان كل مستند ونوعه وتاريخه (تاريخ المستند نفسه لا تاريخ الرفع)، ثم ارفع.</p>'
  +'<datalist id="cdKinds">'+CD_KINDS.map(x=>'<option value="'+e(x)+'">').join('')+'</datalist>'
  +files.map((f,i)=>{const g=i===0&&window.MQ_cdPreset?{...cdGuess(f.name),...window.MQ_cdPreset}:cdGuess(f.name);return '<div style="display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1.2fr) minmax(0,1fr);gap:8px;margin-bottom:8px;align-items:end"><label style="font-size:12px">العنوان<input data-i="'+i+'" data-f="title" maxlength="200" value="'+e(g.title)+'" style="'+inp+'"></label><label style="font-size:12px">النوع<input data-i="'+i+'" data-f="kind" list="cdKinds" maxlength="60" value="'+e(g.kind)+'" style="'+inp+'"></label><label style="font-size:12px">التاريخ<input type="date" data-i="'+i+'" data-f="date" value="'+e(g.date)+'" style="'+inp+'"></label><small style="grid-column:1/-1;color:#7a8290;direction:ltr;text-align:right;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+e(f.name)+'</small></div>'}).join('')
  +'<div style="display:flex;gap:8px;justify-content:flex-start;margin-top:12px"><button type="button" class="btn pri" id="cdUpGo">رفع '+files.length+(files.length>1?' مستندات':' مستند')+'</button><button type="button" class="btn" id="cdUpNo">إلغاء</button></div></div>';
 document.body.appendChild(ov);const done=v=>{ov.remove();res(v)};
 ov.querySelector('#cdUpNo').onclick=()=>done(null);ov.addEventListener('keydown',x=>{if(x.key==='Escape')done(null)});
 ov.querySelector('#cdUpGo').onclick=()=>{const out=files.map(()=>({}));ov.querySelectorAll('input[data-i]').forEach(n=>{out[Number(n.dataset.i)][n.dataset.f]=String(n.value||'').trim()});done(out)};
 const first=ov.querySelector('input');if(first)first.focus()})}
A.caseDocPick=async(kid,el)=>{const files=[...((el&&el.files)||[])].slice(0,20);if(el)el.value='';if(!files.length||!kid)return;
 if(files.some(f=>f.size>25*1024*1024))return toast('أحد الملفات أكبر من 25 ميغابايت.');
 const meta=await cdAsk(files);if(!meta)return;
 const made=[];let read=0,fail=0;toast('يرفع '+files.length+(files.length>1?' مستندات':' مستنداً')+'…');
 try{for(let i=0;i<files.length;i++){const f=files[i],m=meta[i]||{};
   const up=await fetch('/api/admin/case-file?name='+encodeURIComponent(f.name),{method:'POST',headers:{'content-type':f.type||'application/octet-stream'},credentials:'same-origin',body:f});const j=await up.json().catch(()=>({}));if(!up.ok)throw new Error((j.error||'تعذّر حفظ الملف')+' — '+f.name);
   const did='d'+Date.now().toString(36)+i;docs.push({id:did,k:kid,title:m.title||f.name.replace(/\.[^.]+$/,''),kind:m.kind||'مستند',date:/^\d{4}-\d{2}-\d{2}$/.test(m.date||'')?m.date:new Date().toISOString().slice(0,10),src:'رفع إلى القضية',pages:1,shared:false,file:j.file,...(CD_CAT[m.kind]?{bnCat:CD_CAT[m.kind]}:{})});made.push({did,f})}
 }catch(x){toast(x.message)}
 if(!made.length)return;
 if(window.MQ&&MQ.saveState)MQ.saveState();if(window.MQ&&MQ.flush)await MQ.flush();
 if(typeof window.MQ_extract==='function')for(const {did,f} of made){const ext=extOf(f.name);if(!CD_AUTO.includes(ext))continue;const url=URL.createObjectURL(f);
   try{const r=await window.MQ_extract(url,ext),text=String((r&&r.text)||'').trim();if(text.replace(/\s/g,'').length<20)continue;
    const rr=await fetch('/api/admin/misbar/case/doctext',{method:'POST',headers:{'content-type':'application/json'},credentials:'same-origin',body:JSON.stringify({k:kid,doc:did,text,via:ext})});if(rr.ok)read++;else fail++}
   catch(x){fail++}finally{URL.revokeObjectURL(url)}}
 if(String(ST.k)===String(kid)){try{ST.data=await api()}catch(x){}}
 if(typeof render==='function')render();
 toast('رُفع '+made.length+(made.length>1?' مستندات':' مستند')+' إلى القضية'+(read?'، وقُرئ نص '+read+' منها':'')+(made.length-read?'؛ الباقي يُقرأ من تبويب المسبار («قراءة» أو «إدخال النص يدوياً»)':'')+'.')};
{const c2=document.createElement('style');c2.textContent='.mbc-dt.mis{opacity:.5;filter:saturate(.55)}.mbc-dt.mis:hover,.mbc-dt.mis.on{opacity:.9}';document.head.appendChild(c2)}
document.addEventListener('change',ev=>{const t=ev.target;if(t&&t.id==='caseDocUp')A.caseDocPick(t.getAttribute('data-k'),t)});
document.head.appendChild(css);

/* Read-only render adapter for temporary Hujjah context; no original action state is changed. */
window.MQ_labTemplateOutput=(d,t)=>{
 const saved={k:ST.k,data:ST.data,sub:ST.sub,open:ST.open,busy:ST.busy};
 try{
  const fs=(d.findings||[]).filter(f=>f.task===t);
  Object.assign(ST,{k:d.case?.id,data:{...d,canWrite:false},sub:t,open:Object.fromEntries(fs.map(f=>[f.id,true])),busy:''});
  if(t==='log')return logView(ST.data);
  if(t==='mizan')return fs.length?mizanMatrix(fs):'';
  return fs.map(f=>t==='strategy'?'<article class="mbc-card"><h3>'+e(f.title)+'</h3>'+strategyVisual(f)+'</article>':t==='facts'?mapView(f):t==='rebut'?rebutCard(f):t==='judgment'?judgCard(f):t==='draft'?'<article class="mbc-card"><h3>'+e(f.title)+'</h3>'+draftWarn(f)+'<div class="mbc-paper">'+richText(f.text||'',f)+'</div>'+(f.notes?'<div class="mbc-notes">'+richText(f.notes,f)+'</div>':'')+'</article>':t==='client'?'<article class="mbc-card"><h3>'+e(f.title)+'</h3><textarea class="field" rows="8">'+e(f.text||'')+'</textarea><p class="m">مسودة رسالة للمراجعة والنسخ؛ لا إرسال إلى موكل بلا ملف مرتبط.</p></article>':card0(f)).join('');
 }finally{Object.assign(ST,saved)}
};

})();
