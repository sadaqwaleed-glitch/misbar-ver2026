/* ── الحاسبات القانونية: تعويض حوادث الطرق، الحقوق العمالية، رسوم المحاكم والفائدة ──
   الحساب حتمي (calc-engine.js) وكل سطر بمادته. عقل المسبار الواعي يُستعمل اختيارياً لاستخراج المعطيات من سرد المحامي فقط.
   الناتج يُحفظ في مستندات القضية أو يُطبع أو يُرسل إلى الصياغة بالصوت ليُبنى عليه لائحة. */
(function(){
const e=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const E=window.MQCALC;if(!E)return;
const online=()=>!!(window.MQ&&MQ.online)&&!document.body.classList.contains('mq-private');
const fmt=n=>Number(n||0).toLocaleString('en-US',{minimumFractionDigits:0,maximumFractionDigits:2});
const LS=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(_){return null}},SV=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}};
const CS={tab:'insurance',k:'',text:'',ins:{workEndAge:60,discountPct:3,currency:'ILS',fxJod:5},lab:{minWage:1880,termination:'arbitrary',contract:'open'},fee:{court:'auto'},intr:{},res:null,ai:null,busy:false,err:'',feeCfg:LS('mq_feecfg')||{}};
{const i=NAV.findIndex(n=>n[0]==='laws');NAV.splice((i>=0?i:NAV.findIndex(n=>n[0]==='tpls'))+1,0,['calc','الحاسبات القانونية'])}

const TABS=[['insurance','تعويض حادث طرق','قانون التأمين 20/2005'],['labour','حقوق عمالية','قانون العمل 7/2000'],['fees','رسوم المحاكم','قرار مجلس الوزراء 6/2023'],['interest','فائدة','نسبة يحددها المحامي']];
const F=(id,label,v,extra='')=>`<label>${label}<input class="field" id="${id}" value="${e(v??'')}" ${extra}></label>`;
const N=(id,label,v,extra='')=>F(id,label,v,'type="number" step="any" inputmode="decimal" '+extra);
const D=(id,label,v)=>F(id,label,v,'type="date"');
const CK=(id,label,v)=>`<label class="rl-ck"><input type="checkbox" id="${id}" ${v?'checked':''}> ${label}</label>`;
const SEL=(id,label,v,opts)=>`<label>${label}<select class="field" id="${id}">${opts.map(([a,b])=>`<option value="${a}" ${a===v?'selected':''}>${b}</option>`).join('')}</select></label>`;

V.calc=()=>{const k=K(CS.k);
 return `<div class="head"><div><h1>الحاسبات القانونية</h1><p class="sub">حساب حتمي بنصوص المواد؛ ما لا نص فيه يُدخله المحامي ويُعلَّم «تقدير». الناتج مسودة للمراجعة.</p></div>
  <label class="cl-case">القضية <select class="field" id="clK"><option value="">— دون قضية —</option>${cases.map(c=>`<option value="${c.id}" ${c.id===CS.k?'selected':''}>${e(c.no)} · ${e((C(c.client)||{}).name||'')}</option>`).join('')}</select></label></div>
 <div class="tabs cl-tabs">${TABS.map(([id,t,s])=>`<button class="${CS.tab===id?'on':''}" data-act="clTab" data-v="${id}" title="${s}">${t}</button>`).join('')}</div>
 <div class="cl-grid"><section class="panel"><div class="bd"><form class="form cl-form" id="fCalc">${CS.tab==='insurance'?insForm():CS.tab==='labour'?labForm():CS.tab==='fees'?feeForm():intForm()}
  ${CS.err?`<div class="wide ai-err">${e(CS.err)}</div>`:''}<div class="wide toolbar"><button class="btn pri">احسب</button>${CS.tab==='fees'?'<button type="button" class="btn" data-act="clFeeCfg">إعدادات الجدول</button>':''}</div></form></div></section>
 <section class="panel"><div class="bd" id="clOut">${CS.res?result():`<div class="empty">املأ المعطيات ثم اضغط «احسب»${online()&&(CS.tab==='insurance'||CS.tab==='labour')?'، أو اسرد الوقائع بصوتك في المربع أعلاه فتُستخرج المعطيات تلقائياً':''}.</div>`}</div></section></div>`};

function narr(kind){if(!online())return '';return `<div class="wide ai-dict cl-narr"><div class="ai-mic-row"><button type="button" class="ai-mic sm" data-act="clMic" aria-label="إملاء السرد">🎙</button><div><b>اسرد الوقائع</b> <span class="m">(اختياري)</span> فتُستخرج المعطيات إلى الحقول، وتبقى الأسماء مخفية عن الخدمة</div></div>
 <textarea class="field" id="clText" data-voice rows="3" placeholder="${kind==='labour'?'مثال: عمل موكلنا منذ 1/3/2016 براتب 4200 شيكل وفُصل بتاريخ 15/9/2025 دون إشعار ولا سبب…':'مثال: أصيب موكلنا بتاريخ 12/5/2025، عمره 34 سنة وأجره 3500 شيكل، مكث 6 ليالٍ وأُجريت له عملية، ونسبة العجز الدائم 15%…'}">${e(CS.text)}</textarea>
 <div class="ai-interim" id="aiInterim"></div><div class="toolbar"><button type="button" class="btn sm" data-act="clExtract" ${CS.busy?'disabled':''}>${CS.busy?'جارٍ الاستخراج…':'استخراج المعطيات من السرد'}</button>${CS.ai&&CS.ai.missing&&CS.ai.missing.length?`<span class="m">ناقص: ${e(CS.ai.missing.join('، '))}</span>`:''}</div>
 ${CS.ai&&CS.ai.assumptions&&CS.ai.assumptions.length?`<div class="m">افتراضات الاستخراج: ${e(CS.ai.assumptions.join('؛ '))}</div>`:''}</div>`}
function insForm(){const i=CS.ins;return narr('insurance')+`
 ${CK('i_died','وفاة المصاب',i.died)}${N('i_dependantsShare','حصة الورثة المعالين % (م154)',i.dependantsShare)}
 ${N('i_disability','نسبة العجز الدائم الطبي %',i.disability)}${N('i_functionalDisability','نسبة العجز الوظيفي % (للكسب المستقبلي؛ تُترك فتُساوي الطبي)',i.functionalDisability)}
 ${N('i_nights','ليالي المستشفى',i.nights)}${CK('i_operations','أُجريت عملية جراحية استلزمت المكوث',i.operations)}
 ${N('i_monthlyWage','الأجر الشهري',i.monthlyWage)}${N('i_sectorAvgWage','معدل الأجور في قطاع المصاب (الإحصاء الفلسطيني، م155)',i.sectorAvgWage)}
 ${D('i_accidentDate','تاريخ الحادث',i.accidentDate)}${D('i_returnDate','تاريخ العودة للعمل (للعجز المؤقت)',i.returnDate)}
 ${N('i_tempDays','أو أيام العجز المؤقت',i.tempDays)}${N('i_age','عمر المصاب',i.age)}
 ${N('i_workEndAge','سن نهاية العمل (تقدير)',i.workEndAge)}${N('i_discountPct','نسبة خصم الدفع الفوري % سنوياً (م157، تقدير)',i.discountPct)}
 ${N('i_medical','نفقات العلاج الموثقة',i.medical)}${N('i_advancePaid','دفعات مستعجلة مدفوعة (تُخصم)',i.advancePaid)}
 ${CK('i_notified','تم الإخطار خلال 30 يوماً (م148)',i.notified)}${SEL('i_currency','عملة الأجر والنفقات',i.currency,[['ILS','شيكل'],['JOD','دينار'],['USD','دولار']])}${N('i_fxJod','سعر الدينار الأردني بهذه العملة (لتحويل مبالغ م152–154)',i.fxJod)}`}
