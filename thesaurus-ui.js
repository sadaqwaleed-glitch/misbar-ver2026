/* ── إدارة المرادفات القانونية (قاموس الاسترجاع): عرض وبحث وفلترة وإضافة وتعديل وحذف واعتماد المقترحات — للمسؤول فقط ── */
(function(){
const SY={rows:[],total:0,counts:{},stats:null,f:{q:'',source:'',status:''},busy:false,loaded:false};
const SRC={auto:['آلي','acc','استخرجه النظام من تلازم المصطلحات في التشريعات والأحكام'],manual:['يدوي','ok','أضافه المسؤول'],seed:['أساسي','warn','موثّق مع مواده الحاكمة، يأتي مع التطبيق']};
const REL=['مرادف','مصطلح تشريعي','مرادف سياقي','لفظ أعم','لفظ أخص'];
const api=(url,body)=>fetch(url,body===undefined?{}:{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}).then(async r=>{const j=await r.json().catch(()=>({}));if(r.status===401){location.replace('/login.html');throw new Error('انتهت الجلسة')}if(!r.ok)throw new Error(j.error||'تعذّر التنفيذ');return j});
const canManage=()=>typeof MQ_can==='function'&&MQ_can('manage');
/* القائمة: «المرادفات القانونية» تحت «الإدارة» بعد الإعدادات */
const ap0=window.MQ_applyUser;window.MQ_applyUser=function(u,st){ap0(u,st);if(canManage()&&!NAV.some(n=>n[0]==='synonyms')){const i=NAV.findIndex(n=>n[0]==='settings');NAV.splice(i>=0?i+1:NAV.length,0,['synonyms','المرادفات القانونية'])}if(typeof drawNav==='function')drawNav()};
const nc0=window.navCount;window.navCount=function(v){if(v==='synonyms')return SY.stats?SY.stats.enabled:'';return nc0(v)};
function load(reset){if(SY.busy)return;SY.busy=true;const q=new URLSearchParams({limit:60,offset:reset?0:SY.rows.length});for(const k of ['q','source','status'])if(SY.f[k])q.set(k,SY.f[k]);
 return api('/api/admin/synonyms?'+q).then(j=>{SY.rows=reset?j.rows:[...SY.rows,...j.rows];SY.total=j.total;SY.counts=j.counts||{};SY.stats=j.stats||null;SY.loaded=true}).catch(e=>toast(e.message)).finally(()=>{SY.busy=false;if(S.view==='synonyms')render()})}
const cnt=s=>{const c=SY.counts[s]||{on:0,off:0};return c.on+c.off};
V.synonyms=()=>{if(!canManage())return '<div class="empty">هذه الصفحة للمسؤول فقط.</div>';if(!SY.loaded&&!SY.busy)load(true);
 const pend=(SY.counts.auto||{}).off||0;
 return `<div class="head"><div><h1>إدارة المرادفات القانونية</h1><p class="sub">قاموس يربط لفظ المحامي أو الحكم بلفظ التشريع حتى لا يفشل البحث لاختلاف اللفظ (مثل «الدفاع الشرعي» ↔ «الدفاع المشروع» في المادتين 341 و342). المرادفات المفعّلة تُستعمل تلقائياً في مختبر الحُجّة والسند القانوني.</p></div><div class="toolbar"><button class="btn" data-act="synExport" title="جدول بيانات مفصول بفواصل بترميز موحد يدعم العربية، يفتح مباشرة في إكسل">⬇ تصدير القاموس (إكسل)</button><button class="btn pri" data-act="synNew">＋ إضافة مرادف جديد</button></div></div>
 <div class="syn-stats">${Object.keys(SRC).map(k=>`<button class="syn-st ${SY.f.source===k?'on':''}" data-act="synSrc" data-v="${k}"><b>${cnt(k)}</b><span>${SRC[k][0]}</span><small>${esc(SRC[k][2])}</small></button>`).join('')}
  <div class="syn-st info"><b>${SY.stats?SY.stats.enabled:'…'}</b><span>مفعّلة في البحث</span><small>${SY.stats?SY.stats.pinned+' مجموعة مرتبطة بموادها الحاكمة':''}</small></div></div>
 ${pend?`<div class="syn-note">⚠ ${pend} زوجاً آلياً «مقترحاً» لم يُفعَّل: التلازم وحده لا يثبت الترادف (القتل القصد والقتل الخطأ يتلازمان ويتضادان). راجعها واعتمد الصحيح منها بزر «اعتماد».</div>`:''}
 <div class="toolbar"><input class="field" id="synQ" placeholder="بحث في المصطلح أو المرادف…" value="${esc(SY.f.q)}" style="flex:1;max-width:340px">
  <select class="field" id="synSrc"><option value="">كل المصادر</option>${Object.keys(SRC).map(k=>`<option value="${k}" ${SY.f.source===k?'selected':''}>${SRC[k][0]}</option>`).join('')}</select>
  <select class="field" id="synSt"><option value="">كل الحالات</option><option value="on" ${SY.f.status==='on'?'selected':''}>مفعّل</option><option value="off" ${SY.f.status==='off'?'selected':''}>مقترح / موقوف</option></select>
  <span class="m">${SY.total} نتيجة</span></div>
 <section class="panel tablewrap"><table class="syn-t"><thead><tr><th>المصطلح الأساسي</th><th>المرادف</th><th>نوع العلاقة</th><th>مصدر الاستخراج</th><th>الحالة</th><th></th></tr></thead><tbody>
 ${SY.rows.map(r=>{const s=SRC[r.source]||[r.source,''];let arts=[];try{arts=r.arts?JSON.parse(r.arts):[]}catch(e){}
  return `<tr class="${r.enabled?'':'off'}"><td style="font-weight:600">${esc(r.term)}</td><td>${esc(r.synonym)}${arts.length?` <span class="pill" title="المواد الحاكمة المثبّتة لهذا المصطلح">المواد ${arts.join('، ')}</span>`:''}</td><td><span class="m">${esc(r.relation||'')}</span>${r.source==='auto'&&r.co?`<br><small class="m">تلازما في ${r.co} نصاً</small>`:''}</td>
  <td><span class="pill ${s[1]}">${s[0]}</span></td><td>${r.enabled?'<span class="pill ok">مفعّل</span>':'<span class="pill">'+(r.source==='auto'?'مقترح':'موقوف')+'</span>'}</td>
  <td style="white-space:nowrap"><button class="btn sm" data-act="synToggle" data-v="${r.id}">${r.enabled?'إيقاف':'اعتماد'}</button> <button class="btn sm" data-act="synEdit" data-v="${r.id}">تعديل</button> <button class="btn sm danger" data-act="synDel" data-v="${r.id}">حذف</button></td></tr>`}).join('')||`<tr><td colspan="6"><div class="empty">${SY.busy?'جارٍ التحميل…':'لا مرادفات تطابق البحث.'}</div></td></tr>`}</tbody></table>
 ${SY.rows.length<SY.total?`<div style="padding:12px;text-align:center"><button class="btn" data-act="synMore">${SY.busy?'جارٍ التحميل…':'تحميل المزيد ('+(SY.total-SY.rows.length)+')'}</button></div>`:''}</section>
 <p class="note">الحذف: المرادف اليدوي يُحذف نهائياً، والأساسي والآلي يُخفى ولا يعود عند تحديث التطبيق. كل إضافة أو تعديل أو حذف يُسجَّل في سجل التدقيق.</p>`};
function form(r){r=r||{term:'',synonym:'',relation:'مرادف',enabled:1};
 document.getElementById('modal').innerHTML=`<div class="modal-bg" data-act="close"><div class="modal" role="dialog" aria-label="مرادف"><div class="head"><h1 style="font-size:22px">${r.id?'تعديل مرادف':'إضافة مرادف جديد'}</h1><button class="btn sm" data-act="close">إغلاق</button></div>
 <div class="form" id="fSyn" data-id="${r.id||''}"><label class="wide">المصطلح الأساسي<input class="field" id="synT" value="${esc(r.term)}" placeholder="مثال: الغبن"></label>
 <label class="wide">المرادف<input class="field" id="synS" value="${esc(r.synonym)}" placeholder="مثال: الاستغلال"></label>
 <label>نوع العلاقة<select class="field" id="synR">${[...new Set([...REL,r.relation||'مرادف'])].map(x=>`<option ${x===(r.relation||'مرادف')?'selected':''}>${esc(x)}</option>`).join('')}</select></label>
 ${r.id?`<label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="synE" ${r.enabled?'checked':''}> مفعّل في البحث</label>`:''}
 <p class="note wide">العلاقة في الاتجاهين: البحث بأيّهما يجد النصوص التي تستعمل الآخر. اكتب الألفاظ كما ترد في النصوص (بلا تشكيل).</p>
 <div class="wide toolbar"><button class="btn pri" data-act="synSave">${r.id?'حفظ التعديل':'إضافة'}</button><button class="btn" data-act="close">إلغاء</button></div></div><div class="err-box" id="synErr" hidden></div></div></div>`;
 const f=document.getElementById('synT');if(f)f.focus()}
const err=m=>{const e=document.getElementById('synErr');if(e){e.textContent=m;e.hidden=!m}};
A.synNew=()=>form(null);
A.synEdit=id=>form(SY.rows.find(r=>String(r.id)===String(id)));
A.synSave=()=>{const g=id=>((document.getElementById(id)||{}).value||'').trim(),box=document.getElementById('fSyn'),id=box&&box.dataset.id;
 const b={term:g('synT'),synonym:g('synS'),relation:g('synR')};if(id){const e=document.getElementById('synE');b.enabled=!!(e&&e.checked)}
 api(id?'/api/admin/synonyms/'+id:'/api/admin/synonyms',b).then(()=>{A.close();toast(id?'حُفظ التعديل':'أُضيف المرادف وأصبح فعّالاً في البحث');load(true)}).catch(x=>err(x.message))};
A.synDel=id=>{const r=SY.rows.find(x=>String(x.id)===String(id));if(!r)return;if(!confirm('حذف «'+r.term+' = '+r.synonym+'» من القاموس؟'))return;api('/api/admin/synonyms/'+id+'/delete',{}).then(()=>{toast('حُذف');load(true)}).catch(x=>toast(x.message))};
A.synToggle=id=>{const r=SY.rows.find(x=>String(x.id)===String(id));if(!r)return;api('/api/admin/synonyms/'+id,{enabled:!r.enabled}).then(()=>{toast(r.enabled?'أُوقف':'اعتُمد وأصبح فعّالاً في البحث');load(true)}).catch(x=>toast(x.message))};
A.synMore=()=>load(false);
/* التصدير: كل القاموس (لا الصفحة المعروضة فقط) بملف CSV بعلامة BOM فيفتحه Excel بالعربية مباشرة */
A.synExport=()=>api('/api/admin/synonyms/export').then(j=>{const S2={auto:'آلي',manual:'يدوي',seed:'أساسي'};const rows=[['المصطلح الأساسي','المرادف','نوع العلاقة','مصدر الاستخراج','الحالة','المواد الحاكمة','عدد النصوص المتلازمة','ملاحظة','آخر تعديل'],...j.rows.map(r=>{let a=[];try{a=r.arts?JSON.parse(r.arts):[]}catch(e){}return [r.term,r.synonym,r.relation||'',S2[r.source]||r.source,r.enabled?'مفعّل':(r.source==='auto'?'مقترح':'موقوف'),a.join('، '),r.co||'',r.note||'',String(r.updated_at||'').slice(0,10)]})];
 const csv='\ufeff'+rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\r\n');const el=document.createElement('a');el.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));el.download='قاموس-المرادفات-القانونية-'+new Date().toISOString().slice(0,10)+'.csv';el.click();toast('صُدّر '+j.rows.length+' مرادفاً')}).catch(x=>toast(x.message));
A.synSrc=v=>{SY.f.source=SY.f.source===v?'':v;load(true)};
document.addEventListener('change',e=>{if(e.target.id==='synSrc'){SY.f.source=e.target.value;load(true)}if(e.target.id==='synSt'){SY.f.status=e.target.value;load(true)}});
let qT;document.addEventListener('input',e=>{if(e.target.id==='synQ'){clearTimeout(qT);qT=setTimeout(()=>{SY.f.q=e.target.value.trim();load(true)},300)}});
const st=document.createElement('style');st.textContent=`.syn-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;margin:0 0 12px}.syn-st{display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:right;border:1px solid var(--line,#e5dccb);background:var(--card,#fff);border-radius:12px;padding:10px 14px;cursor:pointer;font:inherit;color:inherit}.syn-st b{font-size:22px}.syn-st span{font-weight:700}.syn-st small{color:var(--muted,#7a6f5f);font-size:12px;line-height:1.6}.syn-st.on{border-color:var(--acc,#0f6b5c);box-shadow:0 0 0 2px rgba(15,107,92,.15)}.syn-st.info{cursor:default;background:#F4F9F7}.syn-note{background:#FFF8E6;border:1px solid #F0D58A;border-radius:10px;padding:9px 13px;margin:0 0 12px;font-size:13.5px;line-height:1.8}.syn-t tr.off td{opacity:.62}.syn-t td{vertical-align:top}.btn.danger{color:#B22424}`;document.head.appendChild(st);
})();
