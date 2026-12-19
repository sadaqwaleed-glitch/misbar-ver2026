/* لوحة ملف القضية: أربع مراحل كبيرة + ودجات (وقائع/تحليل | مستندات ناقصة/جلسة قادمة/عقل القضية).
   لا تغيّر منطق الخطوات الإحدى عشرة (MQ_steps / csGo)؛ تجمعها فقط تحت أربع مراحل وتعرض أدوات المرحلة المختارة. */
(function(){
'use strict';
if(typeof V==='undefined'||typeof V.case!=='function'||typeof A==='undefined')return;
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const STG=[
 {n:1,ic:'📁',t:'التأسيس',d:'الاستقبال · التعارض · الوكالة',ids:['intake','conflict','study','fees','file']},
 {n:2,ic:'🧠',t:'التحليل والاستراتيجية',d:'المستندات · خطة الدفاع',ids:['evidence','analysis']},
 {n:3,ic:'✍️',t:'الصياغة والإجراء',d:'اللوائح · الإنذارات · الجلسات',ids:['drafting','filing']},
 {n:4,ic:'⚖️',t:'الحسم والإغلاق',d:'الحكم · الطعن · الأرشفة',ids:['judgment','close']}];
/* أدوات كل مرحلة: [نص، data-act، data-v] — «{k}» تُستبدل برقم القضية */
const TOOLS={
 1:[['بيانات الموكل وملخص المشكلة','csGo','{k}|intake'],['فحص تعارض المصالح','csGo','{k}|conflict'],['الدراسة الأولية والقرار','csGo','{k}|study'],['اتفاق الأتعاب والوكالة','csGo','{k}|fees'],['طباعة الوكالة والأتعاب','csPrintPoa','{k}'],['فتح ملف القضية','csGo','{k}|file'],['✎ تعديل بيانات القضية','csEditCase','{k}']],
 2:[['المستندات والبينات','caseTab','docs'],['عقل القضية (المِسْبار)','caseTab','misbar'],['التحليل والاستراتيجية','csGo','{k}|analysis'],['الدراسة والمستندات المطلوبة','caseTab','study']],
 3:[['إعداد وصياغة الأوراق','csGo','{k}|drafting'],['مستند من نموذج','tplFor','{k}'],['التقديم والمتابعة','csGo','{k}|filing'],['الجلسات ومحاضرها','caseTab','hearings'],['المهل','caseTab','deadlines'],['مراسلات الموكل','caseTab','msgs']],
 4:[['الحكم وما بعده','csGo','{k}|judgment'],['الأحكام والطعن','caseTab','track'],['الاجتهادات المرتبطة','caseTab','rulings'],['الإغلاق والأرشفة','csGo','{k}|close'],['طباعة ملف القضية','printCase','{k}']]};
const stOf=id=>STG.find(s=>s.ids.includes(id));
function stages(k){const ss=window.MQ_steps?MQ_steps.steps(k):[];const done=id=>(ss.find(x=>x.id===id)||{}).done;
 const dk=(typeof docs!=='undefined'?docs:[]).filter(d=>d.k===k.id);const g=k.gather||{},s=k.study||{};
 const cs0=window.MQ_steps?MQ_steps.current(k):null;let auto=cs0?((stOf(cs0.id)||STG[3]).n):1;
 const T0=v=>String(v==null?'':v).trim();
 const real1=!!(T0(g.facts)||T0(k.intake)||T0(k.facts)),real2=!!(s.basis||s.strong||s.weak||s.analyzedAt||(s.rec&&s.rec!=='more'));
 if(!real1)auto=1;else if(!real2)auto=2;else auto=Math.max(3,auto);
 const RL={1:real1,2:real2};
 const per=STG.map(S0=>{const xs=ss.filter(x=>S0.ids.includes(x.id));const ok=RL[S0.n]!==false;return {...S0,done:!!(xs.length&&xs.every(x=>x.done)&&ok),part:ok?xs.filter(x=>x.done).length:0,all:xs.length}});
 return {auto,per,ss,real1,real2}}
const TAB_ST={study:1,gather:1,docs:2,refs:2,hearings:3,deadlines:3,msgs:3,track:4,rulings:4};
const STAGE_TAB={1:'study',2:'docs',3:'hearings',4:'track'};
const STEP_TAB={intake:'study',study:'study',evidence:'study',analysis:'study',filing:'hearings',judgment:'track'};
const cur=k=>{const t=S.caseTab||'hub';const a=stages(k).auto;if(t==='hub')return (S.cdStage||{})[k.id]||a;return TAB_ST[t]||(S.cdStage||{})[k.id]||a};
A.cdStage=v=>{const [id,n]=String(v).split('|');S.cdStage={...(S.cdStage||{}),[id]:+n};S.caseTab='hub';render();try{window.scrollTo(0,0)}catch(e){}};
A.cdSteps=()=>{S.cdSteps=!S.cdSteps;render()};
A.cdFold=v=>{S.cdFold={...(S.cdFold||{}),[v]:!(S.cdFold||{})[v]};render()};
const fold=id=>!!(S.cdFold||{})[id];
function stepper(k){const {auto,per}=stages(k),c=cur(k);
 const items=per.map(p=>`<button type="button" class="cd-st ${p.n===c?'on':''} ${p.done?'ok':''} ${p.n===auto?'auto':''}" data-act="cdStage" data-v="${k.id}|${p.n}"><span class="cd-ic">${p.done?'✓':p.ic}</span><b>${p.t}</b><small>${p.d}</small>${p.all?`<i style="--w:${Math.round(p.part/p.all*100)}%"></i>`:''}</button>`).join('<span class="cd-ln"></span>');
 return `<section class="cd-stepper"><div class="cd-row">${items}</div></section>`}
/* قائمة واحدة منسدلة تضم كل أدوات المراحل (لا شيء يُحذف، لكن لا شيء مكشوف) */
function toolsMenu(k){const g=[1,2,3,4].map(n=>`<div class="cd-mg"><b>${STG[n-1].t}</b>${(TOOLS[n]||[]).filter(x=>!(x[1]==='caseTab'&&x[2]==='misbar')).map(([t,a,v])=>`<button type="button" class="cd-mi" data-act="${a}" data-v="${esc(v.replace('{k}',k.id))}">${t}</button>`).join('')}</div>`).join('');
 return `<details class="cd-menu2"><summary>⚙ كل الأدوات</summary><div class="cd-mm">${g}</div></details>`}
/* بطاقة واحدة: المهمة الحالية فقط */
function taskCard(k,vc){return taskCard0(k,vc)+urgentList(k)}

function urgentList(k){try{const l=(typeof deadlines!=='undefined'?deadlines:[]).filter(x=>x.k===k.id&&!x.done&&x.src==='المسبار').sort((a,b)=>String(a.due).localeCompare(String(b.due))).slice(0,5);if(!l.length)return '';
 return '<section class="cd-urg"><h4>المهام العاجلة</h4><ul>'+l.map(x=>'<li><button type="button" class="cd-ck" data-act="cdTaskDone" data-v="'+x.id+'" title="تمّت">✓</button><div><b>'+esc2(x.title)+'</b><small>'+[x.owner?'المسؤول: '+esc2(x.owner):'',x.due?'الموعد: '+esc2(x.due):''].filter(Boolean).join(' · ')+'</small></div></li>').join('')+'</ul></section>'}catch(e){return ''}}
const esc2=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
A.cdTaskDone=id=>{const x=(typeof deadlines!=='undefined'?deadlines:[]).find(d=>d.id===id);if(!x)return;x.done=true;if(window.MQ&&MQ.saveState)MQ.saveState();render();toast('✓ أُنجزت المهمة')};
function taskCard0(k,vc){const {auto,ss,real1,real2}=stages(k);
 const sFor=id=>ss.find(x=>x.id===id),first=n=>ss.find(x=>STG[n-1].ids.includes(x.id)&&!x.done);let T=null;
 if(vc===auto){
  if(!real1)T={lb:'الخطوة 1 من 3',tt:'أدخل وقائع القضية',ds:'اكتب أو الصق رواية الموكل كما وردت ثم احفظ. تظهر الخطوة التالية تلقائياً.',bt:'إدخال الوقائع',a:'csGo',v:k.id+'|intake'};
  else if(!real2)T={lb:'الخطوة 2 من 3',tt:'حلّل القضية',ds:'يقرأ المسبار الوقائع والمستندات ويرسم خطة الدفاع ونقاط القوة والضعف. سيُفتح عقل القضية؛ اضغط فيه «تشغيل التحليل الآن».',bt:'بدء التحليل',a:'cdAnalyze',v:k.id};
  else{const dr=sFor('drafting');if(dr&&!dr.done)T={lb:'الخطوة 3 من 3',tt:'أصدر اللائحة',ds:'صياغة اللائحة من بيانات القضية والتحليل، وتُحفظ مسودة للمراجعة.',bt:'صياغة اللائحة',a:'csGo',v:k.id+'|drafting'}}}
 if(!T){const st=first(vc);if(st)T={lb:'الخطوة '+String(st.n).padStart(2,'0'),tt:st.t,ds:st.d,bt:'ابدأ',a:'csGo',v:k.id+'|'+st.id}}
 if(!T)T={lb:'',tt:'اكتملت هذه المرحلة ✓',ds:vc<4?'انتقل إلى المرحلة التالية.':'اكتملت خطوات القضية.',bt:vc<4?'المرحلة التالية ←':'',a:'cdStage',v:k.id+'|'+Math.min(4,vc+1)};
 return `<section class="cd-task"><small class="cd-k">${T.lb}</small><h2>${esc(T.tt)}</h2><p>${esc(T.ds)}</p>${T.bt?`<button type="button" class="cd-primary" data-act="${T.a}" data-v="${esc(T.v)}">${T.bt}</button>`:''}${vc!==auto?`<button type="button" class="cd-back" data-act="cdStage" data-v="${k.id}|${auto}">↩ العودة إلى المهمة الحالية</button>`:''}</section>`}
const wid=(id,title,body,opt)=>{opt=opt||{};const f=opt.fold&&fold(id);return `<article class="cd-w ${f?'cd-f':''}"><header><b>${title}</b>${opt.fold?`<button type="button" class="cd-fb" data-act="cdFold" data-v="${id}" aria-label="طي">${f?'＋':'－'}</button>`:''}${opt.act||''}</header>${f?'':`<div class="cd-b">${body}</div>`}</article>`};
const nz=s=>String(s||'').trim();
function nextH(k){const t=iso(TODAY);return (typeof hearings!=='undefined'?hearings:[]).filter(h=>h.k===k.id&&!h.result&&h.date>=t).sort((a,b)=>(a.date+(a.time||'')).localeCompare(b.date+(b.time||'')))[0]}
const es=(ic,tx,bt,a,v)=>`<div class="cd-es"><span class="cd-esi">${ic}</span><p>${tx}</p><button type="button" class="cd-primary" data-act="${a}" data-v="${v}">${bt}</button></div>`;
function dash(k,vc){const g=k.gather||{},s=k.study||{},need=(g.need||[]).filter(n=>n.st==='client'||n.st==='agency'),h=nextH(k);
 const facts=nz(g.facts)||nz(k.intake)||nz(k.facts);
 const wFacts=wid('facts','📄 بطاقة الوقائع',facts?`<p class="cd-p">${esc(facts).replace(/\n/g,'<br>')}</p>${g.claim?`<div class="cd-kv"><span>الطلبات</span><b>${esc(g.claim)}</b></div>`:''}`:`${es('📝','لم يتم إدخال الوقائع بعد، اضغط هنا للبدء','إدخال بيانات الموكل والوقائع','csGo',k.id+'|intake')}`,{fold:1,act:`<button type="button" class="cd-lnk" data-act="csEditCase" data-v="${k.id}">تعديل</button>`});
 const an=[s.basis&&['الأساس القانوني',s.basis],s.strong&&['نقاط القوة',s.strong],s.weak&&['نقاط الضعف',s.weak],s.rec&&s.rec!=='more'&&['التوصية',({accept:'قبول القضية',decline:'الاعتذار'}[s.rec]||s.rec)]].filter(Boolean);
 const wAn=wid('analysis','🧠 بطاقة التحليل',an.length?an.map(([a,b])=>`<div class="cd-kv"><span>${a}</span><b>${esc(String(b).slice(0,400))}</b></div>`).join(''):`${es('🔍','لم يُجرَ تحليل بعد، اضغط هنا لبدء الدراسة الأولية','بدء الدراسة الأولية','csGo',k.id+'|study')}`,{fold:1});
 const wMiss=wid('miss','📎 المستندات الناقصة',need.length?`<ul class="cd-ul">${need.slice(0,6).map(n=>`<li>${esc(n.name||n.t||n.title||'مستند')}</li>`).join('')}</ul>${need.length>6?`<small>و${need.length-6} أخرى</small>`:''}<button type="button" class="cd-lnk" data-act="caseTab" data-v="study">إدارة القائمة</button>`:`<p class="cd-ok">لا نواقص مسجّلة ✓</p>`);
 const wH=wid('hear','⏰ الجلسة القادمة',h?`<div class="cd-big">${esc(h.date)}${h.time?' · '+esc(h.time):''}</div><p class="cd-p">${esc(h.purpose||'جلسة')}${h.court?' · '+esc(h.court):''}</p><button type="button" class="cd-lnk" data-act="caseTab" data-v="hearings">الجلسات ومحاضرها</button>`:`<p class="cd-empty">لا جلسة قادمة.</p>`);
 const wB=wid('brain','🧭 عقل القضية',`<p class="cd-p">قراءة مستندات القضية، الثغرات، خطة الدفاع الاستراتيجية.</p><button type="button" class="btn sm" data-act="caseTab" data-v="misbar">افتح المِسْبار ←</button>`);
 const nxt=window.MQ_steps?MQ_steps.current(k):null;
 const need2=need.slice(0,3).map(n=>esc(n.t||n.name||n.title||'مستند')).join('، ');
 const nxt2=window.MQ_steps?MQ_steps.current(k):null;
 const nx=!facts?{id:'intake',n:1,t:'أدخل بيانات الموكل والوقائع',done:false}:nxt2;
 const wCtl=wid('ctl','🎛 لوحة التحكم',`${nx&&!nx.done?`<div class="cd-nx"><small>الخطوة التالية</small><b>${String(nx.n).padStart(2,'0')} · ${esc(nx.t)}</b><button type="button" class="cd-primary" data-act="csGo" data-v="${k.id}|${nx.id}">ابدأ الآن ←</button></div>`:'<p class="cd-ok">اكتملت خطوات القضية ✓</p>'}
  <div class="cd-row2"><span>⏰ الجلسة القادمة</span><b>${h?esc(h.date)+(h.time?' · '+esc(h.time):''):'لا جلسة'}</b></div>
  ${h&&h.purpose?`<small class="cd-sm">${esc(h.purpose)}</small>`:''}
  <div class="cd-row2"><span>📎 مستندات ناقصة</span><b>${need.length?need.length:'لا شيء'}</b></div>
  ${need.length?`<small class="cd-sm">${need2}${need.length>3?'…':''}</small><button type="button" class="cd-lnk" data-act="caseTab" data-v="study">إدارة القائمة</button>`:''}`);
 const dk2=(typeof docs!=='undefined'?docs:[]).filter(d=>d.k===k.id);
 const wDocs=wid('docs','📎 المستندات والأدلة',(dk2.length?`<ul class="cd-ul">${dk2.slice(0,8).map(d=>`<li>${esc(d.title||'مستند')} <small class="cd-sm">${d.text?'مقروء':'بلا نص'}</small></li>`).join('')}</ul>${dk2.length>8?`<small>و${dk2.length-8} أخرى</small>`:''}`:'<p class="cd-empty">لم تُرفع مستندات بعد.</p>')+`<button type="button" class="cd-lnk" data-act="caseTab" data-v="study">إدارة المستندات والقائمة المطلوبة ←</button>`,{fold:1});
 const wDef=wid('def','🛡 خطة الدفاع الاستراتيجية','<p class="cd-p">يقرأ المسبار ملف القضية ومستنداتها ويقترح خطة الدفاع والثغرات والحجج.</p><button type="button" class="cd-primary" data-act="cdBrainOpen">افتح خطة الدفاع ←</button>');
 const main=vc===2?wDocs+wAn+wDef:wFacts+wAn;
 return `<section class="cd-grid"><div class="cd-main">${main}</div><aside class="cd-side">${wCtl}</aside></section>`}

const v0=V.case;
V.case=function(){if(S.caseTab==='misbar'){S.caseTab='hub';S.cdBrain=true;setTimeout(syncDrawer,0)}
 const isLog=S.caseTab==='log';if(isLog)S.caseTab='hub';
 let html;try{html=v0.apply(this,arguments)}finally{if(isLog)S.caseTab='log'}
 const k=K(S.caseId);if(!k||!window.MQ_steps)return html;
 try{const t=document.createElement('template');t.innerHTML=html;const R=t.content;
  R.querySelectorAll('.cs-panel,.cw-now,.iu-mini').forEach(x=>x.remove());
  const tab=S.caseTab||'hub',hub=tab==='hub',tabs=R.querySelector('.tabs');
  if(hub)R.querySelectorAll('.hub-strip,.hub-acts').forEach(x=>x.remove());
  if(tabs){tabs.querySelectorAll('button').forEach(b=>{b.innerHTML=b.innerHTML.replace('نظرة عامة','المهمة الحالية').replace('المِسْبار','عقل القضية').replace(/^\s*\d\s*·\s*/,'').replace('الدراسة والقرار','الدراسة والتحليل')});
   const c3=tabs.querySelector('[data-v="c360"]'),lb=document.createElement('button');lb.type='button';lb.dataset.act='caseTab';lb.dataset.v='log';lb.textContent='سجل القضية';if(c3)c3.before(lb);else tabs.appendChild(lb);
   const on=tab==='gather'?'study':tab;tabs.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.v===on));
   tabs.insertAdjacentHTML('beforeend',toolsMenu(k))}
  const vc=cur(k);
  if(hub&&tabs){let n=tabs.nextElementSibling;while(n){const nx=n.nextElementSibling;n.remove();n=nx}tabs.insertAdjacentHTML('afterend',taskCard(k,vc))}
  if(!hub&&S.cdStage)S.cdStage={};
  const anchor=R.querySelector('.hub-strip')||R.querySelector('.hub-acts')||R.querySelector('.tabs');
  if(anchor){const box=document.createElement('div');box.className='cd-wrap';box.innerHTML=stepper(k);anchor.before(box)}
  const out=document.createElement('div');out.className='cl-case';out.appendChild(R.cloneNode(true));
  if(!S.cdBrain&&!hub)out.insertAdjacentHTML('beforeend','<button type="button" class="cd-fab" data-act="cdBrainOpen" title="عقل القضية">🧠 <span>عقل القضية</span></button>');
  return out.outerHTML}catch(e){console.warn('case-dash',e);return html}};