function labForm(){const i=CS.lab;return narr('labour')+`
 ${N('l_monthlyWage','آخر أجر شهري (دون الإضافي)',i.monthlyWage)}${N('l_minWage','الحد الأدنى للأجر النافذ (م89)',i.minWage)}
 ${D('l_start','بداية الخدمة',i.start)}${D('l_end','نهايتها',i.end)}
 ${N('l_years','أو سنوات الخدمة',i.years)}${SEL('l_termination','سبب الانتهاء',i.termination,[['arbitrary','فصل تعسفي'],['dismissal','فصل لسبب (م40/41)'],['resignation','استقالة'],['end_of_term','انتهاء المدة'],['agreed','اتفاق']])}
 ${SEL('l_contract','نوع العقد',i.contract,[['open','غير محدد المدة'],['fixed','محدد المدة']])}${N('l_unusedLeaveYears','سنوات الإجازة غير المستعملة (حتى 2)',i.unusedLeaveYears)}
 ${CK('l_noticeGiven','أُعطي الإشعار قبل شهر',i.noticeGiven)}${CK('l_justifiedLeave','ترك مبرر (م42/1) يستحق المكافأة كاملة',i.justifiedLeave)}
 ${CK('l_hazardous','عمل خطر أو ضار بالصحة',i.hazardous)}${CK('l_commission','يعمل بالقطعة أو بالعمولة (م48)',i.commission)}
 ${N('l_unpaidWages','أجور متأخرة',i.unpaidWages)}${N('l_overtime','بدل عمل إضافي',i.overtime)}
 ${N('l_other','مبالغ أخرى',i.other)}${F('l_otherLabel','وصفها',i.otherLabel)}
 <div class="wide cl-sub">${CK('l_injury','إصابة عمل',i.injury)}</div>
 ${N('l_injuryTempDays','أيام العجز المؤقت عن الإصابة',i.injuryTempDays)}${N('l_injuryDisability','نسبة العجز الدائم %',i.injuryDisability)}
 ${CK('l_injuryDeath','وفاة عن الإصابة',i.injuryDeath)}${N('l_age','عمر العامل',i.age)}${N('l_avg3Wage','متوسط أجر آخر 3 أشهر (م130)',i.avg3Wage)}${N('l_wd','أيام العمل في الشهر لحساب الأجر اليومي (الافتراضي 26 — تم التوحيد وفقاً لقرار المستشار)',i.wd,'min="20" max="30" placeholder="26"')}`}
function feeForm(){const i=CS.fee;return `${N('f_value','قيمة الدعوى بالدينار الأردني',i.value)}${SEL('f_court','المحكمة',i.court,[['auto','تلقائي حسب القيمة'],['mag','صلح'],['first','بداية']])}
 ${CK('f_appeal','استئناف',i.appeal)}${CK('f_cassation','نقض',i.cassation)}${CK('f_execution','تنفيذ',i.execution)}`}
function intForm(){const i=CS.intr;return `${N('n_principal','المبلغ',i.principal)}${N('n_ratePct','النسبة السنوية %',i.ratePct)}${D('n_from','من',i.from)}${D('n_to','إلى',i.to)}`}

function read(){const g=id=>{const x=document.getElementById(id);return x?(x.type==='checkbox'?x.checked:x.value):undefined};
 const pick=(p,o)=>{document.querySelectorAll(`#fCalc [id^="${p}"]`).forEach(x=>{o[x.id.slice(2)]=x.type==='checkbox'?x.checked:x.value})};
 const k=document.getElementById('clK');if(k)CS.k=k.value;const t=document.getElementById('clText');if(t)CS.text=t.value;
 if(CS.tab==='insurance')pick('i_',CS.ins);else if(CS.tab==='labour')pick('l_',CS.lab);else if(CS.tab==='fees')pick('f_',CS.fee);else pick('n_',CS.intr)}
A.clTab=v=>{read();CS.tab=v;CS.res=null;CS.err='';render()};
document.addEventListener('change',ev=>{if(ev.target.id==='clK'){read();}});
document.addEventListener('submit',ev=>{if(ev.target.id!=='fCalc')return;ev.preventDefault();ev.stopImmediatePropagation();read();CS.err='';
 try{if(CS.tab==='insurance')CS.res={kind:'insurance',...E.insurance({...CS.ins,today:iso(TODAY)})};else if(CS.tab==='labour')CS.res={kind:'labour',...E.labour(CS.lab)};else if(CS.tab==='fees')CS.res={kind:'fees',...E.fees(CS.fee,CS.feeCfg)};else CS.res={kind:'interest',...E.interest(CS.intr)}}
 catch(er){CS.err='تعذّر الحساب: '+er.message}render()},true);

function result(){const r=CS.res,t=TABS.find(x=>x[0]===r.kind);
 const rows=(r.lines||[]).map(l=>`<tr class="${l.amount<0?'neg':''}"><td><b>${e(l.label)}</b>${l.detail?`<div class="m">${e(l.detail)}</div>`:''}${l.basis?`<div class="cl-basis">${e(l.basis)}</div>`:''}${l.est?`<div class="cl-est">⚠ ${e(l.est)}</div>`:''}</td><td class="mono num">${fmt(l.amount)}</td></tr>`).join('');
 return `<h2 class="cl-h">${t[1]} <span class="m">${t[2]}</span></h2>
 ${r.kind==='interest'?`<div class="kgrid"><div class="k"><small>الأيام</small><b>${r.days}</b></div><div class="k"><small>الفائدة</small><b>${fmt(r.amount)}</b></div><div class="k ok"><small>الإجمالي</small><b>${fmt(r.total)}</b></div></div><p class="m">${e(r.note)}</p>`
 :`<table class="cl-tbl"><tbody>${rows||'<tr><td colspan="2" class="m">لا بنود مستحقة بالمعطيات المدخلة.</td></tr>'}</tbody><tfoot><tr><td>الإجمالي${r.kind==='insurance'?' بال'+(r.currency==='ILS'?'شيكل':r.currency==='JOD'?'دينار':'دولار')+' (منه الضرر المعنوي '+fmt(r.moral)+' دينار)':''}</td><td class="mono num">${fmt(r.total)}</td></tr></tfoot></table>`}
 ${(r.warnings||[]).map(w=>`<div class="ai-err">${e(w)}</div>`).join('')}${(r.notes||[]).map(n=>`<div class="cl-note">${e(n)}</div>`).join('')}
 ${r.currencyNote?`<p class="m">${e(r.currencyNote)}</p>`:''}${r.source?`<p class="m">${e(r.source)} — ${e(r.note||'')}</p>`:''}
 ${r.basisRefs?`<details class="cl-refs"><summary>نصوص المواد المعتمدة (${r.basisRefs.length})</summary><ul>${r.basisRefs.map(x=>`<li>${e(x)}</li>`).join('')}</ul></details>`:''}
 <div class="ai-warn">مسودة حسابية للمراجعة؛ السلطة التقديرية للمحكمة في العناصر المعلَّمة «تقدير» وفي تقدير نسب العجز والأجر المعتمد.</div>
 <div class="toolbar"><button class="btn pri" data-act="clSave">حفظ في مستندات القضية</button><button class="btn" data-act="clPrint">طباعة</button>${online()&&r.kind!=='interest'&&r.kind!=='fees'?'<button class="btn" data-act="clDraft">🎙 صياغة لائحة من هذا الحساب</button>':''}</div>`}
