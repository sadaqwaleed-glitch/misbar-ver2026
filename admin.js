/* ── الإدارة: المستخدم الحالي، المستخدمون والصلاحيات، سجل التدقيق، الإعدادات، وضع الاطلاع فقط ── */
(function(){
const ROLE_INFO={
 admin:['مدير النظام','كل الصلاحيات: البيانات، المستخدمون، سجل التدقيق، الإعدادات، والربط مع ميزان'],
 lawyer:['محامٍ','يرى كل القضايا ويعدّلها، ويراسل الموكلين، ويستعمل عقل المسبار. لا يدير المستخدمين ولا يرى سجل التدقيق'],
 secretary:['سكرتارية','يُدخل الموكلين والقضايا والجلسات ويرفع المستندات ويراسل الموكلين ويطبع، دون الأتعاب ودون حذف'],
 data_entry:['مدخل بيانات','يُدخل ويعدّل الموكلين والقضايا والجلسات ويرفع المستندات فقط: لا حذف ولا أتعاب ولا طباعة ولا مراسلة'],
 accountant:['محاسب','يرى القضايا ويسجّل الأتعاب والدفعات والمصاريف ويطبع الإيصالات، دون تعديل بيانات القضايا'],
 print_only:['طباعة فقط','يطّلع على البيانات ويطبعها فقط، دون أي تعديل'],
 external:['محامٍ خارجي','يرى القضايا المسندة إليه فقط وموكليها للاطلاع والطباعة'],
 viewer:['مطّلع','يرى كل البيانات دون أي تعديل ولا طباعة، مناسب للإدارة العليا أو المدقق']};
/* الصلاحيات المفصّلة: نسخة مطابقة لـ lib/perms.js (يتحقق منها اختبار) */
const PERM_INFO={view_all:'الاطلاع على كل القضايا والموكلين',clients:'إضافة وتعديل الموكلين والخصوم',cases:'إضافة وتعديل القضايا والجلسات والمهل',docs:'رفع المستندات والملفات والأحكام',delete:'حذف السجلات',finance_view:'الاطلاع على الأتعاب والدفعات والمصاريف',finance:'تسجيل الأتعاب والدفعات والمصاريف',print:'الطباعة والتصدير',messages:'مراسلة الموكلين',ai:'عقل المسبار: التحليل والصياغة والاستخراج',library:'تعديل النماذج والمراجع القانونية',manage:'إدارة المستخدمين والإعدادات'};
const PALL=Object.keys(PERM_INFO);
const ROLE_PERMS={admin:PALL,lawyer:PALL.filter(p=>p!=='manage'),secretary:['view_all','clients','cases','docs','messages','print'],data_entry:['view_all','clients','cases','docs'],accountant:['view_all','finance_view','finance','print'],print_only:['view_all','print'],external:['print'],viewer:['view_all']};
const ACT={'auth.login':'دخول','auth.login_failed':'محاولة دخول فاشلة','auth.locked':'قفل الحساب مؤقتاً','auth.logout':'خروج','auth.setup':'إعداد النظام',
 'user.create':'إنشاء مستخدم','user.update':'تعديل مستخدم','user.password_reset':'إعادة تعيين كلمة مرور','user.password_change':'تغيير كلمة المرور',
 'record.create':'إضافة','record.update':'تعديل','record.delete':'حذف','message.send':'رسالة إلى الموكل','message.receive':'رسالة من الموكل',
 'portal.login':'دخول الموكل للبوابة','mizan.credentials':'حفظ بيانات ميزان','mizan.forget':'حذف بيانات ميزان','mizan.run':'تشغيل موصل ميزان','mizan.result':'نتيجة موصل ميزان',
 'state.init':'تهيئة بيانات المكتب','state.reset':'إعادة ضبط البيانات','settings.update':'تعديل الإعدادات','system.start':'تشغيل الخادم','system.migrate':'نقل البيانات إلى قاعدة البيانات','system.repair':'إصلاح بيانات منقولة','rules.update':'تعديل مدد الطعن','synonyms.add':'إضافة مرادف قانوني','synonyms.update':'تعديل مرادف قانوني','synonyms.delete':'حذف مرادف قانوني','synonyms.export':'تصدير قاموس المرادفات','bar.refresh':'تحديث دليل المحامين','bar.result':'نتيجة تحديث دليل المحامين'};
const ENT={rules:'مدة طعن',clients:'موكل',cases:'قضية',hearings:'جلسة',deadlines:'مهلة',docs:'مستند',opponents:'خصم',users:'مستخدم',messages:'رسالة'};
const FLD={lawyerName:'اسم المحامي',city:'المدينة',hours:'ساعات الدوام',days:'المدة بالأيام',verified:'مؤكَّدة',ref:'السند',cat:'التصنيف',refs:'المراجع',track:'مسار التقاضي',decisions:'الأحكام والقرارات',subject:'الموضوع',no:'الرقم',date:'التاريخ',time:'الوقت',purpose:'الغاية',status:'الحالة',stage:'المرحلة',step:'الخطوة',paid:'المدفوع',fee:'الأتعاب',phone:'الهاتف',phone2:'هاتف إضافي',whatsapp:'واتساب',portal:'البوابة',shared:'مشاركة مع الموكل',name:'الاسم',role:'الدور',perms:'الصلاحيات',active:'فعّال',cases:'القضايا المسندة',edition:'النسخة',officeName:'اسم الجهة',last:'آخر دخول',result:'القرار',attend:'حضور الموكل',title:'العنوان',kind:'النوع',value:'القيمة',court:'المحكمة',pri:'الأولوية',due:'الاستحقاق',type:'النوع'};
const CAT=[['','كل العمليات'],['auth.','الدخول والخروج'],['record.','تعديلات البيانات'],['message.','الرسائل'],['portal.','بوابة الموكل'],['user.','المستخدمون'],['mizan.','ميزان'],['settings.','الإعدادات'],['bar.','دليل المحامين'],['system.','النظام'],['state.','تهيئة البيانات']];
const MUT=new Set(['share','togglePortal','applyU','dropU','newCase','saveTpl','rule','sync','toCase','toCaseK','recStart']);
const FORMS=new Set(['fH','fMsg','fPay','fCase','fBag']);
const AU={list:[],more:true,f:{cat:'',q:'',user:''},verify:null,busy:false};
const US={list:null};
const api=(url,body)=>fetch(url,body===undefined?{}:{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}).then(async r=>{const j=await r.json().catch(()=>({}));if(r.status===401){location.replace('/login.html');throw new Error('انتهت الجلسة')}if(!r.ok)throw new Error(j.error||'تعذّر التنفيذ');return j});
const myPerms=()=>MQ.user?(MQ.user.role==='admin'?PALL:Array.isArray(MQ.user.perms)?MQ.user.perms:(ROLE_PERMS[MQ.user.role]||[])):[];
const can=w=>{const ps=myPerms();return w==='write'?['clients','cases','docs','finance','library'].some(p=>ps.includes(p)):w==='all'?ps.includes('view_all'):ps.includes(w)};
window.MQ_can=can;
/* عناصر الواجهة حسب الصلاحية: الطباعة والأتعاب والمراسلة وعقل المسبار والحذف */
const PRINT_SEL='[data-act*="Print"],[data-act^="print"],[data-act="print"],[data-act$="Pdf"],[data-act$="Export"],[data-act="rExpMenu"],[data-act="auditCsv"]';
const FIN_SEL='.pay-all,.pay-det,.pay-f,.pay-h,.pay-t,.pay-x,[data-act="stPay"],[data-act^="clFee"],[data-act="printPays"],[data-act="printReceipt"],#fPay';
(function(){const st=document.createElement('style');st.textContent=`body.no-print :is(${PRINT_SEL}){display:none!important}@media print{body.no-print *{display:none!important}body.no-print::after{content:'لا تملك صلاحية الطباعة';display:block;font:20px sans-serif;padding:40px}}
body.no-fin :is(${FIN_SEL}){display:none!important}
.perm-pick{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:4px 14px;border:1px solid var(--line,#e5dccb);border-radius:10px;padding:10px 12px}.perm-pick legend{padding:0 6px;font-weight:600}.perm-pick .ck{display:flex;gap:8px;align-items:center}`;document.head.appendChild(st)})();
function permGuard(e){const t=e.target.closest('[data-act]');if(!t||!MQ.user)return;const a=t.dataset.act;
 if(!can('print')&&t.matches(PRINT_SEL)){e.stopImmediatePropagation();e.preventDefault();toast('لا تملك صلاحية الطباعة والتصدير');return}
 if(!can('finance')&&t.matches(FIN_SEL)){e.stopImmediatePropagation();e.preventDefault();toast('لا تملك صلاحية تسجيل الأتعاب والدفعات')}}
document.addEventListener('click',permGuard,true);

/* تطبيق المستخدم على الواجهة بعد تحميل البيانات */
window.MQ_applyUser=function(u,st){
 MQ.user=u;MQ.settings=st||{};MQ.readOnly=!can('write');
 if(!can('print')){window.print=()=>toast('لا تملك صلاحية الطباعة')}
 for(const [c,w] of [['no-print','print'],['no-fin','finance_view'],['no-msg','messages'],['no-ai','ai'],['no-del','delete']])document.body.classList.toggle(c,!can(w));
 if(st)Object.assign(OFFICE,{name:st.officeName||OFFICE.name,lawyer:st.lawyerName||OFFICE.lawyer,city:st.city||OFFICE.city});
 document.body.classList.toggle('ro',MQ.readOnly);
 const who=document.querySelector('.who');
 who.innerHTML=`<button class="me" id="meBtn" aria-haspopup="menu"><span class="me-t"><b>${esc(u.name)}</b><small>${esc(ROLE_INFO[u.role]?.[0]||u.role)}${u.custom?' · مخصّصة':''}</small></span><span class="avatar">${esc(u.name.replace(/^(المحامي|المحامية|الأستاذ)\s+/,'').trim()[0]||'م')}</span></button>
  <div class="me-menu" id="meMenu" role="menu" hidden><button data-act="pwModal" role="menuitem">تغيير كلمة المرور</button><button data-act="logout" role="menuitem" class="danger">تسجيل الخروج</button></div>`;
 const sub=document.querySelector('.brand small');if(sub)sub.textContent=(st&&st.edition==='insurance'?'الإدارة القانونية':'مكتب المحاماة')+' · '+OFFICE.city;
 /* أقسام الإدارة لمدير النظام فقط، وميزان كذلك */
 const i=NAV.findIndex(n=>n[0]==='mizan');if(!can('manage')&&i>=0)NAV.splice(i,1);
 if(can('manage')&&!NAV.some(n=>n[0]==='users'))NAV.push(['الإدارة'],['users','المستخدمون والصلاحيات'],['audit','سجل التدقيق'],['settings','الإعدادات']);
 let bn=document.getElementById('roBanner');
 if(MQ.readOnly&&!bn){bn=document.createElement('div');bn.id='roBanner';bn.className='ro-banner';bn.textContent=!can('all')?'وضع الاطلاع: تظهر لك القضايا المسندة إليك فقط':can('print')?'وضع الاطلاع والطباعة: لا تملك صلاحية التعديل':'وضع الاطلاع فقط: لا تملك صلاحية التعديل';document.querySelector('.main').prepend(bn)}
 if(u.mustChange)setTimeout(()=>A.pwModal(true),300);
};
const navCount0=navCount;window.navCount=function(v){if(v==='users')return US.list?US.list.length:'';if(v==='audit')return '';if(v==='settings')return '';return navCount0(v)};

/* منع أوامر التعديل في وضع الاطلاع */
document.addEventListener('click',e=>{const t=e.target.closest('[data-act]');if(!t||!MQ.readOnly)return;if(MUT.has(t.dataset.act)){e.stopImmediatePropagation();e.preventDefault();toast('صلاحيتك للاطلاع فقط')}},true);
document.addEventListener('submit',e=>{if(MQ.readOnly&&FORMS.has(e.target.id)){e.preventDefault();e.stopImmediatePropagation();toast('صلاحيتك للاطلاع فقط')}},true);
document.addEventListener('click',e=>{const m=document.getElementById('meMenu');if(!m)return;if(e.target.closest('#meBtn')){m.hidden=!m.hidden;return}if(!e.target.closest('#meMenu'))m.hidden=true});

function modal(title,html,wide){document.getElementById('modal').innerHTML=`<div class="modal-bg" data-act="close"><div class="modal ${wide?'wide':''}" role="dialog" aria-label="${esc(title)}"><div class="head"><h1 style="font-size:22px">${esc(title)}</h1><button class="btn sm" data-act="close">إغلاق</button></div>${html}<div class="err-box" id="mErr" hidden></div></div></div>`;const f=document.querySelector('.modal input:not([type=checkbox]),.modal select');if(f)f.focus()}
const mErr=m=>{const e=document.getElementById('mErr');if(e){e.textContent=m;e.hidden=!m}};
const genPw=()=>{const a='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz',d='23456789';let s='';const r=new Uint32Array(10);crypto.getRandomValues(r);for(let i=0;i<10;i++)s+=(i%3===2?d:a)[r[i]%(i%3===2?d.length:a.length)];return s};

A.logout=()=>fetch('/api/auth/logout',{method:'POST'}).finally(()=>location.replace('/login.html'));
A.pwModal=(forced)=>{modal(forced===true?'غيّر كلمة المرور المؤقتة':'تغيير كلمة المرور',`${forced===true?'<p class="note">أُنشئ حسابك بكلمة مرور مؤقتة. اختر كلمة مرور خاصة بك قبل المتابعة.</p>':''}
 <form class="form" id="fPw"><label class="wide">كلمة المرور الحالية<input class="field" type="password" id="pwC" required autocomplete="current-password" dir="ltr"></label>
 <label>كلمة المرور الجديدة<input class="field" type="password" id="pwN" required autocomplete="new-password" dir="ltr"></label><label>تأكيدها<input class="field" type="password" id="pwN2" required autocomplete="new-password" dir="ltr"></label>
 <p class="note wide">8 أحرف على الأقل، وتحتوي حروفاً وأرقاماً.</p><button class="btn pri">حفظ</button></form>`)};

/* ── المستخدمون والصلاحيات ── */
function loadUsers(){return api('/api/users').then(l=>{US.list=l;if(S.view==='users')render();else drawNav()}).catch(e=>toast(e.message))}
V.users=()=>{if(!US.list){loadUsers();return '<div class="empty">جارٍ التحميل…</div>'}
 const caseNo=id=>(K(id)||{}).no||id;
 return `<div class="head"><div><h1>المستخدمون والصلاحيات</h1><p class="sub">كل مستخدم يدخل باسمه، ويرى ويعدّل حسب دوره، وكل ما يفعله مسجّل في سجل التدقيق</p></div><button class="btn pri" data-act="userNew">مستخدم جديد</button></div>
 <div class="roles">${Object.entries(ROLE_INFO).map(([k,[n,d]])=>`<div class="role-card r-${k}"><b>${n}</b><span>${d}</span><small>${US.list.filter(u=>u.role===k&&u.active).length} مستخدم</small></div>`).join('')}</div>
 <section class="panel tablewrap"><table><thead><tr><th>الاسم</th><th>اسم المستخدم</th><th>الدور</th><th>القضايا المسندة</th><th>آخر دخول</th><th>الحالة</th><th></th></tr></thead><tbody>
 ${US.list.map(u=>`<tr><td style="font-weight:600">${esc(u.name)}${u.id===MQ.user.id?' <span class="pill">أنت</span>':''}</td><td class="mono">${esc(u.username)}</td><td><span class="pill role-${u.role}">${esc(ROLE_INFO[u.role]?.[0]||u.role)}</span>${u.custom?' <span class="pill warn" title="'+esc((u.perms||[]).map(p=>PERM_INFO[p]).join('، '))+'">صلاحيات مخصّصة</span>':''}</td>
  <td>${!(u.perms||ROLE_PERMS[u.role]||[]).includes('view_all')?(u.cases.length?u.cases.map(c=>`<span class="mono">${esc(caseNo(c))}</span>`).join('، '):'<span class="m">لا قضايا</span>'):'<span class="m">كل القضايا</span>'}</td>
  <td class="num">${u.lastLogin?esc(u.lastLogin.slice(0,16)):'<span class="m">لم يدخل بعد</span>'}</td>
  <td>${!u.active?'<span class="pill">معطّل</span>':u.locked?'<span class="pill bad">مقفل مؤقتاً</span>':u.mustChange?'<span class="pill warn">بانتظار تغيير كلمة المرور</span>':'<span class="pill ok">فعّال</span>'}</td>
  <td style="white-space:nowrap"><button class="btn sm" data-act="userEdit" data-v="${u.id}">تعديل</button> <button class="btn sm" data-act="userPw" data-v="${u.id}">كلمة مرور مؤقتة</button></td></tr>`).join('')}</tbody></table></section>
 <p class="note">كلمات المرور محفوظة مشفّرة (scrypt) ولا يمكن لأحد قراءتها، حتى مدير النظام. عند إنشاء مستخدم أو إعادة تعيين كلمته تُعطى كلمة مؤقتة يُطلب تغييرها عند أول دخول.</p>`};
function permBoxes(list){return PALL.map(p=>`<label class="ck"><input type="checkbox" value="${p}" ${list.includes(p)?'checked':''}> ${esc(PERM_INFO[p])}</label>`).join('')}
function userForm(u){const isNew=!u;u=u||{role:'data_entry',cases:[],active:true,name:'',username:''};const ps=u.perms||ROLE_PERMS[u.role]||[];
 return `<form class="form" id="fUser" data-id="${u.id||''}"><label class="wide">الاسم الكامل<input class="field" id="uN" required value="${esc(u.name)}"></label>
 <label>اسم المستخدم<input class="field mono" id="uU" required ${isNew?'':'disabled'} value="${esc(u.username)}" dir="ltr" placeholder="ahmad.k"></label>
 <label>الدور<select class="field" id="uR">${Object.entries(ROLE_INFO).map(([k,[n]])=>`<option value="${k}" ${u.role===k?'selected':''}>${n}</option>`).join('')}</select></label>
 ${isNew?`<label class="wide">كلمة المرور المؤقتة<span class="pwgen"><input class="field mono" id="uP" required dir="ltr" value="${genPw()}"><button type="button" class="btn sm" data-act="genPw">توليد</button></span></label>`:`<label class="wide" style="flex-direction:row;align-items:center;gap:8px;color:var(--ink)"><input type="checkbox" id="uA" ${u.active?'checked':''}> الحساب فعّال</label>`}
 <fieldset class="wide perm-pick" id="uPerms" ${u.role==='admin'?'disabled':''}><legend>الصلاحيات — تبدأ بصلاحيات الدور، ويمكن تعديلها لهذا المستخدم</legend>${permBoxes(ps)}</fieldset>
 <fieldset class="wide cases-pick" id="uCases" ${ps.includes('view_all')?'hidden':''}><legend>القضايا المسندة لهذا المستخدم</legend>${cases.map(k=>`<label class="ck"><input type="checkbox" value="${k.id}" ${u.cases.includes(k.id)?'checked':''}> <span class="mono">${esc(k.no)}</span> · ${esc(k.subject)} <span class="m">(${esc((C(k.client)||{}).name||'')})</span></label>`).join('')}</fieldset>
 <p class="note wide" id="uHint">${esc(ROLE_INFO[u.role][1])}</p>
 <button class="btn pri">${isNew?'إنشاء المستخدم':'حفظ التعديلات'}</button></form>`}
A.userNew=()=>{modal('مستخدم جديد',userForm(null),true);bindUserForm()};
A.userEdit=id=>{modal('تعديل مستخدم',userForm(US.list.find(u=>u.id===id)),true);bindUserForm()};
A.genPw=()=>{const i=document.getElementById('uP');if(i)i.value=genPw()};
function bindUserForm(){const r=document.getElementById('uR'),fp=document.getElementById('uPerms');
 const sync=()=>{const v=fp.querySelector('input[value=view_all]');document.getElementById('uCases').hidden=!!(v&&v.checked);const fin=fp.querySelector('input[value=finance]'),fv=fp.querySelector('input[value=finance_view]');if(fin.checked)fv.checked=true};
 r.onchange=()=>{fp.innerHTML='<legend>الصلاحيات — تبدأ بصلاحيات الدور، ويمكن تعديلها لهذا المستخدم</legend>'+permBoxes(ROLE_PERMS[r.value]||[]);fp.disabled=r.value==='admin';document.getElementById('uHint').textContent=ROLE_INFO[r.value][1];sync()};
 fp.onchange=sync}
A.userPw=id=>{const u=US.list.find(x=>x.id===id),pw=genPw();
 modal('كلمة مرور مؤقتة',`<p>ستُعيَّن كلمة مرور مؤقتة لـ <b>${esc(u.name)}</b>، ويُطلب منه تغييرها عند الدخول، وتُنهى جلساته المفتوحة.</p><div class="secret mono" id="tmpPw">${pw}</div><p class="note">انسخها وسلّمها له بطريقة آمنة. لن تظهر مرة أخرى.</p><div class="toolbar"><button class="btn pri" data-act="userPwOk" data-v="${id}">تعيين</button><button class="btn" data-act="close">إلغاء</button></div>`)};
A.userPwOk=id=>{const pw=document.getElementById('tmpPw').textContent;api(`/api/users/${id}/password`,{password:pw}).then(()=>{toast('عُيّنت كلمة المرور المؤقتة');A.close();loadUsers()}).catch(e=>mErr(e.message))};

/* ── سجل التدقيق ── */
function loadAudit(reset){if(AU.busy)return;AU.busy=true;if(reset){AU.list=[];AU.more=true}
 const q=new URLSearchParams({limit:100});if(AU.f.cat)q.set('action',AU.f.cat);if(AU.f.q)q.set('q',AU.f.q);if(AU.f.user)q.set('user',AU.f.user);if(!reset&&AU.list.length)q.set('before',AU.list[AU.list.length-1].seq);
 return api('/api/audit?'+q).then(l=>{AU.list.push(...l);AU.more=l.length===100}).catch(e=>toast(e.message)).finally(()=>{AU.busy=false;if(S.view==='audit')render()})}
function detailHtml(r){const d=r.detail||{},bits=[];
 if(d.label)bits.push(`<b>${esc(d.label)}</b>`);
 const obj=v=>/^[\[{]/.test(v||'');
 if(d.fields&&d.fields.length)bits.push(d.fields.map(f=>obj(f.from)||obj(f.to)?`<span class="chg"><i>${esc(FLD[f.f]||f.f)}</i> <ins>${f.from===''?'أُضيف':'عُدّل'}</ins></span>`:`<span class="chg"><i>${esc(FLD[f.f]||f.f)}</i> ${f.from!==''?`<del>${esc(f.from)}</del> ← `:''}<ins>${esc(f.to===''?'(فارغ)':f.to)}</ins></span>`).join(''));
 if(d.preview)bits.push(`«${esc(d.preview)}»`);
 if(d.type&&r.action.startsWith('message.'))bits.push({voice:'رسالة صوتية',image:'صورة',file:'مستند'+(d.name?': '+esc(d.name):''),text:'نص',notice:'إشعار'}[d.type]||esc(d.type));
 if(d.mode)bits.push(d.mode==='capture'?'قراءة صفحات القضايا':'تجربة دخول');
 if(d.ok!=null)bits.push(d.ok?'نجحت':'فشلت'+(d.error?': '+esc(d.error):''));
 if(d.role)bits.push('الدور: '+esc(ROLE_INFO[d.role]?.[0]||d.role));
 if(d.records!=null)bits.push(d.records+' سجل');if(d.messages!=null)bits.push(d.messages+' رسالة');
 if(d.sha256)bits.push(`<span class="m mono" title="بصمة الملف SHA-256">${d.sha256.slice(0,12)}…</span>`);
 return bits.join(' · ')}
const sev=a=>/failed|locked|delete|reset|forget/.test(a)?'bad':/^auth\./.test(a)?'acc':/^record\./.test(a)?'warn':/^message|portal/.test(a)?'ok':'';
V.audit=()=>{if(!AU.list.length&&AU.more&&!AU.busy)loadAudit(true);
 const users=[...new Set(AU.list.map(r=>r.username).filter(Boolean))];
 const v=AU.verify;
 return `<div class="head"><div><h1>سجل التدقيق</h1><p class="sub">كل دخول وتعديل ورسالة مسجّل بالوقت والمستخدم والعنوان، في سجل متسلسل لا يقبل التعديل أو الحذف</p></div>
  <div class="toolbar">${v?`<span class="pill ${v.ok?'ok':'bad'}">${v.ok?'السلسلة سليمة · '+v.n+' قيد':'تلاعب محتمل عند القيد #'+v.brokenAt}</span>`:''}<button class="btn" data-act="auditVerify">فحص سلامة السجل</button><button class="btn" data-act="auditCsv">تصدير جدول بيانات مفصول بفواصل</button></div></div>
 <div class="toolbar"><select class="field" id="auCat">${CAT.map(([k,n])=>`<option value="${k}" ${AU.f.cat===k?'selected':''}>${n}</option>`).join('')}</select>
  <select class="field" id="auUser"><option value="">كل المستخدمين</option>${[...new Set([AU.f.user,...users].filter(Boolean))].map(u=>`<option ${AU.f.user===u?'selected':''}>${esc(u)}</option>`).join('')}</select>
  <input class="field" id="auQ" placeholder="بحث في التفاصيل أو رقم السجل" value="${esc(AU.f.q)}" style="flex:1;max-width:320px"></div>
 <section class="panel"><div class="audit">${AU.list.map(r=>`<div class="au"><span class="au-n mono">#${r.seq}</span><time class="mono">${esc(r.at)}</time>
  <span class="au-who">${r.username?esc(r.username.startsWith('portal:')?'موكل '+r.username.slice(7):r.username):'<span class="m">النظام</span>'}</span>
  <span class="pill ${sev(r.action)}">${esc(ACT[r.action]||r.action)}${r.entity&&ENT[r.entity]?' · '+ENT[r.entity]:''}</span>
  <span class="au-d">${detailHtml(r)}</span><span class="au-ip mono">${esc(r.ip||'')}</span></div>`).join('')||(AU.busy?'<div class="empty">جارٍ التحميل…</div>':'<div class="empty">لا قيود تطابق التصفية.</div>')}</div>
  ${AU.more&&AU.list.length?`<div style="padding:12px;text-align:center"><button class="btn" data-act="auditMore">${AU.busy?'جارٍ التحميل…':'تحميل المزيد'}</button></div>`:''}</section>`};
A.auditMore=()=>loadAudit(false);
A.auditVerify=()=>api('/api/audit/verify').then(v=>{AU.verify=v;toast(v.ok?'السجل سليم: لم يُعدَّل أي قيد':'تحذير: السلسلة مكسورة');render()}).catch(e=>toast(e.message));
A.auditCsv=()=>{const rows=[['#','الوقت','المستخدم','العملية','الكيان','المعرّف','التفاصيل','IP'],...AU.list.map(r=>[r.seq,r.at,r.username||'',ACT[r.action]||r.action,ENT[r.entity]||r.entity||'',r.entity_id||'',JSON.stringify(r.detail||''),r.ip||''])];
 const csv='﻿'+rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='mithaq-audit-'+new Date().toISOString().slice(0,10)+'.csv';a.click()};

/* ── الإعدادات ── */
V.settings=()=>{setTimeout(()=>{const el=document.getElementById("forceConfig045");if(el&&!el.dataset.loaded)A.forceLoad045();},0);const st=MQ.settings||{};
 return `<div class="head"><div><h1>الإعدادات</h1><p class="sub">نسخة النظام وبيانات الجهة</p></div></div>
 <form class="stack" id="fSet"><section class="panel"><header><h2>نسخة النظام</h2></header><div class="bd editions">
  ${[['office','مكتب محاماة','إدارة الموكلين والقضايا والجلسات، بوابة الموكل، النماذج، والربط مع ميزان'],['insurance','الإدارة القانونية لشركة تأمين','متابعة المحامين والمكاتب الخارجية، تصنيفات قضايا التأمين، المخصصات والفواتير والتقارير التنفيذية (تُضاف تباعاً في المراحل القادمة)']].map(([k,n,d])=>`<label class="edition ${st.edition===k?'on':''}"><input type="radio" name="ed" value="${k}" ${st.edition===k?'checked':''}><b>${n}</b><span>${d}</span></label>`).join('')}
 </div></section>
 <section class="panel"><header><h2>بيانات المكتب والمحامي</h2><span class="m">تظهر في رسائل البوابة وإشعارات الموكلين وتطبيقهم، وفي النماذج وشاشة الدخول</span></header><div class="bd"><div class="form">
  <label class="wide">اسم المحامي كما يظهر للموكلين<input class="field" id="setLawyer" required value="${esc(st.lawyerName||'')}" placeholder="المحامي سامر عبد الله"></label>
  <label class="wide">الاسم الرسمي للمكتب أو الجهة<input class="field" id="setName" required value="${esc(st.officeName||'')}"></label>
  <label>المدينة<input class="field" id="setCity" value="${esc(st.city||'')}"></label><label>هاتف المكتب<input class="field mono" id="setPhone" dir="ltr" value="${esc(st.phone||'')}"></label>
  <label class="wide">ساعات الدوام<input class="field" id="setHours" value="${esc(st.hours||'')}" placeholder="الأحد – الخميس · 8:30 – 16:00"></label>
  <div class="wide preview-msg"><small>معاينة إشعار يصل للموكل:</small><b>رسالة من ${esc(st.lawyerName||'')}</b><span>${esc(st.officeName||'')}</span></div></div></div></section>
 <section class="panel" id="logoSet"><header><h2>شعار المكتب أو الشركة</h2><span class="m">يظهر في ترويسة كل ما يُطبع أو يُحفظ مستنداً ثابت التنسيق ويُرسل، بدل شعار الميزان الافتراضي</span></header><div class="bd"><div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">
  ${st.logo?`<img src="${esc(st.logo)}" alt="شعار المكتب" style="height:72px;max-width:240px;object-fit:contain;background:#fff;border:1px solid #e5dccb;border-radius:10px;padding:6px">`:'<span class="m">لم يُرفع شعار بعد؛ تُستعمل علامة الميزان.</span>'}
  <label class="btn">${st.logo?'تغيير الشعار':'رفع شعار'}<input type="file" id="setLogo" accept="image/png,image/jpeg,image/webp,image/svg+xml" hidden></label>
  ${st.logo?'<button type="button" class="btn" data-act="logoDel">إزالة الشعار</button>':''}</div>
  <p class="m" style="margin:8px 0 0">الأفضل PNG بخلفية شفافة. يُصغَّر تلقائياً ويُحفظ على جهاز المكتب.</p></div></section>
 <section class="panel"><header><h2>الأمان والتخزين</h2></header><div class="bd"><dl class="kv"><dt>قاعدة البيانات</dt><dd>SQLite مدمجة (data/mithaq.db)</dd><dt>كلمات المرور</dt><dd>scrypt مع ملح لكل مستخدم</dd><dt>الجلسات</dt><dd>12 ساعة، قفل الحساب 15 دقيقة بعد 5 محاولات خاطئة</dd><dt>سجل التدقيق</dt><dd>متسلسل بتوقيع HMAC-SHA256، يمنع التعديل والحذف</dd><dt>الوصول من الإنترنت</dt><dd>بوابة الموكل فقط، عبر HTTPS (mithaq.palgaz.net)</dd></dl></div></section>
  <section class="panel" id="forceSources045"><header><h2>مصادر التحقق من السريان التشريعي</h2></header><div class="bd"><p class="m">الاستئناس فقط. الجريدة الرسمية وFirecrawl فقط. لا تُرسل وقائع القضايا. السريان غير محسوم حتى المراجعة.</p><button type="button" class="btn" data-act="forceLoad045">تحديث حالة المصادر</button><div id="forceConfig045">جارٍ تحميل إعدادات المصادر…</div><div id="forceLog045"></div><hr><h2>تحديث التشريعات</h2><div id="legUpdate055"></div><hr><div id="fcPanel8083"></div></div></section>
 <section class="panel"><header><h2>\u0627\u062e\u062a\u0628\u0627\u0631 \u0627\u0644\u0631\u0623\u064a \u0627\u0644\u0642\u0627\u0646\u0648\u0646\u064a \u0627\u0644\u0645\u0642\u064a\u0651\u062f \u0628\u0627\u0644\u0623\u0633\u0627\u0646\u064a\u062f</h2></header><div class="bd"><button type="button" class="btn" data-act="mkGroundedFixture045">\u0625\u0639\u0627\u062f\u0629 \u0641\u062d\u0635 \u0627\u0644\u0642\u0636\u064a\u0629 \u0627\u0644\u0627\u0635\u0637\u0646\u0627\u0639\u064a\u0629 \u0648\u0627\u0644\u0623\u062f\u0648\u0627\u062a</button><div id="groundedFixture045"></div></div></section>
 <div><button class="btn pri">حفظ الإعدادات</button></div></form>`};


const forcePath045='/api/settings/force-sources-045';
const forceNames049={gazette:'الجريدة الرسمية الفلسطينية'};
const forceLabels049={ACCOUNT_REQUIRED:'الحساب مطلوب',AUTHENTICATED:'تم التحقق من تسجيل الدخول',LOGIN_UNVERIFIED:'لم يتحقق تسجيل الدخول',LOGIN_UNAVAILABLE:'تعذر الوصول للدخول',LOGIN_FORM_CHANGED:'تغير نموذج الدخول',INSECURE_LOGIN:'الاتصال غير آمن',HTTPS_UNAVAILABLE:'تعذر الاتصال المشفر',LOGIN_ADAPTER_NOT_VERIFIED:'طريقة الدخول لم تتحقق بعد',PUBLIC_REACHABLE:'الموقع متاح؛ البحث غير متحقق',SOURCE_BLOCKED_OR_UNAVAILABLE:'المصدر غير متاح أو يحظر الوصول الآلي',SOURCE_UNAVAILABLE:'تعذر الاتصال',SEARCH_UNAVAILABLE:'البحث غير متاح',NO_UNIQUE_TITLE_MATCH:'لم يعثر على عنوان مطابق منفرد',SOURCE_IDENTITY_UNVERIFIED:'لم تتحقق هوية التشريع',TITLE_MATCHED_SOURCE_REPORT:'حالة التشريع كما وردت بالمصدر'};
function forcePaint045(x){
 const el=document.getElementById('forceConfig045'),log=document.getElementById('forceLog045');if(!el||!log)return;el.dataset.loaded='1';
 el.innerHTML=Object.keys(forceNames049).map(s=>'<section style="border:1px solid #d8c8a9;border-radius:9px;padding:12px;margin:10px 0"><h3>'+esc(forceNames049[s])+'</h3><p dir="ltr" style="text-align:right;overflow-wrap:anywhere">'+esc(x.sources[s].display_url||x.sources[s].home)+'</p><label><input type="checkbox" id="fsOn049_'+s+'" '+(x.enabled[s]?'checked':'')+'> تفعيل المصدر</label>'+ (s==='gazette'?'<p>مصدر رسمي عام؛ لا يتطلب حساباً.</p>':'<p class="m">'+(x.accounts[s]?'بيانات الحساب محفوظة مشفرة؛ لم يتحقق الدخول بعد.':'لم يضف حساب بعد.')+'</p><div class="form"><label>اسم المستخدم<input class="field" id="fsUser049_'+s+'" autocomplete="off" dir="ltr"></label><label>كلمة المرور<input type="password" class="field" id="fsPass049_'+s+'" autocomplete="new-password" dir="ltr"></label></div><button type="button" class="btn" data-act="forceAccount049" data-v="'+s+'">حفظ الحساب مشفراً</button> ')+'<button type="button" class="btn" data-act="forceCheck049" data-v="'+s+'">اختبار الاتصال المباشر</button><p id="fsStatus049_'+s+'" role="status"></p></section>').join('')+'<input type="checkbox" id="fsAuto049" hidden><p><button type="button" class="btn pri" data-act="forceSave045">حفظ تفعيل المصادر</button></p><h3>فحص مباشر لتشريع</h3><label>معرف التشريع ورقم المادة<input class="field" id="fsLookup049" dir="ltr" placeholder="11157:2"></label><button type="button" class="btn" data-act="forceLookup049">استعلم من المصادر المفعّلة</button><div id="fsLookupResult049" role="status"></div><details><summary>توثيق ملاحظة يدوية</summary><div class="form"><label>المصدر<select class="field" id="fsSource045"><option value="gazette">الجريدة الرسمية الفلسطينية</option></select></label><label>معرف التشريع والمادة<input class="field" id="fsKey045" dir="ltr"></label><label>رابط المصدر<input class="field" id="fsUrl045" dir="ltr"></label><label>الحالة<select class="field" id="fsState045"><option value="REPORTED_UNKNOWN">غير محسوم</option><option value="REPORTED_IN_FORCE">معمول به</option><option value="REPORTED_AMENDED">معدل</option><option value="REPORTED_REPEALED">ملغى</option></select></label><label>مقتطف المصدر<textarea class="field" id="fsExcerpt045"></textarea></label></div><button type="button" class="btn" data-act="forceRecord045">حفظ الملاحظة</button></details>';
 log.innerHTML='<h3>سجل الاستئناس اليدوي</h3>'+x.records.filter(r=>r.source==='gazette').map(r=>'<p><b>'+esc(r.law)+' — '+esc(r.article)+'</b> | '+esc(forceNames049[r.source])+'<br>'+esc(r.excerpt)+'</p>').join('');
}

const fcPath8083='/api/settings/firecrawl';
function fcPaint8083(x){
 const e=document.getElementById('fcPanel8083');if(!e)return;
 e.innerHTML='<h3>إعدادات Firecrawl</h3><p class="m">يُحفظ المفتاح مشفراً بتشفير ويندوز على الجهاز ولا يظهر بعد الحفظ. تُرسل عناوين التشريعات العامة فقط.</p><label>مفتاح الخدمة<input id="fcKey8083" type="password" class="field" dir="ltr" autocomplete="new-password" placeholder="fc-..."></label><p><button type="button" class="btn" data-act="fcToggle8083">إظهار / إخفاء</button> <button type="button" class="btn pri" data-act="fcSave8083">حفظ المفتاح</button> <button type="button" class="btn" data-act="fcTest8083">اختبار الاتصال</button></p><p id="fcStatus8083" role="status">'+(x.offline?'محلي فقط':x.configured?'المفتاح محفوظ — الاتصال غير مختبر':'لم يُحفظ مفتاح بعد')+'</p><p class="m">التشريعات المتاحة للبحث: '+esc(x.catalog_count||x.supported_laws?.length||0)+'</p><label>معرّف أي تشريع فلسطيني من الفهرس<input class="field" id="fcLaw8083" dir="ltr" inputmode="numeric" value="11157" placeholder="معرّف التشريع"></label><button type="button" class="btn" data-act="fcRun8083">جلب دليل التحديث للتشريع المحدد</button><p class="m">تُحفظ الأدلة في سجل مستقل غير معتمد. لا تعدّل قواعد التشريعات الأصلية.</p>';
}
A.fcLoad8083=()=>api(fcPath8083).then(fcPaint8083).catch(e=>{const p=document.getElementById('fcPanel8083');if(p)p.textContent=e.message});
A.fcToggle8083=()=>{const e=document.getElementById('fcKey8083');if(e)e.type=e.type==='password'?'text':'password'};
A.fcSave8083=async()=>{const e=document.getElementById('fcKey8083'),s=document.getElementById('fcStatus8083');if(!e||!e.value.trim())return toast('أدخل المفتاح');const key=e.value.trim();e.value='';e.type='password';s.textContent='جارٍ حفظ المفتاح…';try{await api(fcPath8083,{action:'save',key});s.textContent='المفتاح محفوظ مشفراً — اختبر الاتصال'}catch(x){s.textContent=x.message}};
async function fcDo8083(action){const s=document.getElementById('fcStatus8083');if(!s)return;s.textContent='جارٍ جلب المصدر الحكومي…';try{const r=await api(fcPath8083,{action,law_id:Number(document.getElementById('fcLaw8083').value)});s.textContent='نجح جلب المصدر: '+r.source_title+' | '+(r.reported_status||'الحالة غير محددة')+' | '+(r.reported_effective_date||'النفاذ غير محدد')+(r.saved?' | حُفظ دليل غير معتمد':' | اختبار فقط')}catch(e){s.textContent=e.message}}
A.fcTest8083=()=>fcDo8083('test');
A.fcRun8083=()=>fcDo8083('run');

const legPath055='/api/settings/legislative-update-055';
const legStatus055={SOURCE_STATUS_REPORTED:'وردت حالة تشريع من المصدر؛ مطابقة المادة غير متحققة',SOURCE_NOT_CONFIRMED:'لم يتحقق الوصول إلى حالة التشريع',CHECK_FAILED:'تعذر الفحص',NO_SOURCE_ENABLED:'فعّل مصدر تحقق أولاً',NO_DUE_LAWS:'لا تشريعات مستحقة للفحص حالياً',BUSY:'فحص آخر قيد التنفيذ'};
function legPaint055(x){
 const el=document.getElementById('legUpdate055');if(!el)return;
 const message=x.check?'<p role="status">'+esc(legStatus055[x.check.status]||'حالة غير محسومة')+'</p>':'';
 el.innerHTML='<p>جرد التشريعات الفلسطينية المحلية: <b>'+esc(x.catalog_count)+'</b> تشريع / '+esc(x.materials)+' مادة.</p><p>فُحص: '+esc(x.checked_laws)+' تشريع | وردت حالة من مصدر: '+esc(x.reported)+' | نسخ مثبتة جديدة: '+esc(x.versions_installed)+'</p><p>لقطات مقارنة: '+esc(x.comparison_totals?.snapshots||0)+' | سجلات مقارنة مواد: '+esc(x.comparison_totals?.articles||0)+'</p><p>آخر فحص: '+esc(x.last_check?new Date(x.last_check).toLocaleString('ar'):'لم يبدأ')+'</p><label><input type="checkbox" id="legScheduled055" '+(x.config.scheduled?'checked':'')+'> فحص مركزي مجدول أثناء تشغيل التطبيق (تشريع واحد كل خمس دقائق)</label><p><button type="button" class="btn pri" data-act="legSchedule055">حفظ الجدولة</button> <button type="button" class="btn" data-act="legRun055" '+(x.busy?'disabled':'')+'>تحديث سجل التشريع التالي الآن</button></p><label>معرّف تشريع فلسطيني محدد (اختياري)<input class="field" dir="ltr" id="legLaw055" placeholder="11154"></label><button type="button" class="btn" data-act="legSpecific055">مقارنة التشريع المحدد بالمصدر</button>'+message+'<p class="m">يحفظ السجل حالة المصدر وتاريخ الفحص وبصمة النص المحلي. لا يحل محل النسخة الأصلية ولا يعتمد السريان أو التعديل حتى تتوفر مطابقة رسمية كاملة.</p><details><summary>سجل آخر الفحوص ('+x.latest.length+')</summary>'+x.latest.map(y=>'<div style="padding:8px;border-bottom:1px solid #d8c8a9"><b>'+esc(y.title)+'</b><p>'+esc(legStatus055[y.outcome]||'غير محسوم')+' — '+esc(new Date(y.checked_at).toLocaleString('ar'))+'</p>'+y.report.attempts.map(t=>'<p>'+esc(forceNames049[t.source]||'مصدر')+': '+esc(forceLabels049[t.status]||t.status)+(t.reported_status?' — '+esc(t.reported_status):'')+(t.comparison?' | '+esc('مطابق: '+t.comparison.counts.match+'؛ اختلاف: '+t.comparison.counts.different+'؛ غير موجود محلياً: '+t.comparison.counts.new_local)+' | '+esc('نسخ مرصودة غير معتمدة')+(t.comparison.changed_articles?.length?'<details><summary>المواد ذات الاختلاف (حتى 300)</summary><ul>'+t.comparison.changed_articles.map(a=>'<li>المادة '+esc(a.article)+' — '+esc(a.state==='different'?'اختلاف نصي':'غير موجودة في الفهرس المحلي')+'</li>').join('')+'</ul></details>':''):'')+'</p>').join('')+'</div>').join('')+'</details><div id="legMessage055" role="status"></div>';
}
A.legLoad055=()=>api(legPath055).then(legPaint055).catch(e=>{const el=document.getElementById('legUpdate055');if(el)el.textContent=e.message});
A.legSchedule055=()=>api(legPath055,{action:'schedule',scheduled:document.getElementById('legScheduled055').checked}).then(legPaint055).catch(e=>toast(e.message));
async function legRun055(id){const el=document.getElementById('legMessage055');if(!el)return;el.textContent='جارٍ الفحص المباشر للمصدر…';try{legPaint055(await api(legPath055,{action:'run',law_id:id}))}catch(e){el.textContent=e.message}}
A.legRun055=()=>legRun055(null);
A.legSpecific055=()=>{const v=document.getElementById('legLaw055').value.trim();if(!/^\d{1,8}$/.test(v))return toast('أدخل معرّف التشريع');return legRun055(Number(v))};

A.forceLoad045=()=>api(forcePath045).then(x=>{forcePaint045(x);return Promise.all([A.legLoad055(),A.fcLoad8083()])}).catch(e=>toast(e.message));
A.forceSave045=()=>api(forcePath045,{action:'configure',...Object.fromEntries(Object.keys(forceNames049).map(s=>[s,document.getElementById('fsOn049_'+s).checked])),automatic:document.getElementById('fsAuto049').checked}).then(forcePaint045).catch(e=>toast(e.message));
A.forceAccount049=()=>{};
A.forceCheck049=async s=>{const el=document.getElementById('fsStatus049_'+s);if(!el)return;el.textContent='جارٍ اختبار الاتصال…';try{const x=await api(forcePath045,{action:'check',source:s});el.textContent=forceLabels049[x.status]||'حالة غير محسومة'}catch(e){el.textContent=e.message}};
A.forceLookup049=async()=>{const el=document.getElementById('fsLookupResult049');el.textContent='جارٍ الاستعلام…';try{const x=await api(forcePath045,{action:'lookup',key:document.getElementById('fsLookup049').value.trim()});el.innerHTML='<h4>'+esc(x.law)+' — '+esc(x.article)+'</h4>'+x.attempts.map(a=>'<p><b>'+esc(forceNames049[a.source])+'</b>: '+esc(forceLabels049[a.status]||'غير محسوم')+(a.reported_status?' — '+esc(a.reported_status):'')+'</p>').join('')+'<p>السريان غير محسوم.</p>'}catch(e){el.textContent=e.message}};
A.forceRecord045=()=>{const v=id=>document.getElementById(id).value;api(forcePath045,{action:'observe',source:v('fsSource045'),key:v('fsKey045'),url:v('fsUrl045'),reported_status:v('fsState045'),excerpt:v('fsExcerpt045')}).then(forcePaint045).catch(e=>toast(e.message))};

/* النماذج */
document.addEventListener('submit',e=>{const f=e.target;
 if(f.id==='fPw'){e.preventDefault();e.stopImmediatePropagation();if(f.pwN.value!==f.pwN2.value)return mErr('كلمتا المرور غير متطابقتين.');
  api('/api/me/password',{current:f.pwC.value,password:f.pwN.value}).then(()=>{MQ.user.mustChange=false;A.close();toast('غُيّرت كلمة المرور')}).catch(x=>mErr(x.message))}
 if(f.id==='fUser'){e.preventDefault();e.stopImmediatePropagation();const id=f.dataset.id,role=f.uR.value;
  const sel=[...f.querySelectorAll('#uCases input:checked')].map(i=>i.value),perms=[...f.querySelectorAll('#uPerms input:checked')].map(i=>i.value),scoped=!perms.includes('view_all');
  const req=id?api('/api/users/'+id,{name:f.uN.value,role,active:f.uA.checked,cases:scoped?sel:[],perms}):api('/api/users',{name:f.uN.value,username:f.uU.value,role,password:f.uP.value,cases:scoped?sel:[],perms});
  req.then(u=>{A.close();toast(id?'حُفظت التعديلات':'أُنشئ المستخدم '+u.username+'. سلّمه كلمة المرور المؤقتة');loadUsers()}).catch(x=>mErr(x.message))}
 if(f.id==='fSet'){e.preventDefault();e.stopImmediatePropagation();const ed=(f.querySelector('input[name=ed]:checked')||{}).value;
  api('/api/settings',{edition:ed,officeName:f.setName.value,lawyerName:f.setLawyer.value,city:f.setCity.value,phone:f.setPhone.value,hours:f.setHours.value}).then(st=>{MQ.settings=st;MQ_applyUser(MQ.user,st);toast('حُفظت الإعدادات');render()}).catch(x=>toast(x.message))}
},true);
document.addEventListener('change',e=>{
 if(e.target.id==='auCat'){AU.f.cat=e.target.value;loadAudit(true)}
 if(e.target.id==='auUser'){AU.f.user=e.target.value;loadAudit(true)}
 if(e.target.name==='ed')document.querySelectorAll('.edition').forEach(l=>l.classList.toggle('on',l.contains(e.target)));
});
let auT;document.addEventListener('input',e=>{if(e.target.id==='auQ'){clearTimeout(auT);auT=setTimeout(()=>{AU.f.q=e.target.value.trim();loadAudit(true)},350)}});

/* ── شعار المكتب أو الشركة: يُصغَّر على الجهاز ثم يُحفظ ويظهر في ترويسة المطبوعات (داخل نطاق الملف ليرى api وrender) ── */
{
 const shrink=f=>new Promise((ok,no)=>{const r=new FileReader();r.onerror=()=>no(new Error('تعذّرت قراءة الملف'));r.onload=()=>{const im=new Image();im.onerror=()=>no(new Error('الملف ليس صورة صالحة'));im.onload=()=>{
  const w0=im.naturalWidth||im.width||600,h0=im.naturalHeight||im.height||300,k=Math.min(1,800/w0,400/h0),w=Math.max(1,Math.round(w0*k)),h=Math.max(1,Math.round(h0*k));
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.drawImage(im,0,0,w,h);
  let d=c.toDataURL('image/png');if(d.length>550000)d=c.toDataURL('image/webp',0.9);
  if(d.length>550000||!/^data:image\/(png|webp)/.test(d)){const c2=document.createElement('canvas');c2.width=w;c2.height=h;const g2=c2.getContext('2d');g2.fillStyle='#fff';g2.fillRect(0,0,w,h);g2.drawImage(im,0,0,w,h);d=c2.toDataURL('image/jpeg',0.85)}
  ok(d)};im.src=r.result};r.readAsDataURL(f)});
 const save=v=>api('/api/settings/logo',{logo:v}).then(st=>{MQ.settings=st;toast(v?'حُفظ الشعار؛ سيظهر في المطبوعات':'أُزيل الشعار');render()}).catch(x=>toast(x.message));
 document.addEventListener('change',ev=>{if(ev.target.id!=='setLogo')return;const f=ev.target.files&&ev.target.files[0];if(!f)return;
  if(f.size>8*1024*1024)return toast('الصورة أكبر من 8 ميغابايت');shrink(f).then(save).catch(x=>toast(x.message))});
 A.logoDel=()=>{if(confirm('إزالة شعار المكتب من المطبوعات؟'))save('')};
}

let hybridBusy=false,hybridReadSeq=0;
function paintHybridResearch(x,prefix=''){
 const el=document.getElementById('hybridResearchOn'),st=document.getElementById('hybridResearchStatus');if(!el||!st)return;
 el.checked=x.configured===true;
 st.textContent=prefix+(x.enabled?(x.llm?'مزود الذكاء الاصطناعي مهيأ':'لا مفتاح مزود')+' | '+(x.fire?'Firecrawl مهيأ':'لا مفتاح Firecrawl')+' | '+(x.expanded?'التحليل الموسع مفعّل':'التحليل الموسع محلي'):'محلي فقط');
}
A.hybridResearchLoad=async()=>{
 const el=document.getElementById('hybridResearchOn'),st=document.getElementById('hybridResearchStatus');if(!el||hybridBusy)return;
 const seq=++hybridReadSeq;el.disabled=true;st.textContent='جارٍ قراءة الإعداد…';
 try{const x=await api('/api/settings/hybrid-research');if(seq===hybridReadSeq&&document.getElementById('hybridResearchOn')===el)paintHybridResearch(x)}
 catch(e){if(seq===hybridReadSeq)st.textContent='تعذر قراءة الإعداد: '+e.message}
 finally{if(seq===hybridReadSeq&&!hybridBusy)el.disabled=false}
};
A.hybridResearchSave=async()=>{
 const el=document.getElementById('hybridResearchOn'),st=document.getElementById('hybridResearchStatus'),btn=document.querySelector('[data-act="hybridResearchSave"]');if(!el||hybridBusy||el.disabled)return;
 const desired=el.checked;hybridBusy=true;++hybridReadSeq;el.disabled=true;if(btn)btn.disabled=true;st.textContent='جارٍ الحفظ…';
 try{await api('/api/settings/hybrid-research',{enabled:desired});const x=await api('/api/settings/hybrid-research');if(x.configured!==desired)throw Error('لم تتطابق القيمة المحفوظة');paintHybridResearch(x,'تم الحفظ والتحقق — ');}
 catch(e){st.textContent='تعذر تأكيد الحفظ: '+e.message}
 finally{hybridBusy=false;el.disabled=false;if(btn)btn.disabled=false}
};
})();