document.addEventListener('click',ev=>{document.querySelectorAll('.cd-menu2[open]').forEach(d=>{if(!d.contains(ev.target)||ev.target.closest('.cd-mi'))d.removeAttribute('open')})},true);
const st=document.createElement('style');st.textContent=`
.cd-wrap{margin:10px 16px 6px;display:flex;flex-direction:column;gap:12px}
.cd-stepper{background:rgb(255 255 255 / .72);backdrop-filter:blur(10px);border:1px solid rgb(11 27 43 / .08);border-radius:18px;box-shadow:0 6px 24px rgb(11 27 43 / .06);padding:12px 14px}
.cd-row{display:flex;align-items:stretch;gap:0}
.cd-ln{flex:0 0 18px;align-self:center;height:2px;background:rgb(11 27 43 / .12)}
.cd-st{flex:1;position:relative;display:flex;flex-direction:column;gap:2px;align-items:center;text-align:center;padding:10px 8px 12px;border:1px solid transparent;border-radius:14px;background:transparent;cursor:pointer;font:inherit;color:inherit;transition:background .18s,box-shadow .18s,transform .18s;overflow:hidden}
.cd-st:hover{background:rgb(11 27 43 / .04)}
.cd-st .cd-ic{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;font-size:22px;background:#f1f3f5;filter:grayscale(.6);opacity:.8}
.cd-st b{font-size:14.5px;margin-top:4px}.cd-st small{font-size:11.5px;color:var(--muted,#6b7280)}
.cd-st i{position:absolute;inset:auto 0 0 0;height:3px;background:linear-gradient(90deg,#C9A24A var(--w),transparent var(--w))}
.cd-st.auto .cd-ic{filter:none;opacity:1;background:#FFF4D6;box-shadow:0 0 0 2px #E9C46A}
.cd-st.ok .cd-ic{background:#DDF3E6;color:#1E7A4C;filter:none;opacity:1;font-weight:800}
.cd-st.on{background:#fff;border-color:rgb(201 162 74 / .6);box-shadow:0 4px 16px rgb(11 27 43 / .08);transform:translateY(-1px)}
.cd-tools{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:10px;padding-top:10px;border-top:1px dashed rgb(11 27 43 / .12)}
.cd-lb{font-size:12px;font-weight:700;color:var(--muted,#6b7280);margin-inline-end:4px}
.cd-tool{border:1px solid rgb(11 27 43 / .12);background:#fff;border-radius:999px;padding:6px 13px;font:inherit;font-size:13px;cursor:pointer;transition:background .15s}.cd-tool:hover{background:#FFF4D6}
.cd-more{margin-inline-start:auto;border:0;background:transparent;color:#8A6A25;font:inherit;font-size:12.5px;cursor:pointer;text-decoration:underline}
.cd-11{list-style:none;margin:10px 0 0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:6px}
.cd-11 li{display:flex;gap:8px;align-items:center;font-size:12.5px;padding:6px 8px;border-radius:10px;background:#f7f8f9;color:#6b7280}
.cd-11 li.d{color:#1E7A4C;background:#EEF8F2}.cd-11 em{font-style:normal;min-width:22px;height:22px;border-radius:50%;display:grid;place-items:center;background:#e5e8eb;font-size:11px;font-weight:700}.cd-11 li.d em{background:#BDE8CF}
.cd-11 small{margin-inline-start:auto;font-size:10.5px;opacity:.7}
.cd-grid{display:grid;grid-template-columns:minmax(0,2fr) minmax(260px,1fr);gap:14px;align-items:start}
.cd-main,.cd-side{display:flex;flex-direction:column;gap:14px}
.cd-w{background:#F9FAFB;border:1px solid rgb(11 27 43 / .07);border-radius:16px;box-shadow:0 2px 14px rgb(11 27 43 / .05);padding:12px 14px}
.cd-w>header{display:flex;align-items:center;gap:8px}.cd-w>header b{font-size:14.5px;flex:1}
.cd-fb{border:0;background:#eceff1;border-radius:8px;width:26px;height:26px;cursor:pointer;font-size:15px;line-height:1}
.cd-lnk{border:0;background:transparent;color:#8A6A25;font:inherit;font-size:12.5px;cursor:pointer;text-decoration:underline;padding:0}
.cd-b{margin-top:8px;display:flex;flex-direction:column;gap:8px}.cd-p{margin:0;line-height:1.85;font-size:14px}
.cd-kv{display:flex;flex-direction:column;gap:2px;font-size:13.5px}.cd-kv span{font-size:11.5px;color:var(--muted,#6b7280)}
.cd-empty{margin:0;color:#6b7280;font-size:13.5px}.cd-ok{margin:0;color:#1E7A4C;font-weight:700;font-size:13.5px}
.cd-ul{margin:0;padding-inline-start:18px;font-size:13.5px;line-height:1.9}
.cd-big{font-size:20px;font-weight:800;direction:ltr;text-align:right}
.cd-next{display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:10px 14px;border-radius:14px;background:#FFF9E8;border:1px solid #F0DFA8}.cd-next span{font-size:12px;color:#8A6A25;font-weight:700}.cd-next b{flex:1}
body #nav{opacity:.82;filter:saturate(.7)}body #nav:hover{opacity:1;filter:none}
.cw-steps,.cd-sbb,.cd-more,.cw-side .cw-papers,.cw-side .cw-box:has(.cw-menu){display:none!important}
.cd-st.auto:not(.on) .cd-ic{box-shadow:none!important;background:#f1f3f5;filter:grayscale(.6)}
.cd-st.auto:not(.on){opacity:.75}
.cd-tool.cur{background:#0B1B2B!important;color:#fff!important;border-color:#0B1B2B!important}
.cd-opt{display:block!important;width:100%;box-sizing:border-box;text-align:start;padding:14px 16px!important;margin:0 0 8px;border:1px solid rgb(11 27 43 / .12);border-radius:12px;background:#fff;cursor:pointer;font:inherit}
.cd-opt:hover{background:#FFF4D6}.cd-opt .t{font-weight:800;font-size:15px;white-space:normal}.cd-opt .m{margin-top:3px;font-size:12.5px;color:#6b7280;white-space:normal}
.iu-need{width:100%}.iu-empty td{white-space:nowrap;padding:14px 12px;color:#1E7A4C;font-weight:700}
.cd-task{margin:16px;background:#fff;border:1px solid rgb(11 27 43 / .08);border-radius:22px;box-shadow:0 10px 40px rgb(11 27 43 / .08);padding:48px 28px 44px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:14px}
.cd-task .cd-k{color:#8A6A25;font-weight:800;font-size:13.5px;letter-spacing:.2px}
.cd-task h2{margin:0;font-size:30px;color:#0B1B2B;font-family:Cairo,Tajawal,sans-serif}
.cd-task p{margin:0;max-width:540px;font-size:16.5px;color:#4b5563;line-height:1.9}
.cd-task .cd-primary{font-size:19px!important;padding:15px 44px!important;margin-top:8px}
.cd-menu2{position:relative;margin-inline-start:auto;align-self:center}
.cd-menu2>summary{list-style:none;cursor:pointer;border:1px solid rgb(11 27 43 / .14);border-radius:999px;padding:6px 14px;font-size:13px;background:#fff}
.cd-menu2>summary::-webkit-details-marker{display:none}
.cd-mm{position:absolute;inset-inline-end:0;top:calc(100% + 6px);z-index:50;background:#fff;border:1px solid rgb(11 27 43 / .12);border-radius:14px;box-shadow:0 14px 40px rgb(11 27 43 / .18);padding:8px 10px;min-width:280px;max-height:65vh;overflow:auto}
.cd-mg b{display:block;font-size:12px;color:#8A6A25;margin:10px 4px 3px}
.cd-mi{display:block;width:100%;text-align:start;border:0;background:transparent;padding:7px 10px;border-radius:8px;font:inherit;font-size:13.5px;cursor:pointer}.cd-mi:hover{background:#FFF4D6}
.cl-case .tabs{display:flex;flex-wrap:wrap;align-items:center;gap:6px}
@media(max-width:900px){.cd-grid{grid-template-columns:1fr}.cd-row{flex-wrap:wrap}.cd-st{flex:1 1 45%}.cd-ln{display:none}}`;document.head.appendChild(st);