const asText=()=>{const r=CS.res,t=TABS.find(x=>x[0]===r.kind);return [t[1]+' — '+t[2],...(r.lines||[]).map(l=>`${l.label}: ${fmt(l.amount)}${l.detail?' ('+l.detail+')':''}\n   ${l.basis||''}${l.est?'\n   تقدير: '+l.est:''}`),'الإجمالي: '+fmt(r.total),...(r.notes||[]),...(r.warnings||[])].join('\n')};
A.clSave=()=>{read();const k=K(CS.k),r=CS.res;if(!r)return;if(!k)return toast('اختر القضية أولاً');if(window.MQ&&MQ.readOnly)return toast('صلاحيتك للاطلاع فقط');
 docs.push({id:'d'+Date.now().toString(36),k:k.id,title:TABS.find(x=>x[0]===r.kind)[1]+' — '+iso(TODAY),kind:'حساب',date:iso(TODAY),src:'الحاسبات القانونية',pages:1,shared:false,text:asText(),calc:{kind:r.kind,input:r.kind==='insurance'?CS.ins:r.kind==='labour'?CS.lab:r.kind==='fees'?CS.fee:CS.intr,total:r.total}});
 if(window.MQ&&MQ.saveState)MQ.saveState();toast('حُفظ الحساب في مستندات القضية '+k.no)};
A.clPrint=()=>{if(!window.MQP||!CS.res)return;read();const r=CS.res,k=K(CS.k),B=MQP.B,Es=MQP.esc,t=TABS.find(x=>x[0]===r.kind);
 MQP.open({label:t[1],build(){return {title:t[1],sub:(k?'في الدعوى رقم '+k.no+' · ':'')+t[2],ref:k?k.no:'',file:'calc-'+r.kind,
  blocks:[B.t(['البند','الأساس القانوني','المبلغ'],(r.lines||[]).map(l=>[Es(l.label)+(l.detail?'<br><small>'+Es(l.detail)+'</small>':''),'<small>'+Es(l.basis||'')+(l.est?'<br>تقدير: '+Es(l.est):'')+'</small>',fmt(l.amount)]),{num:[2],w:['38%','44%','18%']}),B.p('<b>الإجمالي: '+fmt(r.total)+'</b>'),...(r.notes||[]).map(n=>B.p(Es(n))),...(r.warnings||[]).map(w=>B.p(Es(w),'s')),B.box('مسودة حسابية للمراجعة؛ العناصر المعلَّمة «تقدير» خاضعة للسلطة التقديرية للمحكمة.','warn')],sign:['المحامي'],mark:'مسودة'}}})};
A.clDraft=()=>{read();const r=CS.res;if(!r||!A.aiOpenWith)return;const k=K(CS.k);if(!k)return toast('اختر القضية أولاً');
 const txt='بناءً على الحساب التالي وفق '+TABS.find(x=>x[0]===r.kind)[2]+':\n'+asText()+'\n\nنطلب الحكم للموكل بالمبلغ الإجمالي مع الرسوم والمصاريف وأتعاب المحاماة.';
 A.aiOpenWith(k.id,txt,'لائحة دعوى')};
A.clFeeCfg=()=>{read();const c={...E.FEES_DEFAULT,...CS.feeCfg},m=document.getElementById('modal');
 const rows=[['magPct','نسبة رسم الصلح %'],['magMin','حده الأدنى'],['magMax','حده الأقصى'],['magLimit','حد اختصاص الصلح بالقيمة (دينار)'],['firstPct1','نسبة البداية % عن الشريحة الأولى'],['firstBand','الشريحة الأولى (دينار)'],['firstPct2','النسبة % عما زاد'],['firstMax','سقف رسم البداية'],['appealFrac','نسبة الاستئناف والنقض من رسم الدرجة الأولى (0.5 = النصف)'],['execPct','نسبة التنفيذ %'],['execMaxMag','سقف التنفيذ صلح'],['execMaxFirst','سقف التنفيذ بداية']];
 m.innerHTML=`<div class="modal-bg" data-act="close"><div class="modal" role="dialog"><div class="head"><div><h1 style="font-size:22px">إعدادات جدول الرسوم</h1><p class="sub">${e(c.source)}</p></div><button class="btn sm" data-act="close">إغلاق</button></div>
  <form class="form" id="fFeeCfg">${rows.map(([k,l])=>N('c_'+k,l,c[k])).join('')}${F('c_source','المصدر',c.source)}<div class="wide toolbar"><button class="btn pri">حفظ</button><button type="button" class="btn" data-act="clFeeReset">الافتراضي</button></div></form></div></div>`};
A.clFeeReset=()=>{CS.feeCfg={};SV('mq_feecfg',{});A.close();toast('أُعيد الجدول إلى الافتراضي');render()};
document.addEventListener('submit',ev=>{if(ev.target.id!=='fFeeCfg')return;ev.preventDefault();ev.stopImmediatePropagation();const o={};ev.target.querySelectorAll('[id^="c_"]').forEach(x=>{o[x.id.slice(2)]=x.id==='c_source'?x.value:parseFloat(x.value)});CS.feeCfg=o;SV('mq_feecfg',o);A.close();toast('حُفظت الإعدادات');CS.res=null;render()},true);

/* الاستخراج بعقل المسبار الواعي والإملاء */
A.clMic=()=>{if(A.aiMic)A.aiMic('clText')};
A.clExtract=async()=>{read();if(CS.busy)return;if(!CS.text.trim())return toast('اسرد الوقائع أولاً');CS.busy=true;CS.err='';render();
 try{const k=K(CS.k);const r=await fetch('/api/admin/ai/calc',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({kind:CS.tab,text:CS.text,case:k?{client:(C(k.client)||{}).name,opponents:(k.opps||[]).map(o=>(O(o)||{}).name)}:{}})});const j=await r.json().catch(()=>({}));
  if(!r.ok)throw new Error(j.error||('HTTP '+r.status));CS.ai=j;const tgt=CS.tab==='labour'?CS.lab:CS.ins;for(const [a,b] of Object.entries(j.fields||{}))tgt[a]=typeof b==='boolean'?b:(b===1||b==='1')&&/^(died|operations|notified|noticeGiven|justifiedLeave|hazardous|commission|injury|injuryDeath)$/.test(a)?true:b;
  toast('استُخرجت '+Object.keys(j.fields||{}).length+' معطيات؛ راجعها ثم احسب')}catch(er){CS.err=er.message}CS.busy=false;render()};

/* ── الحاسبات القانونية (5 بطاقات + نافذة): عمالي، حوادث الطرق (إصابة / وفاة)، المدد الإجرائية، الفوائد، رسوم المحاكم ──
   حساب حتمي بلا ذكاء اصطناعي؛ نص المادة يظهر أسفل كل حاسبة. تُفتح أيضاً من «مختبر الحُجّة» عبر window.MQ_calcQuick */
