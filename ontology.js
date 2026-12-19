/* ── الأنطولوجيا القانونية (1.1.23، طلب المشرف 2026-11-17): مستكشف الرسم البياني ومدير الأسهم — للمسؤول وحده ──
   يقرأ /api/admin/graph ويعرض العُقد والأسهم بأسمائها العربية؛ الإضافة والتعديل مسودة حتى الاعتماد، والإيقاف بسبب ولا حذف، ومصدر كل سهم مادة بنصها من الفهرس */
(function(){
const can=w=>typeof window.MQ_can==='function'&&window.MQ_can(w);
const OG={tab:'edges',data:null,busy:false,sel:null,edge:null,f:{type:'',status:'',law:'',q:''},art:{},hist:null};
const COL={REQUIRES:'#2f6fb0',YIELDS:'#2e8b57',EXEMPTS:'#b8860b',RESTRICTS:'#c0392b',SPECIALIZES:'#7d3c98',DISTINCT_FROM:'#7f8c8d',ENFORCED_VIA:'#16a085',BARRED_BY:'#d35400',APPLIES:'#8e6e53'};
const NCOL={concept:'#1f3a5f',condition:'#2f6fb0',effect:'#2e8b57',defense:'#c0392b',court:'#16a085',maxim:'#8e6e53',article:'#555'};
const COLS=['concept','condition','effect','defense','maxim','court'];
const ST_AR={approved:'معتمد',draft:'مسودة',disabled:'موقوف',invalid:'مرفوض عند التحميل'};
const api=(url,body)=>fetch(url,body===undefined?{}:{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}).then(async r=>{const j=await r.json().catch(()=>({}));if(r.status===401){location.replace('/login.html');throw new Error('انتهت الجلسة')}if(!r.ok)throw new Error(j.error||'تعذّر التنفيذ');return j});
const st=document.createElement('style');st.textContent=`
.og-tabs{display:flex;gap:6px;margin:0 0 12px}.og-tabs button{border:1px solid var(--line,#e5dccb);background:#fff;border-radius:999px;padding:7px 16px;cursor:pointer;font:inherit}.og-tabs button.on{background:#1f3a5f;color:#fff;border-color:#1f3a5f}
.og-stats{display:flex;flex-wrap:wrap;gap:6px}.og-stats .pill{font-size:13px}
.og-wrap{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:12px}@media (max-width:1100px){.og-wrap{grid-template-columns:1fr}}
.og-svg{width:100%!important;height:auto!important;max-width:none!important;max-height:none!important;background:#fffdf8;border-radius:10px;display:block}.og-svg text{font:11px Tahoma,'Segoe UI',sans-serif;fill:#26313d}
.og-svg .nd{cursor:pointer}.og-svg .nd.dim,.og-svg .ed.dim{opacity:.12}.og-svg .ed{cursor:pointer}.og-svg .ed path.hit{stroke:transparent;stroke-width:9;fill:none}
.og-side{position:sticky;top:8px;align-self:start;max-height:calc(100vh - 40px);overflow:auto}.og-side h3{margin:0 0 6px;font-size:16px}
.og-art{background:#f7f3ea;border-radius:8px;padding:10px;line-height:1.9;font-size:14px;white-space:pre-wrap;max-height:260px;overflow:auto}
.og-leg{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:12px;margin:6px 0}.og-leg i{display:inline-block;width:14px;height:3px;vertical-align:middle;margin-inline-end:4px;border-radius:2px}
.og-tbl td{vertical-align:top;font-size:13px}.og-tbl .acts{white-space:nowrap}.og-tbl tr.disabled td{opacity:.55}.og-tbl tr.invalid td{background:#fdecea}
.pill.draft{background:#fff4d6;color:#8a6100}.pill.disabled{background:#eee;color:#555}.pill.invalid{background:#fdecea;color:#a12}
.og-warn{border:1px solid #f1b8b0;background:#fdf1ef;border-radius:10px;padding:10px 12px;margin:0 0 12px}`;document.head.appendChild(st);

/* القائمة: بعد أقسام الإدارة، لمن يملك صلاحية الإدارة */
/* The canonical Hydra entry owns ontology navigation; the legacy register remains admin-only. */
const navCount1=window.navCount;window.navCount=function(v){if(v==='ontology_legacy'){const d=OG.data;if(!d)return '';const n=d.edges.filter(e=>e.status==='draft').length;return n?n+' مسودة':''}return navCount1(v)};

function load(){if(OG.busy)return;OG.busy=true;return api('/api/admin/graph').then(d=>{OG.data=d}).catch(e=>toast(e.message)).finally(()=>{OG.busy=false;if(S.view==='ontology_legacy')render()})}
const D=()=>OG.data,node=id=>(D().nodes.find(n=>n.id===id)||{id,label:id,type:'concept'});
const T=t=>(D().labels.types[t]||t),NT=t=>(D().labels.nodes[t]||t);
const key=e=>[e.from,e.to,e.type,(e.source||{}).law||'',(e.source||{}).article||''].join('|');
const invalidMap=()=>{const m=new Map();for(const x of D().invalid||[])if(x.edge)m.set(key(x.edge),x.why);return m};
const stOf=e=>{const w=invalidMap().get(key(e));return e.status==='disabled'?'disabled':w?'invalid':e.status==='approved'?'approved':'draft'};
const lawName=l=>(D().laws||{})[l]||('القانون '+l);
const srcTxt=e=>{const s=e.source||{};return s.law?`المادة ${esc(s.article)}${s.clause?' الفقرة '+esc(s.clause):''} — ${esc(lawName(s.law))}`:s.rule?'قاعدة برنامجية: '+esc(s.rule):'<span class="no">بلا مصدر</span>'};
const short=(s,n)=>{s=String(s||'');return s.length>n?s.slice(0,n-1)+'…':s};
function visible(){const f=OG.f,q=f.q.trim();return D().edges.filter(e=>(!f.type||e.type===f.type)&&(!f.status||stOf(e)===f.status)&&(!f.law||String((e.source||{}).law)===f.law)&&(!q||[node(e.from).label,node(e.to).label,T(e.type),e.id].join(' ').includes(q)))}

V.ontology_legacy=()=>{if(!can('manage'))return '<div class="empty">هذه الشاشة للمسؤول وحده.</div>';
 if(!OG.data){load();return '<div class="empty">جارٍ تحميل الرسم البياني…</div>'}
 const d=D(),all=d.edges,n=s=>all.filter(e=>stOf(e)===s).length,inv=(d.invalid||[]).filter(x=>x.edge);
 const laws=[...new Set(all.map(e=>(e.source||{}).law).filter(Boolean))];
 return `<div class="head"><div><h1>سجل العلاقات التشريعية السابق — إدارة إدارية</h1><button class="btn sm" data-act="nav" data-v="hydra_ontology">العودة إلى أنطولوجيا هايدرا الموحدة</button><p class="og-warn">هذا سجل مستقل للعلاقات الإدارية السابقة التي تستخدمها بعض أدوات مسبار القديمة، وليس تعداد مفاهيم أو وحدات هايدرا. لا تُعد أرقامه إحصاءات للأنطولوجيا الموحدة.</p><p class="sub">المفاهيم والشروط والآثار والدفوع والمحاكم والقواعد الكلية، والأسهم بينها بمصدر كل سهم من نص المادة. ${d.updated_at?'آخر تعديل '+esc(d.updated_at)+' — '+esc(d.updated_by):'لم يُعدَّل بعد: يُعرض الملف المرفق مع البرنامج'}</p></div>
  <div class="og-stats"><span class="pill ok">معتمد ${n('approved')}</span><span class="pill draft">مسودة ${n('draft')}</span><span class="pill disabled">موقوف ${n('disabled')}</span>${n('invalid')?`<span class="pill invalid">مرفوض ${n('invalid')}</span>`:''}<span class="pill">${d.nodes.length} عقدة</span><span class="pill">المراجعة ${d.rev}</span></div></div>
 ${d.index_ready?'':'<div class="og-warn">فهرس المواد غير جاهز بعد: لا يمكن حفظ سهم جديد حتى يكتمل، لأن كل سهم يُتحقق من مادته.</div>'}
 ${inv.length?`<div class="og-warn"><b>أسهم مرفوضة عند التحميل (لا يستعملها مِسبار):</b><ul>${inv.map(x=>`<li>${esc(node(x.edge.from).label)} ← ${esc(T(x.edge.type))} ← ${esc(node(x.edge.to).label)}: ${esc(x.why)}</li>`).join('')}</ul></div>`:''}
 <div class="og-tabs"><button class="${OG.tab==='graph'?'on':''}" data-act="ogTab" data-v="graph">الرسم البياني للسجل السابق</button><button class="${OG.tab==='edges'?'on':''}" data-act="ogTab" data-v="edges">مدير الأسهم</button><button class="${OG.tab==='hist'?'on':''}" data-act="ogTab" data-v="hist">سجل النسخ</button></div>
 <div class="toolbar"><select class="field" id="ogType"><option value="">كل العلاقات</option>${Object.keys(d.labels.types).map(t=>`<option value="${t}" ${OG.f.type===t?'selected':''}>${esc(T(t))}</option>`).join('')}</select>
  <select class="field" id="ogStatus"><option value="">كل الحالات</option>${Object.entries(ST_AR).map(([k,v])=>`<option value="${k}" ${OG.f.status===k?'selected':''}>${v}</option>`).join('')}</select>
  <select class="field" id="ogLaw"><option value="">كل القوانين</option>${laws.map(l=>`<option value="${l}" ${OG.f.law===String(l)?'selected':''}>${esc(short(lawName(l),40))}</option>`).join('')}</select>
  <input class="field" id="ogQ" placeholder="بحث في العُقد والأسهم" value="${esc(OG.f.q)}" style="flex:1;max-width:260px">
  <button class="btn" data-act="ogEdgeNew">سهم جديد</button><button class="btn" data-act="ogNodeNew">عقدة جديدة</button><button class="btn" data-act="ogReload">تحديث</button></div>
 ${OG.tab==='graph'?graphView():OG.tab==='edges'?edgesView():histView()}`};

/* ── المستكشف: طبقات بحسب نوع العقدة (من اليمين: المفاهيم، الشروط، الآثار، الدفوع، القواعد الكلية، المحاكم) ── */
function graphView(){const d=D(),es=visible(),W=1000,cols={};COLS.forEach(t=>cols[t]=d.nodes.filter(n=>n.type===t));
 const maxN=Math.max(...COLS.map(t=>cols[t].length),1),H=Math.max(420,maxN*58+70),pos={};
 COLS.forEach((t,ci)=>{const L=cols[t],x=W-80-ci*((W-160)/(COLS.length-1)),gap=(H-70)/Math.max(L.length,1);L.forEach((n,i)=>pos[n.id]={x,y:50+gap*i+gap/2})});
 const sel=OG.sel,ed=OG.edge,lit=new Set();if(sel){lit.add(sel);es.forEach(e=>{if(e.from===sel||e.to===sel){lit.add(e.from);lit.add(e.to)}})}
 const marks=Object.entries(COL).map(([t,c])=>`<marker id="ar-${t}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" fill="${c}"/></marker>`).join('');
 const paths=es.map(e=>{const a=pos[e.from],b=pos[e.to];if(!a||!b)return '';const s=stOf(e),c=s==='invalid'?'#c0392b':COL[e.type]||'#888',dash=s==='draft'?'6 4':s==='disabled'?'2 4':'',dim=(sel&&!(e.from===sel||e.to===sel))||(ed&&ed!==e.id)?' dim':'';
  let dd;if(e.from===e.to){dd=`M${a.x-6},${a.y-6} C${a.x-50},${a.y-55} ${a.x+50},${a.y-55} ${a.x+6},${a.y-7}`}else{const mx=(a.x+b.x)/2,bend=a.x===b.x?60:0;dd=`M${a.x},${a.y} C${mx+bend},${a.y} ${mx+bend},${b.y} ${b.x+(a.x>b.x?9:-9)},${b.y}`}
  return `<g class="ed${dim}" data-act="ogEdge" data-v="${e.id}"><title>${esc(node(e.from).label)} ← ${esc(T(e.type))} ← ${esc(node(e.to).label)} | ${esc(ST_AR[s])}</title><path class="hit" d="${dd}"/><path d="${dd}" fill="none" stroke="${c}" stroke-width="${ed===e.id?3.2:1.7}" ${dash?`stroke-dasharray="${dash}"`:''} marker-end="url(#ar-${e.type})"/></g>`}).join('');
 const nodes=d.nodes.filter(n=>pos[n.id]).map(n=>{const p=pos[n.id],dim=sel&&!lit.has(n.id)?' dim':'';return `<g class="nd${dim}" data-act="ogNode" data-v="${esc(n.id)}"><title>${esc(NT(n.type))}: ${esc(n.label)}</title><circle cx="${p.x}" cy="${p.y}" r="${sel===n.id?10:7}" fill="${NCOL[n.type]}" stroke="#fff" stroke-width="2"/><text x="${p.x}" y="${p.y+21}" text-anchor="middle">${esc(short(n.label,24))}</text></g>`}).join('');
 const heads=COLS.map((t,ci)=>`<text x="${W-80-ci*((W-160)/(COLS.length-1))}" y="22" text-anchor="middle" style="font-weight:700;fill:${NCOL[t]}">${esc(NT(t))} (${cols[t].length})</text>`).join('');
 const leg=Object.keys(COL).map(t=>`<span><i style="background:${COL[t]}"></i>${esc(T(t))}</span>`).join('')+'<span>— متصل: معتمد · متقطع: مسودة · منقّط: موقوف · أحمر: مرفوض</span>';
 return `<div class="og-wrap"><section class="panel"><div class="bd"><div class="og-leg">${leg}</div><svg class="og-svg" viewBox="0 0 ${W} ${H}" style="aspect-ratio:${W}/${H}" role="img" aria-label="الرسم البياني القانوني"><defs>${marks}</defs>${heads}${paths}${nodes}</svg><p class="m">انقر عقدة لإبراز أسهمها، أو انقر سهماً لعرض مادته المصدر.</p></div></section>
  <aside class="panel og-side"><div class="bd">${ed?edgeCard(D().edges.find(e=>e.id===ed)):sel?nodeCard(sel):'<p class="m">اختر عقدة أو سهماً من الرسم.</p>'}</div></aside></div>`}
function nodeCard(id){const n=node(id),es=D().edges.filter(e=>e.from===id||e.to===id);
 return `<h3>${esc(n.label)}</h3><p class="m">${esc(NT(n.type))} · <span class="mono">${esc(n.id)}</span>${n.concepts&&n.concepts.length?' · مفاهيم: '+n.concepts.map(esc).join('، '):''}</p>
 <ul style="padding-inline-start:18px;line-height:1.9">${es.map(e=>`<li><a href="#" data-act="ogEdge" data-v="${e.id}">${e.from===id?'← '+esc(T(e.type))+' ← '+esc(node(e.to).label):esc(node(e.from).label)+' ← '+esc(T(e.type))+' ←'}</a> <span class="pill ${stOf(e)}">${ST_AR[stOf(e)]}</span></li>`).join('')||'<li class="m">لا أسهم</li>'}</ul><button class="btn sm" data-act="ogClear">إلغاء التحديد</button>`}
function edgeCard(e){if(!e)return '';const s=stOf(e),src=e.source||{},k=src.law+':'+src.article,a=OG.art[k],why=invalidMap().get(key(e));
 if(src.law&&!a)loadArt(src.law,src.article);
 return `<h3>${esc(node(e.from).label)}</h3><p><b style="color:${COL[e.type]}">${esc(T(e.type))}</b></p><h3>${esc(node(e.to).label)}</h3>
 <p><span class="pill ${s}">${ST_AR[s]}</span> <span class="mono m">${esc(e.id)}</span></p>
 ${why?`<p class="og-warn">${esc(why)}</p>`:''}${e.condition?`<p>الشرط: ${e.condition.startsWith('!')?'عدم تحقّق ':''}${esc(node(e.condition.replace(/^!/,'')).label)}</p>`:''}
 <p>المصدر: ${srcTxt(e)}</p>${src.law?`<div class="og-art">${a?esc(a.error||a.text):'جارٍ تحميل نص المادة…'}</div>`:''}
 ${e.approved_by?`<p class="m">اعتمده ${esc(e.approved_by)} في ${esc(e.approved_at)}</p>`:''}${e.disabled_reason?`<p class="m">سبب الإيقاف: ${esc(e.disabled_reason)} — ${esc(e.disabled_by||'')} ${esc(e.disabled_at||'')}</p>`:''}${e.note?`<p class="m">ملاحظة: ${esc(e.note)}</p>`:''}
 <div class="toolbar">${acts(e)}<button class="btn sm" data-act="ogClear">إغلاق</button></div>`}
function acts(e){const s=e.status;return `${s!=='disabled'?`<button class="btn sm" data-act="ogEdgeEdit" data-v="${e.id}">تعديل</button>`:''}${s==='draft'&&stOf(e)!=='invalid'?`<button class="btn sm pri" data-act="ogApprove" data-v="${e.id}">اعتماد</button>`:''}${s==='disabled'?`<button class="btn sm" data-act="ogEnable" data-v="${e.id}">إعادة التفعيل</button>`:`<button class="btn sm" data-act="ogDisable" data-v="${e.id}">إيقاف</button>`}`}
function loadArt(l,n){const k=l+':'+n;if(OG.art[k])return;OG.art[k]={text:'جارٍ التحميل…'};api(`/api/admin/graph/article?law=${encodeURIComponent(l)}&no=${encodeURIComponent(n)}`).then(a=>{OG.art[k]=a}).catch(x=>{OG.art[k]={error:x.message}}).finally(()=>{if(S.view==='ontology_legacy')render()})}

/* ── مدير الأسهم ── */
function edgesView(){const es=visible();
 return `<section class="panel tablewrap"><table class="og-tbl"><thead><tr><th>#</th><th>من</th><th>العلاقة</th><th>إلى</th><th>المصدر</th><th>الشرط</th><th>الحالة</th><th>الاعتماد</th><th></th></tr></thead><tbody>
 ${es.map(e=>{const s=stOf(e);return `<tr class="${s}"><td class="mono">${esc(e.id)}</td><td>${esc(node(e.from).label)}</td><td style="color:${COL[e.type]};font-weight:600">${esc(T(e.type))}</td><td>${esc(node(e.to).label)}</td>
  <td><a href="#" data-act="ogEdgeShow" data-v="${e.id}">${srcTxt(e)}</a></td><td>${e.condition?(e.condition.startsWith('!')?'عدم ':'')+esc(short(node(e.condition.replace(/^!/,'')).label,40)):''}</td>
  <td><span class="pill ${s}">${ST_AR[s]}</span>${s==='disabled'&&e.disabled_reason?`<div class="m">${esc(short(e.disabled_reason,60))}</div>`:''}${s==='invalid'?`<div class="m">${esc(invalidMap().get(key(e)))}</div>`:''}</td>
  <td class="m">${e.approved_by?esc(e.approved_by)+'<br>'+esc(e.approved_at):'—'}</td><td class="acts">${acts(e)}</td></tr>`}).join('')||'<tr><td colspan="9" class="m">لا أسهم مطابقة.</td></tr>'}
 </tbody></table></section>`}
function histView(){if(!OG.hist){api('/api/admin/graph/history').then(r=>{OG.hist=r.history;render()}).catch(e=>toast(e.message));return '<div class="empty">جارٍ التحميل…</div>'}
 return `<section class="panel"><div class="bd"><p class="m">تُحفظ نسخة كاملة من الرسم قبل كل تعديل. التراجع ينشئ مراجعة جديدة ولا يحذف شيئاً.</p>${OG.hist.length?`<table class="og-tbl"><thead><tr><th>المراجعة</th><th>الوقت</th><th></th></tr></thead><tbody>${OG.hist.map(h=>`<tr><td class="mono">${h.rev}</td><td class="mono">${esc(h.at.replace('T',' ').slice(0,16))}</td><td><button class="btn sm" data-act="ogRevert" data-v="${esc(h.name)}">التراجع إلى هذه النسخة</button></td></tr>`).join('')}</tbody></table>`:'<p>لا نسخ بعد: لم يُعدَّل الرسم من هذه الشاشة.</p>'}</div></section>`}

/* ── النوافذ ── */
function modal(title,html){document.getElementById('modal').innerHTML=`<div class="modal-bg" data-act="close"><div class="modal wide" role="dialog" aria-label="${esc(title)}"><div class="head"><h1 style="font-size:22px">${esc(title)}</h1><button class="btn sm" data-act="close">إغلاق</button></div>${html}<div class="err-box" id="ogErr" hidden></div></div></div>`}
const err=m=>{const e=document.getElementById('ogErr');if(e){e.textContent=m;e.hidden=!m}};
const nodeOpts=(v,blank)=>(blank?'<option value="">— بلا شرط —</option>':'')+COLS.map(t=>`<optgroup label="${esc(NT(t))}">${D().nodes.filter(n=>n.type===t).map(n=>`<option value="${esc(n.id)}" ${v===n.id?'selected':''}>${esc(short(n.label,70))}</option>`).join('')}</optgroup>`).join('');
function edgeForm(e){e=e||{source:{}};const s=e.source||{},cond=String(e.condition||''),neg=cond.startsWith('!');
 return `<form class="form" id="fOgEdge" data-id="${esc(e.id||'')}"><label class="wide">من<select class="field" name="from" required>${nodeOpts(e.from)}</select></label>
 <label>العلاقة<select class="field" name="type" required>${Object.keys(D().labels.types).map(t=>`<option value="${t}" ${e.type===t?'selected':''}>${esc(T(t))}</option>`).join('')}</select></label>
 <label>إلى<select class="field" name="to" required>${nodeOpts(e.to)}</select></label>
 <label>رقم القانون في القاعدة<input class="field mono" name="law" dir="ltr" inputmode="numeric" value="${esc(s.law||'')}" placeholder="11303"></label>
 <label>رقم المادة<input class="field mono" name="article" dir="ltr" inputmode="numeric" value="${esc(s.article||'')}"></label>
 <label>الفقرة (اختيارية، مثل 3/أ)<input class="field" name="clause" value="${esc(s.clause||'')}"></label>
 <label class="wide">قاعدة برنامجية (لعلاقة «يتميّز عن» وحدها، بدل المادة)<input class="field" name="rule" value="${esc(s.rule||'')}"></label>
 <label>الشرط (اختياري)<select class="field" name="cond">${nodeOpts(cond.replace(/^!/,''),true)}</select></label>
 <label class="ck" style="align-self:end"><input type="checkbox" name="neg" ${neg?'checked':''}> عند عدم تحقّق الشرط</label>
 <label class="wide">ملاحظة<input class="field" name="note" value="${esc(e.note||'')}"></label>
 <div class="wide og-art" id="ogPrev">${s.law?'':'أدخل رقم القانون والمادة لمعاينة نص المادة قبل الحفظ.'}</div>
 <p class="note wide">يُحفظ السهم «مسودة» ولا يُعتمد إلا بزر الاعتماد. يُرفض الحفظ إن لم تكن المادة موجودة في فهرس المواد.</p>
 <div class="wide"><button class="btn pri">حفظ مسودة</button> <button type="button" class="btn" data-act="ogPreview">معاينة المادة</button></div></form>`}
A.ogTab=v=>{OG.tab=v;if(v==='hist')OG.hist=null;render()};
A.ogReload=()=>{OG.data=null;OG.art={};OG.hist=null;load()};
A.ogNode=v=>{OG.sel=OG.sel===v?null:v;OG.edge=null;render()};
A.ogEdge=(v,t,e)=>{e&&e.preventDefault();OG.edge=v;OG.sel=null;OG.tab='graph';render()};
A.ogEdgeShow=(v,t,e)=>{e&&e.preventDefault();OG.edge=v;OG.sel=null;OG.tab='graph';render()};
A.ogClear=()=>{OG.sel=null;OG.edge=null;render()};
A.ogEdgeNew=()=>{modal('سهم جديد',edgeForm(null))};
A.ogEdgeEdit=v=>{modal('تعديل السهم '+v,edgeForm(D().edges.find(e=>e.id===v)))};
A.ogPreview=()=>{const f=document.getElementById('fOgEdge'),el=document.getElementById('ogPrev');if(!f||!el)return;el.textContent='جارٍ التحميل…';
 api(`/api/admin/graph/article?law=${encodeURIComponent(f.law.value)}&no=${encodeURIComponent(f.article.value)}`).then(a=>{el.textContent=(a.law_name?a.law_name+' — المادة '+a.article+'\n':'')+a.text}).catch(x=>{el.textContent=x.message})};
const done=(m)=>r=>{toast(m);A.close&&A.close();document.getElementById('modal').innerHTML='';OG.hist=null;return load()};
A.ogApprove=v=>{const e=D().edges.find(x=>x.id===v);if(!confirm(`اعتماد السهم:\n${node(e.from).label} ← ${T(e.type)} ← ${node(e.to).label}\nالمصدر: ${(e.source||{}).law?'المادة '+e.source.article+' — '+lawName(e.source.law):(e.source||{}).rule}`))return;api(`/api/admin/graph/edge/${v}/approve`,{}).then(done('اعتُمد السهم')).catch(x=>toast(x.message))};
A.ogDisable=v=>{modal('إيقاف السهم '+v,`<form class="form" id="fOgDis" data-id="${esc(v)}"><label class="wide">سبب الإيقاف<textarea class="field" name="reason" rows="3" required minlength="3"></textarea></label><p class="note wide">السهم الموقوف لا يُحذف: يبقى في الجدول ويُستبعد من سبر مِسبار حتى يُعاد تفعيله ويُعتمد.</p><div class="wide"><button class="btn pri">إيقاف</button></div></form>`)};
A.ogEnable=v=>{if(confirm('إعادة تفعيل السهم؟ سيعود «مسودة» حتى يُعتمد.'))api(`/api/admin/graph/edge/${v}/enable`,{}).then(done('أُعيد تفعيل السهم مسودة')).catch(x=>toast(x.message))};
A.ogRevert=v=>{if(confirm('التراجع إلى هذه النسخة؟ تُحفظ النسخة الحالية أولاً ويمكن العودة إليها.'))api('/api/admin/graph/revert',{name:v}).then(done('تم التراجع')).catch(x=>toast(x.message))};
A.ogNodeNew=()=>{modal('عقدة جديدة',`<form class="form" id="fOgNode"><label>المعرّف (لاتيني)<input class="field mono" name="id" dir="ltr" required pattern="[a-z][a-z0-9_]{1,40}" placeholder="labor_contract"></label>
 <label>النوع<select class="field" name="type">${COLS.map(t=>`<option value="${t}">${esc(NT(t))}</option>`).join('')}</select></label>
 <label class="wide">الاسم<input class="field" name="label" required placeholder="عقد العمل"></label>
 <label class="wide">مفاهيم البحث المرتبطة (للمفهوم وحده، مفصولة بفواصل)<input class="field mono" name="concepts" dir="ltr" placeholder="labor"></label>
 <div class="wide"><button class="btn pri">إضافة</button></div></form>`)};
document.addEventListener('submit',ev=>{const f=ev.target;
 if(f.id==='fOgEdge'){ev.preventDefault();ev.stopImmediatePropagation();const id=f.dataset.id,c=f.cond.value;
  const body={from:f.from.value,to:f.to.value,type:f.type.value,source:f.law.value||f.article.value?{law:Number(f.law.value),article:Number(f.article.value),clause:f.clause.value}:{rule:f.rule.value},condition:c?(f.neg.checked?'!':'')+c:'',note:f.note.value};
  api('/api/admin/graph/edge'+(id?'/'+id:''),body).then(done(id?'حُفظ التعديل مسودة':'أُضيف السهم مسودة')).catch(x=>err(x.message))}
 if(f.id==='fOgDis'){ev.preventDefault();ev.stopImmediatePropagation();api(`/api/admin/graph/edge/${f.dataset.id}/disable`,{reason:f.reason.value}).then(done('أُوقف السهم')).catch(x=>err(x.message))}
 if(f.id==='fOgNode'){ev.preventDefault();ev.stopImmediatePropagation();const el=n=>f.elements.namedItem(n).value;api('/api/admin/graph/node',{id:el('id'),type:el('type'),label:el('label'),concepts:el('concepts')}).then(done('أُضيفت العقدة')).catch(x=>err(x.message))}
},true);
document.addEventListener('change',e=>{const m={ogType:'type',ogStatus:'status',ogLaw:'law'}[e.target.id];if(m){OG.f[m]=e.target.value;render()}});
let qT;document.addEventListener('input',e=>{if(e.target.id==='ogQ'){clearTimeout(qT);qT=setTimeout(()=>{OG.f.q=e.target.value;render();const q=document.getElementById('ogQ');if(q){q.focus();q.setSelectionRange(q.value.length,q.value.length)}},300)}});
})();