/* الشريط الجانبي للموكل: بطاقة عائمة فاتحة، ثابتة تحت الشريط العلوي، وقابلة للطي */
const sb=document.createElement('style');sb.id='cd-sbcss';sb.textContent=`
.cw .cw-side{top:92px;margin-top:8px;margin-inline:6px;padding:12px;background:#F9FAFB;border:1px solid rgb(11 27 43 / .07);border-radius:16px;box-shadow:0 6px 24px rgb(11 27 43 / .08);max-height:calc(100vh - 112px);align-self:start;gap:12px;position:sticky}
.cw .cw-side .cw-client{background:#fff;color:#1F2A36;box-shadow:0 1px 8px rgb(11 27 43 / .06);border:1px solid rgb(11 27 43 / .07)}
.cw .cw-cid h1{color:#0B1B2B!important}.cw .cw-cid small,.cw .cw-portal{color:#6b7280}
.cw .cw-av{color:#0B1B2B;background:linear-gradient(180deg,#FFF1C7,#E9C46A)}
.cw .cw-stats button{background:#F3F4F6}.cw .cw-stats b{color:#0B1B2B}.cw .cw-stats span{color:#6b7280}.cw .cw-stats .hot b{color:#B23A3A}
.cw .cw-tools .wa-bar>*{background:#F3F4F6!important;color:#1F2A36!important;border:1px solid rgb(11 27 43 / .10)!important}
.cw .cw-tools .wa-bar>*:hover{background:#FFF4D6!important}
.cw .cw-tools .wa-bar>.wa-btn{background:#1F9D55!important;color:#fff!important}
.cw .cw-more>summary{color:#8A6A25!important;border-color:#E3D3A0!important}
.cw .cw-box{background:#fff;border-color:rgb(11 27 43 / .07);box-shadow:none}
.cw .cw-menu button.on{background:#FFF4D6;color:#0B1B2B}
.cd-sbt{position:sticky;top:0;align-self:flex-end;z-index:2;border:0;background:#eceff1;border-radius:8px;padding:3px 10px;font:inherit;font-size:12px;cursor:pointer}
.cw.cd-col{grid-template-columns:56px minmax(0,1fr)}
.cw.cd-col .cw-side{overflow:hidden;padding:8px;align-items:center}
.cw.cd-col .cw-side>*:not(.cd-sbt){display:none}
@media(max-width:1100px){.cw .cw-side{margin-inline:0;position:static!important;max-height:none}.cd-sbt{display:none}}`;
document.head.appendChild(sb);
let colp=false;try{colp=localStorage.getItem('mq_cw_col')==='1'}catch(x){}
function wireSide(){const w=document.querySelector('.cw'),sd=w&&w.querySelector('.cw-side');if(!sd)return;
 w.classList.toggle('cd-col',colp);
 if(!sd.querySelector(':scope>.cd-sbt')){const b=document.createElement('button');b.type='button';b.className='cd-sbt';b.title='طي/فتح الشريط الجانبي';b.textContent=colp?'«':'» طي';b.addEventListener('click',()=>{colp=!colp;try{localStorage.setItem('mq_cw_col',colp?'1':'0')}catch(x){}w.classList.toggle('cd-col',colp);b.textContent=colp?'«':'» طي'});sd.prepend(b)}
 if(!sd.querySelector('.cd-sbb')){const cl=sd.querySelector('.cw-client');if(cl){const o=document.createElement('button');o.type='button';o.className='cd-sbb';o.dataset.act='cdBrainOpen';o.innerHTML='🧠 <span>عقل القضية</span>';cl.after(o)}}}