const A144='1. يسأل كل من يستعمل مركبة آلية أو يأذن باستعمالها عن تعويض المصاب عن كل ضرر جسماني أو مادي أو معنوي ناتج عن حادث طرق كان للمركبة دخل فيه. 2. تكون مسؤولية من يستعمل المركبة أو من يأذن باستعمالها مسؤولية كاملة ومطلقة عن تعويض المصاب بغض النظر عما إذا كان هناك خطأ من جانبه أو من جانب المصاب أم لم يكن.';
const QL={
 lab:{t:'التعويضات العمالية',sub:'مكافأة + فصل تعسفي + إجازات + إشعار',law:'قانون العمل الفلسطيني رقم (7) لسنة 2000',ic:'👷',cite:'المواد 45 و46 و47 و74',
  arts:[['المادة (45)','للعامل الذي أمضى سنة من العمل الحق في مكافأة نهاية خدمة مقدارها أجر شهر عن كل سنة قضاها في العمل على أساس آخر أجر تقاضاه دون احتساب ساعات العمل الإضافية، وتحتسب لهذا الغرض كسور السنة.'],
        ['المادة (46)','1- يجوز لأي من طرفي عقد العمل غير محدد المدة إنهاؤه بمقتضى إشعار يرسل بعلم الوصول إلى الطرف الآخر قبل شهر من إنهاء العمل. 2- يحق للعامل الذي تلقى إشعاراً من صاحب العمل بإنهاء عقد العمل التغيب عن العمل طيلة النصف الثاني من أجل الإشعار ويعتبر تغيبه عملاً فعلياً في المنشأة. 3- يعتبر تعسفياً إنهاء عقد العمل دون وجود أسباب موجبة لذلك.'],
        ['المادة (47)','مع احتفاظه بكافة حقوقه القانونية الأخرى، يستحق العامل تعويضاً عن فصله تعسفياً مقداره أجر شهرين عن كل سنة قضاها في العمل على ألا يتجاوز التعويض أجره عن مدة سنتين.'],
        ['المادة (74)','1- يستحق العامل إجازة سنوية مدفوعة الأجر مدتها أسبوعان عن كل سنة في العمل، وثلاثة أسابيع للعامل في الأعمال الخطرة أو الضارة بالصحة ولمن أمضى خمس سنوات في المنشأة. 2- لا يجوز للعامل التنازل عن الإجازة السنوية. 3- بناء على اتفاق طرفي الإنتاج يجوز تجزئة الإجازة السنوية. 4- لا يجوز تجميع الإجازات السنوية لأكثر من سنتين.'],
        ['ملاحظة على المادة (71)','المادة (71) من القانون تخص ساعات العمل الإضافية (أجر ساعة ونصف عن كل ساعة إضافية)، لا الإجازات؛ وسند بدل الإجازات السنوية هو المادة (74).']]},
 road:{t:'تعويضات حوادث الطرق',sub:'إصابة (فقدان الكسب) أو وفاة',law:'قانون التأمين الفلسطيني رقم (20) لسنة 2005',ic:'🚗',cite:'المواد 144 و152–157',
  arts:[['المادة (144)',A144],
        ['المادة (152)','يكون التعويض عن الأضرار المعنوية الناجمة عن حادث الطرق على النحو الآتي: 1. خمسون ديناراً عن كل واحد بالمائة من نسبة العجز الدائم. 2. أربعون ديناراً عن كل ليلة يمكثها المصاب في المشفى أو أية مؤسسة علاجية للعلاج بسبب حادث الطرق. 3. خمسمائة دينار عن العملية أو العمليات الجراحية التي أجريت للمصاب بسبب حادث الطرق واستلزمت مكوثه في المشفى. 4. إذا لم يستحق المصاب تعويضاً بموجب الفقرات (1،2،3) من هذه المادة يحق له تعويضاً لا يزيد عن خمسمائة دينار أردني أو ما يعادلها بالعملة المتداولة قانوناً.'],
        ['المادة (153)','لا يجوز أن يزيد مجموع مبلغ التعويض عن الأضرار المعنوية عن عشرة آلاف دينار أردني أو ما يعادلها بالعملة المتداولة قانوناً.'],
        ['المادة (154)','إذا أدى الحادث إلى وفاة المصاب فإن المبلغ الذي يدفع لورثته هو خمسون بالمائة من الحد الأقصى المذكور في المادة (153) من هذا القانون مطروحاً منه حصة الورثة المعالين وفقاً لحجة حصر إرث المتوفى.'],
        ['المادة (155)','عند احتساب التعويض عن فقدان الكسب وفقدان المقدرة على الكسب لا يؤخذ في الاعتبار الدخل الذي يزيد على مثلي معدل الأجور في الحقل الاقتصادي الذي ينتمي إليه المصاب وفقاً لآخر نشرة يصدرها الجهاز المركزي للإحصاء الفلسطيني.'],
        ['المادة (157)','عند احتساب التعويض عن فقدان المقدرة على الكسب المستقبلي يجري خصم مقابل الدفع الفوري.']]},
 dur:{t:'المدد الإجرائية',sub:'آخر يوم في المهلة مع العطل',law:'قانون أصول المحاكمات المدنية والتجارية رقم (2) لسنة 2001',ic:'📅',cite:'المادة 21',
  arts:[['المادة (21)','1- إذا كان الميعاد مقدراً بالأيام أو الأسابيع أو الشهور أو بالسنين فلا يحسب منه يوم التبليغ أو حدوث الأمر المعتبر في نظر القانون مجرياً للميعاد، فإذا كان مما يجب انقضاؤه قبل الإجراء فلا يجوز حصول الإجراء قبل انقضاء اليوم الأخير من الميعاد، أما إذا كان ظرفاً يجب أن يحصل فيه الإجراء ينقضي الميعاد بانقضاء اليوم الأخير فيه. 2- المواعيد المعينة بالشهر أو بالسنة تحسب بالتقويم الشمسي. 3- إذا صادف آخر الميعاد عطلة رسمية امتد إلى أول يوم عمل بعدها.']]},
 int:{t:'الفوائد القانونية',sub:'فائدة بسيطة حتى اليوم',law:'حساب الفائدة البسيطة',ic:'💹',cite:'نسبة يحددها المحامي',
  arts:[['تنبيه','لا يوجد في التشريعات الفلسطينية المسترجعة نص عام يحدد «فائدة قانونية» بنسبة ثابتة؛ استحقاق الفائدة ونسبتها وتاريخ سريانها مسألة يقررها الاتفاق أو المحكمة. أدخل النسبة المتفق عليها أو المحكوم بها، والحساب بسيط غير مركّب: (المبلغ × النسبة × عدد الأيام) ÷ 365.']]},
 fee:{t:'رسوم المحاكم',sub:'الرسوم التقديرية للدعوى',law:'قانون رسوم المحاكم النظامية رقم (1) لسنة 2003 وتعديلاته',ic:'🏛',cite:'جدول الرسوم (قرار 6/2023)',
  arts:[['الجدول المرجعي (قرار مجلس الوزراء رقم 6 لسنة 2023 بتعديل جدول رسوم المحاكم النظامية)','دعاوى الصلح: 1% بحد أقصى 100 دينار (الحد الأدنى غير معتمد بانتظار نص قرار 6/2023). دعاوى البداية: 1% عن أول 70,000 ثم 0.5% عما زاد، بسقف 1,000 دينار. الاستئناف والنقض: نصف الرسم المدفوع أمام محكمة أول درجة. التنفيذ: 1% من المحكوم به بسقف 100 (صلح) أو 1,000 دينار (بداية). الدعاوى العمالية لها أحكام إعفاء خاصة. الأرقام تُراجع قبل الاعتماد لتعدد التعديلات (2022، 2023).']]}};
const QALIAS={eos:'lab',arb:'lab',app:'dur',interest:'int',fees:'fee'};
const QS={kind:'lab',wage:'',years:'',months:'0',arb:true,leave:'',daily:'',notice:false,
 rmode:'inj',dis:'',inc:'',age:'',endAge:'60',fault:'0',med:'',depShare:'',heirShare:'',fx:'',
 date:'',days:'30',fri:true,sat:true,hol:true,extra:'',
 amt:'',rate:'',due:'',to:'',
 val:'',pct:'1',fmin:'',fmax:'',court:'first',appeal:false,exec:false,src:''};
