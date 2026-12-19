(()=>{
const h=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const toast=m=>{if(typeof window.toast==='function')window.toast(m);else try{(0,eval)('toast')(m)}catch(e){}};
/* ── البحث الذكي: نية المحامي ← الأداة المناسبة (لائحة دعوى ← مركز الصياغة، فصل تعسفي ← الحاسبة، سؤال ← المسبار) ──
   يُستعمل في خانة «الاستشارة السريعة» وفي البحث الشامل (Ctrl+K). المطابقة محلية بلا ذكاء اصطناعي. */
const INORM=s=>String(s||'').replace(/[ً-ْٰـ]/g,'').replace(/[إأآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/[^ء-يa-z0-9 ]+/gi,' ').replace(/\s+/g,' ').trim().toLowerCase();
const ISTEM=w=>w.replace(/^(وال|بال|فال|كال|لل|ال|و)(?=\S{3,})/,'');
const IQ=/^(ما|ماذا|كيف|هل|متي|اين|لماذا|كم|من هو|ما هي|ما هو|اريد ان اعرف|اشرح)\s|[؟?]\s*$/;
const goDraft=id=>()=>{if(typeof A.nav==='function')A.nav('draft');setTimeout(()=>{if(typeof A.drPick==='function')A.drPick(id)},120)};
const goCalc=(k,pre)=>()=>{if(typeof A.nav==='function')A.nav('calc');setTimeout(()=>{if(window.MQ_calcQuick)window.MQ_calcQuick(k,pre)},150)};
const goMk=(note)=>()=>{if(typeof A.nav==='function')A.nav('makanz');if(note)setTimeout(()=>toast(note),300)};
const goTool=t=>()=>{if(typeof A.nav==='function')A.nav('makanz');setTimeout(()=>A.mkTool&&A.mkTool(t),200)};
const goNav=v=>()=>A.nav&&A.nav(v);
const goAct=a=>()=>{if(typeof A[a]==='function')A[a]();else toast('غير متاح')};
/* [العنوان، الوصف، الكلمات الدالة، التنفيذ، الأيقونة] */
const INTENTS=[
 ['لائحة دعوى مطالبة مالية','صياغة · مركز الصياغة',['لائحه دعوي','دعوي مطالبه','مطالبه ماليه','رفع دعوي','اقامه دعوي','لائحه الدعوي','دعوي حقوقيه','دعوي دين'],goDraft('B12'),'📄'],
 ['لائحة دعوى إخلاء مأجور','صياغة · مركز الصياغة',['اخلاء','اخلاء ماجور','دعوي اخلاء','اخلاء مستاجر','طرد مستاجر'],goDraft('B13'),'🏠'],
 ['لائحة جوابية','صياغة · مركز الصياغة',['لائحه جوابيه','جوابيه','رد علي دعوي','الرد علي لائحه الدعوي'],goDraft('B14'),'↩'],
 ['لائحة استئناف حكم حقوقي','صياغة · مركز الصياغة',['لائحه استئناف','استئناف','طعن بالاستئناف','استانف'],goDraft('B17'),'⚖'],
 ['إنذار عدلي بالمطالبة بمبلغ','صياغة · مركز الصياغة',['انذار عدلي','انذار','اخطار عدلي','كاتب العدل انذار'],goDraft('B11'),'✉'],
 ['طلب حجز تحفظي','صياغة · مركز الصياغة',['حجز تحفظي','طلب حجز','حجز احتياطي'],goDraft('B15'),'🔒'],
 ['طلب مستعجل لإثبات حالة','صياغة · مركز الصياغة',['اثبات حاله','طلب مستعجل','مستعجل'],goDraft('B16'),'⚡'],
 ['طلب فتح ملف تنفيذ','صياغة · مركز الصياغة',['فتح ملف تنفيذ','طلب تنفيذ','دائره التنفيذ','تنفيذ حكم','تنفيذ شيك'],goDraft('B18'),'🏛'],
 ['قائمة بينات خطية وشهود','صياغة · مركز الصياغة',['قائمه بينات','بينات','شهود','قائمه شهود'],goDraft('B19'),'🧾'],
 ['محضر تسليم مستندات للموكل','صياغة · مركز الصياغة',['محضر تسليم','تسليم مستندات'],goDraft('C20'),'📦'],
 ['عقد إيجار شقة سكنية','صياغة · مركز الصياغة',['عقد ايجار','ايجار شقه','عقد اجار','ايجار سكني'],goDraft('A01'),'🏢'],
 ['عقد إيجار محل تجاري','صياغة · مركز الصياغة',['ايجار محل','محل تجاري','ايجار تجاري'],goDraft('A02'),'🏪'],
 ['اتفاقية أتعاب محاماة','صياغة · مركز الصياغة',['اتفاقيه اتعاب','اتعاب محاماه','عقد اتعاب','اتعاب'],goDraft('A03'),'💼'],
 ['وكالة خاصة','صياغة · مركز الصياغة',['وكاله خاصه','وكاله','توكيل'],goDraft('A04'),'✍'],
 ['اتفاقية صلح وتسوية نزاع','صياغة · مركز الصياغة',['صلح','تسويه نزاع','اتفاقيه صلح','عقد صلح','مصالحه'],goDraft('A05'),'🤝'],
 ['إقرار دين وجدولة سداد','صياغة · مركز الصياغة',['اقرار دين','جدوله سداد','سند دين','اقرار بدين'],goDraft('A06'),'🧾'],
 ['مخالصة مالية وتسوية ذمة','صياغة · مركز الصياغة',['مخالصه','براءه ذمه','تسويه ذمه'],goDraft('A07'),'✅'],
 ['عقد بيع منقول','صياغة · مركز الصياغة',['عقد بيع','بيع سياره','بيع منقول','بيع'],goDraft('A08'),'🚗'],
 ['عقد توريد مواد وبضائع','صياغة · مركز الصياغة',['عقد توريد','توريد'],goDraft('A09'),'📦'],
 ['عقد عمل فردي','صياغة · مركز الصياغة',['عقد عمل','تعيين موظف','عقد موظف'],goDraft('A10'),'👷'],
 ['طلب تأجيل جلسة','مختبر الحُجّة · بعد التحليل',['تاجيل جلسه','طلب تاجيل','تاجيل'],goMk('حلّل الوقائع أولاً، ثم اختر «طلب تأجيل جلسة» من أدوات ما بعد التحليل'),'🗓'],
 ['تقرير حالة القضية للموكل (واتساب)','مختبر الحُجّة · بعد التحليل',['تقرير حاله','رساله للموكل','تحديث الموكل','واتساب الموكل'],goMk('حلّل الوقائع أولاً، ثم اختر «تقرير حالة القضية للموكل» من أدوات ما بعد التحليل'),'💬'],
 ['مذكرة دفاع','مختبر الحُجّة · بعد التحليل',['مذكره دفاع','دفوع','مذكره','قائمه الدفوع','رد علي مذكره'],goMk('حلّل الوقائع أولاً، ثم اختر «مذكرة دفاع» أو «قائمة الدفوع» من أدوات ما بعد التحليل'),'🛡'],
 ['تحليل قضية (مختبر الحُجّة — مكنز عدالة القانون سابقاً)','تحليل الوقائع والثغرات والسند',['تحليل قضيه','تحليل الوقائع','مكنز','تحليل'],goNav('makanz'),'🔎'],
 ['حاسبة التعويضات العمالية','الحاسبات · مكافأة + فصل تعسفي + إجازات',['مكافاه نهايه الخدمه','نهايه الخدمه','فصل تعسفي','تعويض عمالي','حقوق عماليه','حساب مكافاه','بدل اجازات','بدل اشعار'],goCalc('lab'),'👷'],
 ['حاسبة حوادث الطرق','الحاسبات · إصابة وعجز',['حادث سير','حادث طرق','حوادث الطرق','تعويض حادث','نسبه العجز','عجز'],goCalc('road'),'🚗'],
 ['حساب تعويض الوفاة (الدية)','الحاسبات · حوادث الطرق',['ديه','الديه','تعويض وفاه','وفاه حادث'],goCalc('road',{rmode:'death'}),'🕊'],
 ['حاسبة المدد الإجرائية','الحاسبات · آخر يوم في المهلة',['مده','مهله','ميعاد','مده استئناف','مده الاستئناف','ميعاد استئناف','مهله الاستئناف','مهله الطعن','مده الطعن','ميعاد الاستئناف','حساب المده','اخر موعد','ميعاد الطعن'],goCalc('dur'),'📅'],
 ['حاسبة الفوائد القانونية','الحاسبات · فائدة بسيطة',['فوائد','فائده','الفائده القانونيه'],goCalc('int'),'💹'],
 ['حاسبة رسوم المحاكم','الحاسبات · الرسوم التقديرية',['رسوم','رسوم المحكمه','رسوم الدعوي','رسوم المحاكم'],goCalc('fee'),'🏛'],
 ['بيانات نشر بانتظار تأكيد المحامي','المسبار · مراجعة العدد والصفحة والتاريخ',['بيانات النشر','تاكيد النشر','مراجعه النشر','بانتظار التاكيد','تشريعات للمراجعه'],()=>{if(typeof A.nav==='function')A.nav('misbar');setTimeout(()=>A.mbReview&&A.mbReview(),200)},'📰'],
 ['مستخرج المبادئ','أداة: حكم كامل ← مبدأ في جملة',['مبدا','استخراج مبدا','مستخرج المبادي','مبادي'],goTool('principle'),'📜'],
 ['كاشف التعارض','أداة: مقارنة نصين قانونيين',['تعارض','مقارنه نصين','كاشف التعارض','مقارنه قانون'],goTool('conflict'),'⚔'],
 ['قضية جديدة','فتح ملف قضية',['قضيه جديده','ملف جديد','فتح ملف','فتح قضيه'],goAct('newCase'),'📁'],
 ['موكل جديد','إضافة موكل',['موكل جديد','اضافه موكل','عميل جديد'],goAct('newClient'),'👤'],
 ['جلسة جديدة','لقضية من قضاياك',['جلسه جديده','اضافه جلسه','موعد جلسه'],goAct('qhOpen'),'🗓'],
];
const ITOK=INTENTS.map(it=>({it,label:INORM(it[0]),keys:it[2].map(INORM)}));
function intentMatch(q,max=5){const n=INORM(q);if(n.length<2)return[];const qs=n.split(' ').map(ISTEM);const out=[];
 for(const x of ITOK){let s=0;
  for(const k of x.keys){if(n===k)s=Math.max(s,100);else if(n.includes(k))s=Math.max(s,60+k.length);else if(k.startsWith(n)&&n.length>=3)s=Math.max(s,50+n.length)}
  const lt=x.label.split(' ').map(ISTEM),kt=new Set(x.keys.join(' ').split(' ').map(ISTEM).concat(lt));const hit=qs.filter(w=>w.length>=2&&[...kt].some(t=>t===w||(w.length>=3&&t.startsWith(w)))).length;
  if(hit)s=Math.max(s,20*hit/qs.length+10*hit);
  if(s>=18)out.push({it:x.it,s})}
 return out.sort((a,b)=>b.s-a.s).slice(0,max)}
window.MQ_intents=q=>intentMatch(q).map(m=>({label:m.it[0],sub:m.it[1],icon:m.it[4],score:m.s,run:m.it[3]}));
window.MQ_runIntent=label=>{const it=INTENTS.find(x=>x[0]===label);if(it)it[3]()};
/* هل نُنفّذ النية مباشرة عند «إرسال»؟ فقط إن لم يكن سؤالاً وكانت المطابقة قوية والعبارة قصيرة */
const intentDirect=q=>{const n=INORM(q);if(IQ.test(String(q).trim())||n.split(' ').length>6)return null;const m=intentMatch(q,2);return m[0]&&m[0].s>=60&&(!m[1]||m[0].s-m[1].s>=8)?m[0].it:null};

/* ── واجهة الاقتراحات: تحت خانة «اسأل المسبار» وفي البحث الشامل ── */
(()=>{const st=document.createElement('style');st.textContent=`
.qc{position:relative;z-index:40;overflow:visible!important}.qc-f{position:relative;overflow:visible!important}.si-box{position:absolute;inset-inline:12px;top:calc(100% + 8px);z-index:9999;background:#fffdf8;color:#1d2a3a;border:1px solid #d9cfa8;border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.14);padding:6px;max-height:360px;overflow:auto}
.si-h{font-size:12px;opacity:.65;padding:4px 10px}.si-b{display:flex;gap:10px;align-items:center;width:100%;text-align:start;border:0;background:none;padding:8px 10px;border-radius:9px;cursor:pointer;font:inherit;color:inherit}
.si-b:hover,.si-b.on{background:var(--hover,rgba(20,90,160,.09))}.si-b i{font-style:normal;width:26px;text-align:center;font-size:17px}.si-b b{font-weight:600}.si-b small{display:block;opacity:.65;font-size:12px}
.si-b kbd{margin-inline-start:auto;font-size:11px;opacity:.6;border:1px solid currentColor;border-radius:5px;padding:0 5px}.si-ask{border-top:1px dashed var(--line,#d9dee5);margin-top:4px;padding-top:4px}
.gint .gcmd-b{display:flex}`;document.head.appendChild(st)})();
let SI={sel:-1,list:[]};
const siBtn=(m,i,on)=>`<button type="button" class="si-b${on?' on':''}" data-act="smartGo" data-v="${h(m.it[0])}" data-i="${i}"><i>${m.it[4]}</i><span><b>${h(m.it[0])}</b><small>${h(m.it[1])}</small></span>${on?'<kbd>إدخال</kbd>':''}</button>`;
function siClose(){document.querySelectorAll('.si-box').forEach(x=>x.remove());SI={sel:-1,list:[]}}
function siDraw(){const inp=document.getElementById('qcQ'),sec=inp&&inp.closest('.qc-f');if(!sec)return;
 sec.querySelectorAll('.si-box').forEach(x=>x.remove());const q=inp.value.trim();if(q.length<2)return SI={sel:-1,list:[]};
 const ms=intentMatch(q,5);SI.list=ms;if(!ms.length)return;
 const dir=intentDirect(q);if(SI.sel<0&&dir)SI.sel=0;if(SI.sel>=ms.length)SI.sel=ms.length-1;
 const ask=q.length>=8?`<div class="si-ask"><button type="button" class="si-b${SI.sel===-2?' on':''}" data-act="smartAsk"><i>⚖</i><span><b>ابحث في مختبر الحُجّة</b><small>«${h(q.slice(0,60))}»</small></span></button></div>`:'';
 document.body.insertAdjacentHTML('beforeend',`<div class="si-box" role="listbox"><div class="si-h">انتقل مباشرة إلى</div>${ms.map((m,i)=>siBtn(m,i,i===SI.sel)).join('')}${ask}</div>`);siPos()}
function siPos(){const b=document.querySelector('body>.si-box'),f=document.getElementById('qcForm');if(!b||!f)return;const r=f.getBoundingClientRect();Object.assign(b.style,{position:'fixed',top:(r.bottom+8)+'px',left:(r.left+12)+'px',width:(r.width-24)+'px',right:'auto'})}
addEventListener('resize',siPos);addEventListener('scroll',siPos,true);
A.smartGo=(v,el)=>{const lbl=v;siClose();const gi=document.getElementById('gq');if(el&&el.closest&&el.closest('#gres')&&gi){gi.value='';gi.blur();const r=document.getElementById('gres');if(r)r.hidden=true}
 const i=document.getElementById('qcQ');if(i&&el&&el.closest&&el.closest('.si-box')){i.value='';if(typeof QC_TXT!=='undefined')try{QC_TXT=''}catch(x){}}window.MQ_runIntent(lbl)};
A.smartAsk=()=>{const i=document.getElementById('qcQ');const q=i?i.value:'';siClose();window.MK_consult(q)};
document.addEventListener('input',e=>{if(e.target&&e.target.id==='qcQ'){SI.sel=-1;setTimeout(siDraw,0)}});
document.addEventListener('focusin',e=>{if(e.target&&e.target.id==='qcQ'&&e.target.value.trim())setTimeout(siDraw,0)});
document.addEventListener('click',e=>{if(!e.target.closest('.qc,.si-box'))siClose()});
document.addEventListener('keydown',e=>{if(!e.target||e.target.id!=='qcQ')return;const n=SI.list.length;
 if(e.key==='Escape'){siClose();return}
 if(n&&(e.key==='ArrowDown'||e.key==='ArrowUp')){e.preventDefault();const ask=e.target.value.trim().length>=8;const seq=[...SI.list.keys()].concat(ask?[-2]:[]);let k=seq.indexOf(SI.sel);k=e.key==='ArrowDown'?(k+1)%seq.length:(k<=0?seq.length-1:k-1);SI.sel=seq[k];siDraw()}},true);
/* إرسال الخانة: اقتراح محدَّد ← تنفيذه؛ نية قوية بلا سؤال ← تنفيذها؛ وإلا سؤال للمسبار */
window.addEventListener('submit',e=>{if(!e.target||e.target.id!=='qcForm')return;const i=document.getElementById('qcQ'),q=i?i.value.trim():'';
 let it=null;if(SI.sel>=0&&SI.list[SI.sel])it=SI.list[SI.sel].it;else if(SI.sel!==-2)it=intentDirect(q)||(q.length<8&&!IQ.test(q)?(intentMatch(q,1)[0]||{}).it:null);
 if(!it)return siClose();e.preventDefault();e.stopImmediatePropagation();siClose();if(i)i.value='';try{QC_TXT=''}catch(x){}it[3]()},true);
/* البحث الشامل (Ctrl+K): كتلة «اذهب إلى» فوق النتائج */
function gIntents(){const q=document.getElementById('gq'),r=document.getElementById('gres');if(!q||!r)return;r.querySelectorAll('.gint').forEach(x=>x.remove());
 const t=q.value.trim();if(t.length<2)return;const ms=intentMatch(t,4);const ask=t.length>=6;if(!ms.length&&!ask)return;
 const askB=ask?`<button type="button" class="si-b gcmd-b" data-act="smartAskG"><i>⚖</i><span><b>ابحث في مختبر الحُجّة</b><small>«${h(t.slice(0,60))}» — تحليل مستند إلى نصوص المسبار</small></span></button>`:'';
 r.insertAdjacentHTML('afterbegin',`<div class="gcmd gint"><div class="gcmd-h">${ms.length?'اذهب إلى':'المسبار'}</div>${ms.map((m,i)=>siBtn(m,i,false).replace('si-b','si-b gcmd-b')).join('')}${askB}</div>`);r.hidden=false}
A.smartAskG=()=>{const g=document.getElementById('gq'),t=g?g.value.trim():'';if(g){g.value='';g.blur()}const r=document.getElementById('gres');if(r)r.hidden=true;window.MK_consult(t.length<8?t+' — ما الحكم القانوني؟':t)};
addEventListener('DOMContentLoaded',()=>{const q=document.getElementById('gq');if(!q)return;q.addEventListener('input',()=>setTimeout(gIntents,30));
 const r=document.getElementById('gres');if(r&&window.MutationObserver)new MutationObserver(()=>{if(!r.querySelector('.gint')&&q.value.trim().length>=2)gIntents()}).observe(r,{childList:true});
 q.addEventListener('keydown',e=>{if(e.key!=='Enter')return;const it=intentDirect(q.value);if(!it)return;e.preventDefault();e.stopImmediatePropagation();q.value='';q.blur();const r=document.getElementById('gres');if(r)r.hidden=true;it[3]()},true)});

})();