/* فوري قبل الرسم: المؤقت كان يُظهر اللوحة بلا زر «طي» ثم يضيفه فتنزل اللوحة كلها مع كل تحديث */
new MutationObserver(()=>{try{wireSide()}catch(x){}}).observe(document.body,{childList:true,subtree:true});

/* «بدء التحليل»: يفتح عقل القضية على خطة الدفاع الاستراتيجية، ونجاح تشغيلها يُسجَّل على القضية فتنتقل البطاقة إلى الخطوة 3 */
let runWrapped=false;
function wrapRun(){if(runWrapped||typeof A.mbcRun!=='function')return;runWrapped=true;const rr=A.mbcRun;A.mbcRun=async function(t){const r=await rr.apply(this,arguments);try{const st=window.MQ_mbcState&&MQ_mbcState();if(t==='strategy'&&r===true&&st&&String(st.k)===String(S.caseId)&&st.data&&st.data.findings.some(f=>f.task==='strategy'&&f.status==='proposed'&&f.outputValidation&&f.outputValidation.complete)){const k=K(S.caseId);if(k){k.study={...(k.study||{}),analyzedAt:iso(TODAY)};if(window.MQ&&MQ.saveState)MQ.saveState();render()}}}catch(e){console.warn('cd-analyze',e)}return r}}
setTimeout(wrapRun,1500);
{const s2=document.createElement('style');s2.textContent=`body:has(.cd-menu2) #mqGenie{display:none!important} .cd-urg{margin-top:14px;background:#fff;border:1px solid rgb(11 27 43 / .08);border-radius:16px;padding:14px 18px} .cd-urg h4{margin:0 0 8px;font-size:15px} .cd-urg ul{list-style:none;margin:0;padding:0;display:grid;gap:8px} .cd-urg li{display:flex;gap:10px;align-items:flex-start} .cd-urg small{display:block;color:#6b7683} .cd-ck{border:1.5px solid #2FB36B;background:#fff;color:#2FB36B;border-radius:8px;width:30px;height:30px;font-weight:800;cursor:pointer} .cd-ck:hover{background:#2FB36B;color:#fff} .mbc-fq{display:flex;flex-wrap:wrap;gap:8px;margin:4px 0 8px} .mbc-fq button{border:1px solid rgb(11 27 43 / .15);background:#fff;border-radius:999px;padding:7px 14px;font:inherit;font-weight:700;font-size:13.5px;cursor:pointer;color:#0B1B2B} .mbc-fq button i{font-style:normal;background:#eceff1;border-radius:999px;padding:1px 8px;margin-inline-start:4px;font-size:12px} .mbc-fq button.on{background:#0B1B2B;color:#fff;border-color:#0B1B2B} .mbc-fq button.on i{background:rgb(255 255 255 / .2)} .mbc-c1 .mbc-chain,.mbc-c1>footer,.mbc-c1 .mbc-fixrec,.mbc-c1 .mbc-warn{display:none} .mbc-op .mbc-sumrow p{display:none} .mbc-sumrow{display:flex;gap:10px;align-items:center;justify-content:space-between;padding:6px 4px} .mbc-sumrow p{margin:0;flex:1;color:#445} .mbc-sumrow .link{white-space:nowrap;font-weight:700} .mbc-act2,.mbc-tools2,.mbc-nowa{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:10px} .mbc-tdone{color:#1f8f55;font-weight:700;font-size:13px} .mbc-igb{color:#8a6d00;font-size:12.5px} .mbc-run:has(.mbc-xl){display:flex;flex-direction:column;gap:10px} .mbc-run:has(.mbc-xl) .mbc-rowb{order:-1;flex-direction:column;align-items:stretch} .mbc-run:has(.mbc-xl) .mbc-rowb small{order:2;text-align:center} .mbc-xl{display:flex!important;width:100%;justify-content:center;align-items:center;gap:10px;font-size:19px!important;font-weight:800;padding:18px 20px!important;border-radius:14px!important;box-shadow:0 10px 26px rgb(11 27 43 / .28)}`;document.head.appendChild(s2)}
A.cdAnalyze=v=>{wrapRun();try{const st=window.MQ_mbcState&&MQ_mbcState();if(st)st.sub='strategy'}catch(e){}if(!brainCase())return toast('تعذّر فتح عقل القضية');S.cdBrain=true;syncDrawer()};
A.cdBrainOpen=()=>{if(!brainCase())return toast('لا توجد قضية لهذا الموكل لفتح عقل القضية');S.cdBrain=true;syncDrawer()};
A.cdBrainClose=()=>{S.cdBrain=false;syncDrawer()};
/* القضية التي يُفتح لها الدرج: المفتوحة الآن، وإلا أول قضية قائمة للموكل المفتوح */
function brainCase(){let k=S.caseId&&K(S.caseId);const cid=S.clientId;
 if(k&&(!cid||String(k.client)===String(cid)))return k;
 const ks=(typeof cases!=='undefined'?cases:[]).filter(c=>!cid||String(c.client)===String(cid));
 return ks.find(c=>c.status!=='منتهية')||ks[0]||k||null}