const nn=v=>{const x=Number(String(v??'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/,/g,''));return isFinite(x)?x:0};
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const DAYN=['الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
const dmyAr=d=>DAYN[d.getDay()]+' '+d.getDate()+'/'+(d.getMonth()+1)+'/'+d.getFullYear();
/* العطل الرسمية: الثابتة ميلادياً + الإسلامية بتقويم أم القرى (تقريبية؛ العبرة بإعلان مجلس الوزراء) */
const FIXED={'01-01':'رأس السنة الميلادية','01-07':'عيد الميلاد (التقويم الشرقي)','05-01':'عيد العمال','11-15':'عيد الاستقلال','12-25':'عيد الميلاد المجيد'};
const hij=d=>{try{const p=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn',{day:'numeric',month:'numeric'}).formatToParts(d);return{m:+p.find(x=>x.type==='month').value,d:+p.find(x=>x.type==='day').value}}catch(_){return null}};
function holidayOf(d){const f=FIXED[String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')];if(f)return f;
 const h=hij(d);if(!h)return '';if(h.m===10&&h.d<=3)return 'عيد الفطر (تقريبي)';if(h.m===12&&h.d>=9&&h.d<=13)return 'عيد الأضحى ويوم عرفة (تقريبي)';if(h.m===1&&h.d===1)return 'رأس السنة الهجرية (تقريبي)';if(h.m===3&&h.d===12)return 'المولد النبوي (تقريبي)';if(h.m===7&&h.d===27)return 'الإسراء والمعراج (تقريبي)';return ''}
const dayDiff=(a,b)=>{const x=new Date(a+'T00:00:00'),y=new Date(b+'T00:00:00');return isNaN(x)||isNaN(y)?NaN:Math.round((y-x)/864e5)};
const FAULT_W=f=>f>0?`خُصم ${f}% مقابل خطأ المصاب كما أدخلتَ. انتبه: المادة 144/2 تجعل مسؤولية مستعمل المركبة «كاملة ومطلقة… بغض النظر عما إذا كان هناك خطأ من جانبه أو من جانب المصاب»، فخصم نسبة الخطأ ليس نصاً في القانون؛ قدّر وجاهته في دعواك.`:'';
function qcCalc(){const k=QS.kind;
 if(k==='lab'){const w=nn(QS.wage),y=nn(QS.years),mo=Math.min(11,nn(QS.months));if(!w)return{err:'أدخل الراتب الأخير.'};if(!y&&!mo)return{err:'أدخل مدة الخدمة.'};
  const tot=y+mo/12,L=[],W=[];let eos=0,arb=0,lv=0,nt=0;
  if(tot<1)W.push('مدة الخدمة أقل من سنة: لا تُستحق مكافأة نهاية الخدمة (المادة 45 «للعامل الذي أمضى سنة»).');
  else{const a=w*y,b=w*(mo/12);eos=a+b;L.push(['1) مكافأة نهاية الخدمة: الراتب × السنوات + الراتب × (الأشهر ÷ 12)',`${fmt(w)} × ${y} + ${fmt(w)} × (${mo} ÷ 12) = ${fmt(eos)}`])}
  if(QS.arb){const raw=w*2*tot,cap=w*24;arb=Math.min(raw,cap);L.push(['2) تعويض الفصل التعسفي: الراتب × 2 × مدة الخدمة (بحد أقصى الراتب × 24)',`${fmt(w)} × 2 × ${+tot.toFixed(4)} = ${fmt(raw)}${raw>cap?' ← السقف '+fmt(cap):''}`]);if(raw>cap)W.push(`تجاوز ناتج التعويض (${fmt(raw)}) أجر سنتين، فطُبّق السقف القانوني: ${fmt(cap)} (المادة 47).`)}
  const ld=nn(QS.leave);if(ld>0){const dw=nn(QS.daily)||w/30;lv=ld*dw;L.push(['3) بدل الإجازات السنوية: رصيد الإجازات × الأجر اليومي',`${ld} يوماً × ${fmt(dw)}${nn(QS.daily)?'':' (الراتب ÷ 30)'} = ${fmt(lv)}`]);
   const ent=tot>=5?21:14;if(ld>ent*2)W.push(`رصيد الإجازات (${ld} يوماً) يتجاوز ما يجوز تجميعه: سنتان بحد أقصى (${ent*2} يوماً بحسب مدة الخدمة) وفق المادة 74/4؛ تحقق من سبب عدم استعمالها.`)}
  if(!QS.notice){nt=w;L.push(['4) بدل الإشعار: راتب شهر واحد (لم يُرسل إشعار قبل شهر)',fmt(nt)])}else L.push(['4) بدل الإشعار','لا يُستحق (أُرسل الإشعار)']);
  return{amount:eos+arb+lv+nt,lines:[...L,['= إجمالي المستحقات',fmt(eos+arb+lv+nt)]],warn:W.join(' '),label:'إجمالي المستحقات (مكافأة + تعويض + إجازات + إشعار)',
   note:'على أساس آخر أجر دون ساعات العمل الإضافية (المادة 45). الأجر اليومي إن تُرك فارغاً = الراتب ÷ 30. بدل الإشعار مبني على مدة الإشعار في المادة 46/1 (شهر)، وتقدير استحقاقه بدلاً نقدياً للمحكمة. في الاستقالة تختلف المكافأة (المادة 42/2) ولا يُستحق تعويض الفصل.'}}
 if(k==='road'){const fx=nn(QS.fx)||1,f=Math.min(100,Math.max(0,nn(QS.fault))),inc=nn(QS.inc),age=nn(QS.age),end=nn(QS.endAge)||60,med=nn(QS.med),W=[];
  if(QS.rmode==='death'){if(!inc)return{err:'أدخل الدخل الشهري للمتوفى.'};if(!age)return{err:'أدخل عمر المتوفى.'};
   const yrs=Math.max(0,end-age),dep=Math.min(100,Math.max(0,nn(QS.depShare))),hs=Math.min(100,Math.max(0,nn(QS.heirShare)));
   const moralJ=5000*(1-hs/100),moral=moralJ*fx,supp=inc*12*yrs*dep/100,gross=moral+supp+med,ded=gross*f/100,net=gross-ded;
   if(!dep)W.push('أدخل «نسبة إعالة المعالين من دخل المتوفى» لحساب فقدان الإعالة؛ تُركت صفراً فحُسب تعويض المادة 154 والمصاريف فقط.');
   if(f)W.push(FAULT_W(f));
   return{amount:net,label:'تعويض الوفاة التقديري للورثة والمعالين',lines:[['1) تعويض الورثة (المادة 154): 50% من 10,000 دينار − حصة الورثة المعالين',`5,000 × (1 − ${hs}%) = ${fmt(moralJ)} دينار${fx!==1?' × '+fx+' = '+fmt(moral):''}`],['2) فقدان الإعالة: الدخل × 12 × السنوات المتبقية × نسبة الإعالة',`${fmt(inc)} × 12 × ${yrs} × ${dep}% = ${fmt(supp)}`],['3) المصاريف الطبية والجنازة الفعلية',fmt(med)],['− نسبة الخطأ',`${fmt(gross)} × ${f}% = ${fmt(ded)}`],['= التعويض التقديري',fmt(net)]],warn:W.join(' '),
    note:'قانون التأمين 20/2005 لا يعرف «الدية» بمعناها الشرعي؛ تعويض الوفاة فيه هو مبلغ المادة 154 للورثة، إضافة إلى فقدان الإعالة للمعالين والمصاريف الثابتة. مبلغ المادة 154 بالدينار الأردني: أدخل سعر الصرف إن كان الدخل بعملة أخرى. فقدان الإعالة يخضع لسقف الدخل (المادة 155) ولخصم الدفع الفوري (المادة 157)، وهما غير محسوبين هنا.'}}
  const dis=Math.min(100,Math.max(0,nn(QS.dis)));if(!inc)return{err:'أدخل الدخل الشهري.'};if(!dis)return{err:'أدخل نسبة العجز.'};if(!age)return{err:'أدخل عمر المصاب.'};
  const yrs=Math.max(0,end-age);if(!yrs&&!med)return{err:`العمر (${age}) بلغ سن نهاية العمر الإنتاجي (${end}) أو تجاوزه.`};
  const loss=inc*12*yrs*dis/100,gross=loss+med,ded=gross*f/100,net=gross-ded;if(f)W.push(FAULT_W(f));
  return{amount:net,label:'التعويض التقديري (فقدان الكسب + المصاريف الطبية)',lines:[['سنوات العمر الإنتاجي المتبقية',`${end} − ${age} = ${yrs} سنة`],['1) فقدان الكسب: الدخل × 12 × السنوات × نسبة العجز',`${fmt(inc)} × 12 × ${yrs} × ${dis}% = ${fmt(loss)}`],['2) + المصاريف الطبية الفعلية',fmt(med)],['− نسبة الخطأ',`${fmt(gross)} × ${f}% = ${fmt(ded)}`],['= التعويض التقديري',fmt(net)]],warn:W.join(' '),
   note:'تقدير أولي: لا يشمل خصم الدفع الفوري (المادة 157)، ولا سقف الدخل بمثلي معدل أجور القطاع (المادة 155)، ولا الضرر المعنوي (المادة 152: 50 ديناراً عن كل 1% عجز، بسقف 10,000 دينار في المادة 153). سن نهاية العمر الإنتاجي تقدير قضائي لا نص فيه (60 افتراضياً).'}}
 if(k==='int'){const p=nn(QS.amt),r=nn(QS.rate);if(!p)return{err:'أدخل المبلغ الأصلي.'};if(!r)return{err:'أدخل نسبة الفائدة السنوية.'};if(!QS.due)return{err:'أدخل تاريخ الاستحقاق.'};
  const to=QS.to||iso(new Date()),d=dayDiff(QS.due,to);if(isNaN(d))return{err:'تاريخ غير صحيح.'};if(d<=0)return{err:'تاريخ الاستحقاق لم يحلّ بعد حتى التاريخ المختار.'};
  const a=p*r/100*d/365;return{amount:a,label:'الفائدة المستحقة حتى '+dmyAr(new Date(to+'T00:00:00')),lines:[['عدد الأيام من الاستحقاق',`${d} يوماً`],['(المبلغ × النسبة × الأيام) ÷ 365',`(${fmt(p)} × ${r}% × ${d}) ÷ 365 = ${fmt(a)}`],['المبلغ مع الفائدة',fmt(p+a)]],note:'فائدة بسيطة غير مركبة. لا نص فلسطيني عام يقرر نسبة فائدة قانونية؛ النسبة من الاتفاق أو الحكم.'}}
 if(k==='fee'){const v=nn(QS.val),pc=nn(QS.pct);if(!v)return{err:'أدخل قيمة الدعوى.'};if(!pc)return{err:'أدخل النسبة المقررة.'};
  const raw=v*pc/100,mn=nn(QS.fmin),mx=nn(QS.fmax);let fee=raw;if(mn&&fee<mn)fee=mn;if(mx&&fee>mx)fee=mx;const L=[['قيمة الدعوى × النسبة',`${fmt(v)} × ${pc}% = ${fmt(raw)}`]];
  if(fee!==raw)L.push([fee===mn?'الحد الأدنى':'الحد الأقصى',fmt(fee)]);let tot=fee;
  if(QS.appeal){L.push(['+ رسم الاستئناف (نصف رسم أول درجة)',fmt(fee/2)]);tot+=fee/2}
  if(QS.exec){const e=v*0.01,ec=Math.min(e,QS.court==='mag'?100:1000);L.push(['+ رسم التنفيذ (1% بسقف '+(QS.court==='mag'?100:1000)+')',fmt(ec)]);tot+=ec}
  L.push(['= الرسوم التقديرية',fmt(tot)]);
  return{amount:tot,label:'الرسوم التقديرية',lines:L,warn:v>70000&&pc===1&&QS.court==='first'&&!mx?'في جدول 2023 تنخفض النسبة إلى 0.5% فيما زاد على 70,000 دينار وبسقف 1,000 دينار لدعاوى البداية؛ أدخل الحد الأقصى أو عدّل النسبة.':'',note:'⚠ الحد الأدنى لرسم دعاوى الصلح (30) غير معتمد بانتظار نص قرار 6/2023. النسبة تختلف بحسب نوع الدعوى والمحكمة، فأدخلها من الجدول النافذ. القيم بعملة الجدول (الدينار الأردني ما لم يُذكر غيره).'}}
 if(!QS.date)return{err:'أدخل تاريخ البداية.'};const d0=new Date(QS.date+'T00:00:00');if(isNaN(d0))return{err:'تاريخ غير صحيح.'};const N=Math.round(nn(QS.days));if(N<1)return{err:'أدخل عدد الأيام.'};
 const last=new Date(d0);last.setDate(last.getDate()+N);
 const extra=new Set(String(QS.extra||'').split(/[\s,،]+/).filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x)));
 const why=d=>(QS.fri&&d.getDay()===5?'الجمعة':'')||(QS.sat&&d.getDay()===6?'السبت':'')||(extra.has(iso(d))?'عطلة أضفتَها':'')||(QS.hol?holidayOf(d):'');
 let end=new Date(last);const skipped=[];for(let i=0;i<20;i++){const r=why(end);if(!r)break;skipped.push(dmyAr(end)+' ('+r+')');end.setDate(end.getDate()+1)}
 return{dateOut:end,label:'آخر يوم في المهلة',lines:[['تاريخ البداية (لا يُحسب، المادة 21/1)',dmyAr(d0)],['عدد الأيام',N+' يوماً'],['تاريخ البداية + عدد الأيام',dmyAr(last)],['العطل الرسمية',QS.hol?'محسوبة (تمديد المادة 21/3)':'مستثناة من الحساب بطلبك']],warn:skipped.length?'صادف آخر الميعاد عطلة، فامتد إلى أول يوم عمل (المادة 21/3): '+skipped.join('، '):'',
  note:'المعادلة: تاريخ البداية + عدد الأيام = تاريخ الانتهاء، ولا يُحسب يوم البداية نفسه. العطل الإسلامية تقريبية بتقويم أم القرى؛ تحقق من إعلان العطل الرسمية. أضف أي عطلة أخرى (مثل الفصح) بصيغة 2026-04-05.'}}
const F2=(id,label,val,extra)=>`<label>${label}<input class="field" id="${id}" type="number" min="0" step="any" inputmode="decimal" value="${e(val)}" ${extra||''}></label>`;
const QCK=(id,on,label,wide)=>`<label class="rl-ck${wide?' wide':''}"><input type="checkbox" id="${id}" ${on?'checked':''}> ${label}</label>`;
function qcBody(){const k=QS.kind,L=QL[k],r=qcCalc();let inp='';
 if(k==='lab')inp=`${F2('qcWage','الراتب الأخير (الشهري)',QS.wage,'placeholder="مثال: 3000"')}${F2('qcYears','سنوات الخدمة',QS.years,'step="1"')}${F2('qcMonths','أشهر الخدمة (0–11)',QS.months,'max="11" step="1"')}
   ${F2('qcLeave','رصيد الإجازات السنوية (أيام)',QS.leave,'step="1"')}${F2('qcDaily','الأجر اليومي',QS.daily,`placeholder="${nn(QS.wage)?'تلقائي: '+fmt(nn(QS.wage)/30):'الراتب ÷ 30'}"`)}
   ${QCK('qcArb',QS.arb,'فصل تعسفي: احسب التعويض (المادة 47)',true)}${QCK('qcNotice',QS.notice,'أُرسل إشعار قبل شهر (لا بدل إشعار)',true)}`;
 else if(k==='road')inp=`<div class="qc-seg wide"><button type="button" class="chip ${QS.rmode==='inj'?'on':''}" data-act="lqcMode" data-v="inj">إصابة وعجز</button><button type="button" class="chip ${QS.rmode==='death'?'on':''}" data-act="lqcMode" data-v="death">حساب تعويض الوفاة (الدية)</button></div>`+
   (QS.rmode==='death'?`${F2('qcInc','الدخل الشهري للمتوفى',QS.inc)}${F2('qcAge','عمر المتوفى',QS.age,'step="1"')}${F2('qcDep','نسبة إعالة المعالين من دخله %',QS.depShare,'max="100" placeholder="مثال: 60"')}${F2('qcHeir','حصة الورثة المعالين من التركة % (المادة 154)',QS.heirShare,'max="100" placeholder="من حجة حصر الإرث"')}${F2('qcMed','مصاريف العلاج والجنازة الفعلية',QS.med)}${F2('qcFault','نسبة خطأ المتوفى %',QS.fault,'max="100"')}${F2('qcEnd','سن نهاية العمر الإنتاجي',QS.endAge,'step="1"')}${F2('qcFx','سعر الدينار بعملة الدخل',QS.fx,'placeholder="مثال: 4.7 (للشيكل) أو 1"')}`
   :`${F2('qcDis','نسبة العجز %',QS.dis,'max="100" placeholder="مثال: 20"')}${F2('qcInc','الدخل الشهري',QS.inc,'placeholder="مثال: 3000"')}${F2('qcAge','عمر المصاب',QS.age,'step="1"')}${F2('qcMed','المصاريف الطبية الفعلية',QS.med)}${F2('qcFault','نسبة خطأ المصاب %',QS.fault,'max="100"')}${F2('qcEnd','سن نهاية العمر الإنتاجي',QS.endAge,'step="1"')}`);
 else if(k==='int')inp=`${F2('qcAmt','المبلغ الأصلي',QS.amt)}${F2('qcRate','نسبة الفائدة السنوية %',QS.rate,'placeholder="مثال: 9"')}<label>تاريخ الاستحقاق<input class="field" type="date" id="qcDue" value="${e(QS.due)}"></label><label>حتى تاريخ (افتراضياً اليوم)<input class="field" type="date" id="qcTo" value="${e(QS.to)}"></label>`;
 else if(k==='fee')inp=`${F2('qcVal','قيمة الدعوى',QS.val)}${F2('qcPct','النسبة المقررة %',QS.pct,'placeholder="مثال: 1"')}${F2('qcMin','الحد الأدنى (اختياري)',QS.fmin,'placeholder="غير معتمد — بانتظار نص القرار"')}${F2('qcMax','الحد الأقصى (اختياري)',QS.fmax,'placeholder="صلح: 100 · بداية: 1000"')}
   <label>المحكمة<select class="field" id="qcCourt"><option value="first" ${QS.court==='first'?'selected':''}>بداية</option><option value="mag" ${QS.court==='mag'?'selected':''}>صلح</option></select></label><div class="qc-ck">${QCK('qcApp',QS.appeal,'+ رسم الاستئناف')}${QCK('qcExec',QS.exec,'+ رسم التنفيذ')}</div>
   <div class="qc-ck wide"><button type="button" class="chip" data-act="lqcFeeP" data-v="mag">صلح: 1% (حتى 100)</button><button type="button" class="chip" data-act="lqcFeeP" data-v="first">بداية: 1% (حتى 1000)</button></div>`;
 else inp=`<label>تاريخ البداية<input class="field" type="date" id="qcDate" value="${e(QS.date)}"></label>${F2('qcDays','عدد الأيام',QS.days,'step="1"')}
   <div class="qc-ck wide">${[8,15,30,60].map(n=>`<button type="button" class="chip ${+QS.days===n?'on':''}" data-act="lqcDays" data-v="${n}">${n} يوماً</button>`).join('')}</div>
   <div class="qc-ck wide">${QCK('qcFri',QS.fri,'الجمعة عطلة')}${QCK('qcSat',QS.sat,'السبت عطلة')}${QCK('qcHol',QS.hol,'احتساب العطل الرسمية (أعياد)')}</div>
   <label class="wide">عطل إضافية (اختياري)<input class="field" id="qcExtra" dir="ltr" placeholder="2026-04-05, 2026-04-12" value="${e(QS.extra)}"></label>`;
 const out=r.err?`<div class="qc-empty">${e(r.err)}</div>`:`<div class="qc-res"><small>${e(r.label)}</small><b>${k==='dur'?e(dmyAr(r.dateOut)):fmt(r.amount)}</b>${k!=='dur'?'<span>'+(k==='fee'?'بعملة جدول الرسوم':'بعملة المبلغ / الراتب / الدخل نفسها')+'</span>':''}</div>
   <table class="cl-tbl">${r.lines.map(([a,b])=>`<tr><td>${e(a)}</td><td class="num">${e(b)}</td></tr>`).join('')}</table>
   ${r.warn?`<div class="qc-warn">⚠ ${e(r.warn)}</div>`:''}${r.note?`<div class="cl-note">${e(r.note)}</div>`:''}`;
 return `<div class="qc-grid"><div class="form qc-in">${QS.src?`<div class="qc-src wide">عُبّئت من وقائع التحليل: ${e(QS.src)} — راجعها</div>`:''}${inp}</div><div class="qc-out" id="qcOut">${out}</div></div>
  <div class="qc-law"><b>النص القانوني — ${e(L.law)}</b>${L.arts.map(([a,t])=>`<p><b>${e(a)}:</b> ${e(t)}</p>`).join('')}</div>`}
function qcRead(){const g=id=>document.getElementById(id),v=(id,k)=>{if(g(id))QS[k]=g(id).value},c=(id,k)=>{if(g(id))QS[k]=g(id).checked};
 v('qcWage','wage');v('qcYears','years');v('qcMonths','months');c('qcArb','arb');v('qcLeave','leave');v('qcDaily','daily');c('qcNotice','notice');
 v('qcDis','dis');v('qcInc','inc');v('qcAge','age');v('qcFault','fault');v('qcEnd','endAge');v('qcMed','med');v('qcDep','depShare');v('qcHeir','heirShare');v('qcFx','fx');
 v('qcDate','date');v('qcDays','days');c('qcFri','fri');c('qcSat','sat');c('qcHol','hol');v('qcExtra','extra');
 v('qcAmt','amt');v('qcRate','rate');v('qcDue','due');v('qcTo','to');v('qcVal','val');v('qcPct','pct');v('qcMin','fmin');v('qcMax','fmax');v('qcCourt','court');c('qcApp','appeal');c('qcExec','exec')}
function qcOut(){const o=document.getElementById('qcOut');if(!o)return;const t=document.createElement('div');t.innerHTML=qcBody();const n=t.querySelector('#qcOut');if(n)o.innerHTML=n.innerHTML}
const qcRepaint=()=>{const b=document.getElementById('qcBody');if(b)b.innerHTML=qcBody()};
A.lqcOpen=(kind,pre)=>{kind=QALIAS[kind]||kind;QS.kind=QL[kind]?kind:'lab';QS.src='';if(pre&&typeof pre==='object'){for(const k of ['wage','years','months','dis','inc','age','fault','date','days','med','leave','daily'])if(pre[k]!=null&&pre[k]!=='')QS[k]=String(pre[k]);if(pre.arb!=null)QS.arb=!!pre.arb;if(pre.rmode)QS.rmode=pre.rmode;QS.src=pre.src||''}
 const L=QL[QS.kind];document.getElementById('modal').innerHTML=`<div class="modal-bg" data-act="close"><div class="modal qc-modal" role="dialog" aria-label="${e(L.t)}"><div class="head"><h1 style="font-size:22px">${L.ic} ${e(L.t)}</h1><div class="qc-sw">${Object.keys(QL).map(x=>`<button type="button" class="chip ${x===QS.kind?'on':''}" data-act="lqcOpen" data-v="${x}">${e(QL[x].t)}</button>`).join('')}</div><button class="btn sm" data-act="close">إغلاق</button></div>
  <div id="qcBody">${qcBody()}</div><div class="toolbar qc-act"><button type="button" class="btn pri" data-act="lqcCopy">📋 نسخ النتيجة</button></div></div></div>`;
 setTimeout(()=>{const f=document.querySelector('.qc-in input:not([type=checkbox])');if(f&&!f.value)f.focus()},50)};
A.lqcDays=v=>{qcRead();QS.days=String(v);qcRepaint()};
A.lqcMode=v=>{qcRead();QS.rmode=v==='death'?'death':'inj';qcRepaint()};
A.lqcFeeP=v=>{qcRead();if(v==='mag'){QS.court='mag';QS.pct='1';QS.fmin='';QS.fmax='100'}else{QS.court='first';QS.pct='1';QS.fmin='';QS.fmax='1000'}qcRepaint()};
document.addEventListener('input',ev=>{if(!ev.target.closest||!ev.target.closest('.qc-in'))return;qcRead();qcOut()});
document.addEventListener('change',ev=>{if(!ev.target.closest||!ev.target.closest('.qc-in'))return;qcRead();qcOut()});
A.lqcCopy=()=>{qcRead();const r=qcCalc(),L=QL[QS.kind];if(r.err)return toast(r.err);const txt=[L.t+(QS.kind==='road'&&QS.rmode==='death'?' — تعويض الوفاة':'')+' — '+L.law,...r.lines.map(x=>x[0]+': '+x[1]),r.label+': '+(QS.kind==='dur'?dmyAr(r.dateOut):fmt(r.amount)),r.warn||'','السند: '+L.cite].filter(Boolean).join('\n');
 const fb=()=>{const ta=document.createElement('textarea');ta.value=txt;document.body.appendChild(ta);ta.select();try{document.execCommand('copy');toast('نُسخت النتيجة')}catch(_){toast('تعذّر النسخ')}ta.remove()};try{navigator.clipboard.writeText(txt).then(()=>toast('نُسخت النتيجة'),fb)}catch(_){fb()}};
window.MQ_calcQuick=(kind,pre)=>A.lqcOpen(kind,pre);
const QCARDS=()=>`<div class="qc-cards">${Object.keys(QL).map(k=>`<button type="button" class="qc-card" data-act="lqcOpen" data-v="${k}"><span class="qc-ic">${QL[k].ic}</span><b>${e(QL[k].t)}</b><small>${e(QL[k].sub)}</small><em>${e(QL[k].cite)}</em></button>`).join('')}</div>`;
{const vc0=V.calc;V.calc=function(){const h=vc0.apply(this,arguments),i=h.indexOf('<div class="tabs cl-tabs">');const head=(i>0?h.slice(0,i):'').replace(/<label class="cl-case">[^]*?<\/label>/,'').replace(/<p class="sub">[^]*?<\/p>/,'<p class="sub">خمس حاسبات حتمية بنصوص المواد. اضغط بطاقة لإدخال المعطيات؛ الناتج مسودة للمراجعة.</p>');return head+QCARDS()}}
{const qc=document.createElement('style');qc.textContent=`
.qc-cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin:6px 0 18px}
.qc-card{display:flex;flex-direction:column;align-items:flex-start;gap:8px;text-align:start;padding:22px;border-radius:18px;border:1px solid rgba(184,137,43,.45);background:linear-gradient(165deg,#fff,#FBF3DD);cursor:pointer;font:inherit;color:var(--ink,#121B2E);box-shadow:0 10px 24px rgba(92,70,24,.1);transition:transform .2s,box-shadow .2s}
.qc-card:hover{transform:translateY(-3px);box-shadow:0 16px 30px rgba(92,70,24,.18)}
.qc-card .qc-ic{width:52px;height:52px;border-radius:14px;display:grid;place-items:center;font-size:24px;background:linear-gradient(145deg,#15304D,#0A1829);border:1px solid rgba(201,162,74,.6)}
.qc-card b{font-size:19px}.qc-card small{color:var(--muted,#4F5A6E);font-size:13.5px}.qc-card em{font-style:normal;font-size:12px;color:#8A6A1F}
.qc-modal{max-width:960px}.qc-modal .head{flex-wrap:wrap;gap:10px}.qc-sw{display:flex;gap:6px;flex-wrap:wrap;margin-inline-start:auto}
.qc-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:18px;align-items:start}
.qc-in{grid-template-columns:1fr 1fr}.qc-in .qc-ck,.qc-in .qc-seg{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.qc-res{border-radius:16px;padding:16px 18px;background:linear-gradient(135deg,#0A1829,#14304F);color:#F3E6C4;margin-bottom:10px}
.qc-res small{display:block;color:#D6DEE8;font-size:13px}.qc-res b{display:block;font-size:30px;color:#F3D58A;margin:4px 0}.qc-res span{font-size:12px;color:#AFC0D2}
.qc-warn{margin-top:8px;padding:8px 12px;border-radius:10px;background:#FFF4E5;border:1px solid #F2C27B;color:#7A4A06;font-weight:700;font-size:13.5px}
.qc-empty{padding:18px;border-radius:12px;background:var(--sunk,#F6F2E8);color:var(--muted,#4F5A6E)}
.qc-src{font-size:12.5px;background:#EEF6FF;border:1px solid #B9D5F5;border-radius:8px;padding:6px 10px}
.qc-law{margin-top:14px;padding:12px 16px;border-radius:12px;border-inline-start:4px solid #C9A24A;background:#FFFCF3;font-size:13.5px;line-height:1.9}.qc-law p{margin:6px 0 0}
.qc-act{margin-top:12px}.qc-in .rl-ck{display:flex;flex-direction:row;gap:8px;align-items:center;font-weight:600}.qc-in .rl-ck input{width:auto;margin:0}
@media(max-width:800px){.qc-cards{grid-template-columns:1fr}.qc-grid{grid-template-columns:1fr}.qc-in{grid-template-columns:1fr}}`;document.head.appendChild(qc)}

const css=document.createElement('style');css.textContent=`
.cl-case{display:flex;gap:8px;align-items:center;font-size:14px}.cl-case select{min-width:260px}.cl-tabs{margin-bottom:12px}
.cl-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;align-items:start}.cl-form{grid-template-columns:1fr 1fr}.cl-sub{border-top:1px dashed var(--line);padding-top:8px;margin-top:4px}
.cl-narr{margin-bottom:6px}.cl-tbl{width:100%;border-collapse:collapse}.cl-tbl td{padding:8px 6px;border-bottom:1px solid var(--line);vertical-align:top}.cl-tbl .num{text-align:left;white-space:nowrap;font-weight:700;direction:ltr}.cl-tbl tr.neg .num{color:#B91C1C}
.cl-tbl tfoot td{font-weight:800;font-size:16px;border-top:2px solid var(--brass);border-bottom:0}.cl-basis{font-size:12.5px;color:var(--muted);line-height:1.6;margin-top:2px}.cl-est{font-size:12.5px;color:#78350F;background:#FFFBEB;border-radius:6px;padding:2px 6px;margin-top:3px;display:inline-block}
.cl-note{font-size:13.5px;background:var(--sunk);border-radius:8px;padding:6px 10px;margin-top:6px}.cl-h{font-size:18px;margin:0 0 10px}.cl-h .m{font-size:13px;font-weight:400}
.cl-refs{margin-top:10px;font-size:13px}.cl-refs ul{line-height:1.8;padding-inline-start:18px}
@media(max-width:1000px){.cl-grid{grid-template-columns:1fr}}@media(max-width:700px){.cl-form{grid-template-columns:1fr}.cl-case select{min-width:0;flex:1}}`;
document.head.appendChild(css);
})();