function syncDrawer(){const ex=document.getElementById('cdDrawer');
 if(!S.cdBrain){if(ex)ex.remove();document.body.classList.remove('cd-brain-open');return}
 if(ex)return;const k=brainCase();if(!k||!window.MQ_caseMisbar){S.cdBrain=false;return}
 const w=document.createElement('div');w.id='cdDrawer';
 w.innerHTML='<aside class="cd-dr" role="dialog" aria-modal="true" aria-label="عقل القضية"><header><b>🧠 المِسْبار · عقل القضية</b><button type="button" class="cd-x" data-act="cdBrainClose" aria-label="إغلاق">✕</button></header><div class="cd-dr-b">'+MQ_caseMisbar(k)+'</div></aside>';
 document.body.appendChild(w);document.body.classList.add('cd-brain-open');document.querySelectorAll('.cd-fab').forEach(x=>x.remove())}
{let t3=0;new MutationObserver(()=>{clearTimeout(t3);t3=setTimeout(()=>{if(S.cdBrain&&!document.getElementById('cdDrawer'))syncDrawer()},60)}).observe(document.body,{childList:true})}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&S.cdBrain){S.cdBrain=false;syncDrawer()}});
{const cs=document.createElement('style');cs.textContent=`
.cd-fab{position:fixed;bottom:22px;inset-inline-start:22px;z-index:60;border:0;border-radius:999px;padding:11px 18px;background:#fff;color:#0B1B2B;font:inherit;font-weight:700;font-size:14px;cursor:pointer;box-shadow:0 8px 28px rgb(11 27 43 / .22);border:1px solid rgb(201 162 74 / .6);display:flex;gap:8px;align-items:center;transition:transform .15s,box-shadow .15s}
.cd-fab:hover{transform:translateY(-2px);box-shadow:0 12px 32px rgb(11 27 43 / .28)}
.cd-dr-bg{position:fixed;inset:0;background:rgb(11 27 43 / .35);backdrop-filter:blur(2px);z-index:80;animation:cdfade .2s}
.cd-brain-open{overflow:hidden!important} .cd-dr{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;box-sizing:border-box;background:#F9FAFB;z-index:81;display:flex;flex-direction:column;overflow:hidden;animation:cdfade .15s ease-out}
.cd-dr>header{display:flex;flex:0 0 auto;min-height:70px;box-sizing:border-box;align-items:center;gap:10px;padding:14px 16px;border-bottom:1px solid rgb(11 27 43 / .08);background:#fff}.cd-dr>header b{flex:1;font-size:16px}
.cd-x{border:0;background:#eceff1;border-radius:50%;width:32px;height:32px;cursor:pointer;font-size:15px}.cd-x:hover{background:#e0e4e8}
.cd-dr-b{overflow:auto;overscroll-behavior:contain;min-height:0;min-width:0;padding:12px 14px 24px;flex:1}
.cd-dr .mbc-head{display:none}
.cd-sbb{border:1px solid rgb(201 162 74 / .6);background:#fff;border-radius:12px;padding:9px 12px;font:inherit;font-weight:700;font-size:13.5px;cursor:pointer;text-align:center}.cd-sbb:hover{background:#FFF4D6}
.cw.cd-col .cd-sbb{display:block!important;padding:8px 0;font-size:18px}
.cw.cd-col .cd-sbb span{display:none}
@keyframes cdslide{from{transform:translateX(100%)}to{transform:none}}@keyframes cdfade{from{opacity:0}to{opacity:1}}
@media print{.cd-fab,.cd-dr,.cd-dr-bg{display:none!important}}`;document.head.appendChild(cs)}

/* وضع التركيز: القائمة الرئيسية تنكمش إلى أيقونات عند فتح ملف قضية، وزر لتوسيعها/طيّها */
{const IC={dash:'🏠',cases:'📁',clients:'👥',agenda:'📅',docs:'📄',tpls:'📝',finance:'💰',tasks:'✅',reports:'📊',portal:'🌐',opps:'⚖️',courts:'🏛️',mizan:'🔗',makanz:'🔎',dcenter:'✍️'};
 const fs2=document.createElement('style');fs2.textContent=`
.cd-rt{all:unset;cursor:pointer;align-self:flex-start;font-size:16px;line-height:1;padding:6px 9px;border-radius:8px;background:rgb(255 255 255 / .10);color:inherit}.cd-rt:hover{background:rgb(255 255 255 / .2)}
body.cd-collapsed .app{grid-template-columns:64px minmax(0,1fr)!important}
body.cd-collapsed .rail{padding-inline:8px!important;align-items:center;overflow-x:hidden}
body.cd-collapsed .rail .brand>div:not(.seal),body.cd-collapsed .rail-foot,body.cd-collapsed .nav .grp,body.cd-collapsed .nav .cnt{display:none!important}
body.cd-collapsed .rail .brand{justify-content:center}
body.cd-collapsed .nav{align-items:stretch;width:100%}
body.cd-collapsed .nav button{font-size:0!important;justify-content:center!important;padding:10px 0!important;position:relative}
body.cd-collapsed .nav button::before{content:var(--ic,'•');font-size:19px;line-height:1}
body.cd-collapsed .nav button.on{box-shadow:none!important;background:rgb(255 255 255 / .16)!important}
body.cd-collapsed .main .page,body.cd-collapsed .page{max-width:none!important}
body.cd-collapsed #nav{opacity:1;filter:none}
@media(max-width:1024px){.cd-rt{display:none}}`;document.head.appendChild(fs2);
 let forced=null,wasCase=false;
 function syncFocus(){const isCase=!!document.querySelector('.cd-wrap');if(isCase!==wasCase){wasCase=isCase;forced=null}
  const col=forced!==null?forced:isCase;document.body.classList.toggle('cd-collapsed',col);
  document.querySelectorAll('#nav button').forEach(b=>{const v=b.dataset.v;if(b.style.getPropertyValue('--ic')!==`'${IC[v]||'•'}'`)b.style.setProperty('--ic',`'${IC[v]||'•'}'`);const t=b.textContent.replace(/\d+\s*(جديدة|تحديث)?\s*$/,'').trim();if(b.title!==t)b.title=t});
  const rail=document.querySelector('.rail');
  if(rail&&!rail.querySelector('.cd-rt')){const b=document.createElement('button');b.type='button';b.className='cd-rt';b.setAttribute('aria-label','توسيع/طي القائمة الرئيسية');b.addEventListener('click',()=>{forced=!document.body.classList.contains('cd-collapsed');syncFocus()});rail.prepend(b)}
  const tb=document.querySelector('.cd-rt');if(tb){const t=document.body.classList.contains('cd-collapsed')?'☰':'⇥';if(tb.textContent!==t)tb.textContent=t;tb.title=t==='☰'?'توسيع القائمة':'طي القائمة (وضع التركيز)'}}
 let t2=0;new MutationObserver(()=>{clearTimeout(t2);t2=setTimeout(syncFocus,40)}).observe(document.body,{childList:true,subtree:true});setTimeout(syncFocus,200)}

{const c3=document.createElement('style');c3.textContent=`
.iu-wrap{max-width:none!important}
.iu-facts{display:block!important}
.iu-2col{display:grid;grid-template-columns:minmax(0,3fr) minmax(280px,2fr);gap:18px;align-items:start}
.iu-main textarea{min-height:420px;font-size:15.5px;line-height:1.9;padding:16px;resize:vertical;width:100%;box-sizing:border-box}
.iu-det{display:flex;flex-direction:column;gap:12px;background:#F9FAFB;border:1px solid rgb(11 27 43 / .07);border-radius:16px;padding:14px}
.iu-dh{display:flex;justify-content:space-between;align-items:baseline}.iu-dh small{color:#8a93a6}
.iu-det label,.iu-main{display:flex;flex-direction:column;gap:6px;margin:0}
.iu-det textarea{width:100%;box-sizing:border-box;min-height:80px;line-height:1.8;resize:vertical}
.iu-lt{font-size:13px;font-weight:700;color:#4b5563}
.iu-bar{display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-top:16px;padding-top:14px;border-top:1px solid rgb(11 27 43 / .08)}
.iu-bigbtn{padding:13px 28px!important;font-size:16px!important;font-weight:800!important;border-radius:14px!important;min-width:210px}
.iu-bar .m{flex:1;min-width:200px}
@media(max-width:1100px){.iu-2col{grid-template-columns:1fr}.iu-main textarea{min-height:260px}}`;document.head.appendChild(c3)}

/* cd-need: صفوف «المستندات المطلوبة» — حقلا «المصدر» و«الملاحظة» مخفيان حتى يُضغط ⋯، والصف شبكة من سطر واحد */
{const c4=document.createElement('style');c4.textContent=`
.iu-need,.iu-need tbody{display:grid!important;width:100%}
.iu-need tr.iu-doc{display:grid!important;grid-template-columns:1fr!important;border-radius:14px;padding:10px 12px;gap:0}
.iu-need td.iu-dmain{display:grid!important;grid-template-columns:28px minmax(0,1fr) 170px auto auto!important;gap:8px;align-items:center;border:0!important;padding:0!important}
.iu-need td.iu-dmain .field{width:100%!important;min-width:0;margin:0!important;box-sizing:border-box}
.iu-need td.iu-dmain .btn{min-width:34px;height:34px;padding:0 10px}
.iu-need td.iu-dext{display:none!important}
.iu-need tr.show td.iu-dext{display:grid!important;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px;padding:0!important;border:0!important}
.iu-need td.iu-dext .field{width:100%!important;box-sizing:border-box;margin:0!important}
@media(max-width:700px){.iu-need td.iu-dmain{grid-template-columns:28px 1fr!important}.iu-need tr.show td.iu-dext{grid-template-columns:1fr}}`;document.head.appendChild(c4)}

{const z=document.createElement('style');z.id='cd-zmodal';z.textContent='#modal .modal-bg{z-index:120!important}';document.head.appendChild(z)}

{const c5=document.createElement('style');c5.textContent=`
.modal.mbc-dwide{width:min(1280px,96vw)!important;max-width:none!important;height:92vh;max-height:92vh;display:flex!important;flex-direction:column;overflow:hidden!important;padding:16px 20px!important}
.mbc-dwide>.head{flex:none}.mbc-dwide>.mk-dmact{flex:none;margin-top:10px}
.mbc-dbody{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,3fr) minmax(300px,1.3fr);gap:16px;margin-top:10px}
.mbc-dpaper{min-height:0;height:100%;overflow:auto;box-sizing:border-box;max-height:none!important;font-size:16.5px;line-height:2.05;padding:22px 26px!important}
.mbc-dside{min-height:0;overflow:auto;display:flex;flex-direction:column;gap:12px}
.mbc-dside .mbc-notes{font-size:13.5px}
@media(max-width:1000px){.mbc-dbody{grid-template-columns:1fr;grid-template-rows:minmax(55vh,1fr) auto;overflow:auto}.mbc-dside{overflow:visible}}`;document.head.appendChild(c5)}

{const c6=document.createElement('style');c6.id='cd-ctl';c6.textContent=`
@import url('https://fonts.googleapis.com/css2?family=Cairo:wght@500;600;700&family=Tajawal:wght@500;700&display=swap');
.cw,.cl-case,.cd-wrap,.cd-dr{font-family:'Cairo','Tajawal',var(--f-body),sans-serif;font-weight:500}
.cl-case .head .sub,.cl-case .head p,.cw .head .sub,.cw .head p{font-size:16px;line-height:1.85}
.cl-acts .btn,.cl-acts button{font-size:14.5px!important;padding:8px 15px!important}
.cd-st{opacity:.5;transition:opacity .2s}.cd-st.auto,.cd-st.on{opacity:1}
.cd-st.auto .cd-ic{box-shadow:0 0 0 3px #E9C46A,0 0 18px rgb(233 196 106 / .55)}
.cd-st.auto b{color:#0B1B2B}.cd-st.auto::after{content:'المرحلة الحالية';font-size:10.5px;font-weight:800;color:#8A6A25;margin-top:2px}
.cd-primary{border:0;cursor:pointer;font:inherit;font-weight:800;font-size:16px;padding:12px 26px;border-radius:14px;color:#0B1B2B;background:linear-gradient(180deg,#F3D58A,#C9A24A);box-shadow:0 4px 14px rgb(201 162 74 / .45);transition:transform .15s,box-shadow .15s}
.cd-primary:hover{transform:translateY(-1px);box-shadow:0 8px 20px rgb(201 162 74 / .55)}
.cd-tool{background:transparent!important;border-color:rgb(11 27 43 / .14)!important;font-size:13px!important;padding:5px 12px!important;font-weight:500}
.cd-tool.pri{background:linear-gradient(180deg,#F3D58A,#C9A24A)!important;color:#0B1B2B;font-weight:800;font-size:15px!important;padding:9px 20px!important;border:0!important;box-shadow:0 4px 14px rgb(201 162 74 / .4)}
.cd-dd{position:relative}.cd-dd>summary{list-style:none;cursor:pointer;border:1px solid rgb(11 27 43 / .14);border-radius:999px;padding:3px 12px;font-size:18px;line-height:1.2}.cd-dd>summary::-webkit-details-marker{display:none}
.cd-ddm{position:absolute;z-index:40;inset-inline-start:0;top:34px;min-width:210px;background:#fff;border:1px solid rgb(11 27 43 / .1);border-radius:12px;box-shadow:0 12px 30px rgb(11 27 43 / .16);padding:6px;display:flex;flex-direction:column;gap:2px}
.cd-ddm .cd-tool{border:0!important;text-align:right;border-radius:8px!important;font-size:13.5px!important}.cd-ddm .cd-tool:hover{background:#FFF4D6!important}
.cd-es{display:flex;flex-direction:column;align-items:center;text-align:center;gap:10px;padding:18px 10px}.cd-esi{font-size:30px;width:56px;height:56px;border-radius:50%;display:grid;place-items:center;background:#FFF4D6}.cd-es p{margin:0;color:#4b5563;font-size:15px}
.cd-nx{display:flex;flex-direction:column;gap:6px;padding:12px;border-radius:14px;background:#FFF9E8;border:1px solid #F0DFA8}.cd-nx small{color:#8A6A25;font-weight:700}.cd-nx b{font-size:16px}
.cd-row2{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:14px;padding-top:6px;border-top:1px dashed rgb(11 27 43 / .1)}.cd-row2 b{font-size:15px}
.cd-sm{display:block;color:#6b7280;font-size:12.5px;line-height:1.7}
.cd-ghost{border:1px solid rgb(11 27 43 / .14);background:transparent;border-radius:12px;padding:9px;font:inherit;font-size:14px;cursor:pointer}.cd-ghost:hover{background:#FFF4D6}
.cd-menu{position:relative;width:100%}.cd-menu>summary{list-style:none;cursor:pointer;text-align:center;border:1px solid rgb(11 27 43 / .12);border-radius:10px;padding:6px;font-size:18px;line-height:1;background:transparent}.cd-menu>summary::-webkit-details-marker{display:none}
.cd-menu[open]>summary{background:#FFF4D6}.cd-menu>summary::after{content:'▾';margin-inline-start:10px;font-size:12px;opacity:.7}.cd-menu[open]>summary::after{content:'▴'}.cd-menu .cd-mm{display:grid;grid-template-columns:1fr;gap:4px;margin-top:6px;position:static;inset:auto;min-width:0;max-height:none;overflow:visible;background:none;border:0;box-shadow:none;padding:0}.cd-menu .cd-mm .btn{width:100%;box-sizing:border-box;justify-content:center;white-space:normal}`;document.head.appendChild(c6)}
/* أزرار الموكل الثانوية (طباعة، نسخ الرابط، تعديل البيانات…) داخل قائمة ⋯ */
/* الطيّ فوري قبل الرسم (لا مؤقت): المؤقت كان يُظهر الأزرار مكشوفة ثم يطويها فتهتز اللوحة مع كل تحديث للشاشة.
   والأزرار التي تضيفها الوحدات الأخرى لاحقاً (رمز QR، الطباعة) تُنقل إلى القائمة نفسها بدل أن تبقى خارجها. */
function foldClientTools(){const bar=document.querySelector('.cw-side .cw-tools .wa-bar');if(!bar)return;
 const sec=[...bar.children].filter(x=>!x.classList.contains('wa-btn')&&!x.classList.contains('cd-menu'));if(!sec.length)return;
 const old=bar.querySelector(':scope>.cd-menu>.cd-mm');if(old){sec.forEach(x=>old.appendChild(x));return}
 const d=document.createElement('details');d.className='cd-menu';d.innerHTML='<summary title="المزيد: طباعة، نسخ الرابط، تعديل البيانات">⋯ المزيد</summary><div class="cd-mm"></div>';
 const mm=d.querySelector('.cd-mm');sec.forEach(x=>mm.appendChild(x));bar.appendChild(d);d.style.gridColumn='1/-1'}
new MutationObserver(()=>{try{foldClientTools()}catch(x){}}).observe(document.body,{childList:true,subtree:true});
/* قوالب القضايا: اختيار نوع القضية عند الفتح يولّد الحقول والمستندات المطلوبة */
const QT={
 cheque:{n:'قضية شيك',type:'حقوقية · مطالبة مالية',role:'مدعٍ',hint:'مطالبة بقيمة شيك',f:[['رقم الشيك'],['البنك المسحوب عليه'],['تاريخ الاستحقاق'],['مبلغ الشيك'],['اسم الساحب']],need:['أصل الشيك','شهادة عدم الصرف / الرجوع من البنك','هوية الموكل','الوكالة','سند العلاقة التي صدر الشيك بسببها','إنذار أو مراسلة مطالبة سابقة']},
 labor:{n:'فصل تعسفي / مستحقات عمالية',type:'عمالية',role:'مدعٍ',hint:'مطالبة عمالية',f:[['تاريخ بدء العمل'],['تاريخ إنهاء الخدمة'],['آخر أجر شهري'],['سبب الإنهاء']],need:['عقد العمل','كشوف الرواتب أو تحويلات الأجور','كتاب الفصل أو الإنذار','شهادة الخبرة','هوية الموكل','الوكالة']},
 evict:{n:'إخلاء مأجور',type:'إخلاء مأجور',role:'مدعٍ',hint:'إخلاء مأجور',f:[['عنوان المأجور'],['بدل الإيجار'],['مدة الأجرة المتأخرة'],['تاريخ العقد']],need:['عقد الإيجار','إيصالات الدفع','الإنذار العدلي','سند ملكية المأجور','هوية الموكل','الوكالة']},
 money:{n:'مطالبة مالية',type:'حقوقية · مطالبة مالية',role:'مدعٍ',hint:'مطالبة مالية',f:[['أصل الدين'],['سند الدين'],['تاريخ الاستحقاق']],need:['العقد أو سند الدين','كشف حساب','مراسلات المطالبة','هوية الموكل','الوكالة']},
 alimony:{n:'نفقة',type:'شرعية',role:'مدعٍ',hint:'دعوى نفقة',f:[['المنفق عليهم'],['دخل المنفق'],['تاريخ الزواج أو الطلاق']],need:['عقد الزواج أو حجة الطلاق','شهادات ميلاد الأولاد','إثبات دخل المنفق','هوية الموكل','الوكالة']},
 criminal:{n:'قضية جزائية',type:'جزائية',role:'مشتكٍ',hint:'قضية جزائية',f:[['رقم الشكوى أو الضبط'],['التهمة أو الوصف'],['تاريخ الواقعة']],need:['الشكوى أو محضر الضبط','لائحة الاتهام أو قرار النيابة','الأدلة والتقارير','هوية الموكل','الوكالة']}};
let pendT=null;
const nc0=A.newCase;
if(typeof nc0==='function')A.newCase=(...a)=>{const r=nc0.apply(A,a);try{injectQT()}catch(e){console.warn(e)}return r};
function injectQT(){const form=document.getElementById('fCase');if(!form||form.querySelector('#ncQT'))return;
 const lab=document.createElement('label');lab.className='wide';lab.innerHTML='نوع القضية (قالب يولّد الحقول والمستندات المطلوبة)<select class="field" id="ncQT"><option value="">— بدون قالب —</option>'+Object.entries(QT).map(([k,v])=>'<option value="'+k+'">'+v.n+'</option>').join('')+'</select>';
 const ex=document.createElement('div');ex.id='ncQX';ex.className='wide';ex.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px';
 form.prepend(ex);form.prepend(lab);
 lab.querySelector('select').addEventListener('change',e=>{const q=QT[e.target.value];ex.innerHTML='';if(!q)return;
  const set=(id,v)=>{const el=document.getElementById(id);if(el&&v!=null){const o=[...el.options||[]].find(x=>x.text===v||x.value===v);if(o)el.value=o.value}};
  set('ncT',q.type);set('ncR',q.role);const sj=document.getElementById('ncS');if(sj&&!sj.value)sj.value=q.hint;
  ex.innerHTML=q.f.map(([lb],i)=>'<label>'+lb+'<input class="field" data-qf="'+i+'" placeholder="'+lb+'"></label>').join('')})}
document.addEventListener('submit',e=>{if(!e.target||e.target.id!=='fCase')return;const sel=document.getElementById('ncQT'),q=sel&&QT[sel.value];
 pendT=q?{q,vals:[...document.querySelectorAll('#ncQX [data-qf]')].map(i=>i.value.trim())}:null},true);
const oc1=A.openCase;
if(typeof oc1==='function')A.openCase=(v,...r)=>{S.cdStage={};if(pendT){const k=K(v);if(k){const {q,vals}=pendT;pendT=null;
  const lines=q.f.map(([lb],i)=>vals[i]?lb+': '+vals[i]:'').filter(Boolean);
  k.gather={...(k.gather||{}),facts:(k.gather&&k.gather.facts)||lines.join('\n'),need:q.need.map(t=>({t,st:'client',src:'',note:''})),updated:iso(TODAY)};
  k.tpl={id:q.n,fields:q.f.map(([lb],i)=>({k:lb,v:vals[i]||''}))};if(window.MQ&&MQ.saveState)MQ.saveState()}}return oc1.apply(A,[v,...r])};

{const c7=document.createElement('style');c7.textContent='.cd-back{border:0;background:transparent;color:#8A6A25;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer;text-decoration:underline;padding:0}';document.head.appendChild(c7)}
})();
