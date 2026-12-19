/* ── محرك الحسابات القانونية الشامل (داخل صفحة «الحاسبات القانونية») ──
   قائمة منسدلة بنوع الحساب → حقوله → النتيجة مع المعادلة القانونية ونص المادة، ومربع للتحقق من أي رقم (مثل رقم النموذج).
   المعادلات كلها في legal-formulas.json عبر formula-engine.js؛ لا حساب هنا. */
(function(){
const FM=window.MQFORM;if(!FM||typeof V==='undefined'||!V.calc)return;
const e=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const LS=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(_){return null}},SV=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}};
const UC=Object.assign({id:'lab120_death',vals:{},model:'',cur:'شيكل'},LS('mq_uc')||{});
const save=()=>SV('mq_uc',{id:UC.id,vals:UC.vals,cur:UC.cur});
const dr=t=>/[\u0600-\u06FF]/.test(String(t))?'rtl':'ltr';
const cur=u=>u==='cur'?UC.cur:(u||'');

function form(f){
 return (f.inputs||[]).map(p=>{const v=UC.vals[f.id+'.'+p.k];const val=v==null?'':v;
  const lab=`<span class="uc-l">${e(p.label)}${p.req?' <span class="uc-req">*</span>':''}${p.unit?` <small>(${e(cur(p.unit))})</small>`:''}</span>`;
  const warnDef=p.default_warn&&(val===''||val==null);
  const ctl=p.type==='select'?`<select class="field" data-uk="${p.k}">${p.options.map(([a,b])=>`<option value="${a}" ${String(val===''?p.default:val)===String(a)?'selected':''}>${e(b)}</option>`).join('')}</select>`
   :`<input class="field${warnDef?' uc-def':''}" data-uk="${p.k}" type="number" step="any" inputmode="decimal" ${p.min!=null?`min="${p.min}"`:''} ${p.max!=null?`max="${p.max}"`:''} value="${e(val)}" placeholder="${p.default!=null?e(p.default+' افتراضي'):p.req?'إلزامي':''}">`;
  return `<label class="uc-f">${lab}${ctl}${p.note?`<span class="uc-hint">${e(p.note)}</span>`:''}</label>`}).join('')}

function out(f){
 if(!f)return '';
 if(f.status)return `<div class="uc-plan"><b>${e(f.title)} — ${f.status==='no_formula'?'لا معادلة رقمية في النص':f.status==='external'?'حاسبة مستقلة':'المرحلة التالية'}</b><p>${e(f.needs||'')}</p></div>${f.text?`<div class="uc-law"><div class="uc-law-h"><span class="uc-badge">📜 ${e(FM.cite(f))}</span></div><p>«${e(f.text)}»</p></div>`:''}`;
 const raw={};(f.inputs||[]).forEach(p=>{const v=UC.vals[f.id+'.'+p.k];if(v!=null&&v!=='')raw[p.k]=v});
 const r=FM.compute(f,raw);
 const art=`<div class="uc-law"><div class="uc-law-h"><span class="uc-badge">📜 ${e(FM.cite(f))}</span></div><p>«${e(f.text)}»</p>${f.text_note?`<p class="uc-tn">⚠ ${e(f.text_note)}</p>`:''}${(f.related||[]).map(x=>`<p class="uc-rel"><b>المادة (${e(x.article)}):</b> ${e(x.text)}${x.note?` <i>(${e(x.note)})</i>`:''}</p>`).join('')}</div>`;
 if(!r.ok)return `<div class="uc-empty">${r.missing?'أدخل: '+e(r.missing.join('، ')):e(r.error||'')}</div><div class="uc-formula"><small>المعادلة القانونية</small><b>${e(f.formula)}</b></div>${art}`;
 let chk='';const m=FM.num(UC.model);
 if(m!=null){const v=FM.verify(f,raw,m);chk=v.status==='mismatch'?`<div class="uc-bad">⛔ ${e(v.msg)} <small>(الرقم المُدخل ${FM.fmt(m)}، ${m>v.expected?'بزيادة':'بنقص'} ${FM.fmt(Math.abs(m-v.expected))})</small></div>`:`<div class="uc-ok">✓ الرقم ${FM.fmt(m)} يطابق المعادلة (المادة ${e(f.article)}).</div>`}
 return `<div class="uc-res"><small>${e(r.label)}</small><b>${FM.fmt(r.value)} <span>${e(UC.cur)}</span></b><em dir="${dr(r.show)}">${e(r.show)}</em>${r.usedDefaults.length?'<i class="uc-tag">تقديري — بقيم افتراضية</i>':''}${f.review==='pending'?' <i class="uc-tag">⏳ قيد المراجعة الشرعية — لا يُعتمد</i>':''}</div>
  ${r.warns.map(w=>`<div class="uc-warn">⚠ ${e(w)}</div>`).join('')}
  <div class="uc-formula"><small>المعادلة القانونية</small><b>${e(r.formula)}</b></div>
  <table class="cl-tbl uc-steps"><tbody>${r.steps.map(s=>`<tr><td>${e(s.label)}${s.est?`<div class="cl-est">⚠ ${e(s.est)}</div>`:''}</td><td class="uc-sh"><bdi dir="${dr(s.show)}">${e(s.show)}</bdi></td><td class="num">${e(s.value)}${s.unit?' <small>'+e(s.unit)+'</small>':''}</td></tr>`).join('')}
   <tr class="uc-tot"><td>${e(r.label)}</td><td class="uc-sh"><bdi dir="${dr(r.show)}">${e(r.show)}</bdi></td><td class="num">${FM.fmt(r.value)}</td></tr></tbody></table>
  ${r.notes.map(n=>`<div class="cl-note">${e(n)}</div>`).join('')}
  <div class="uc-verify"><label>تحقّق من رقم (من النموذج أو من لائحة الخصم) <input class="field" id="ucModel" type="text" inputmode="decimal" value="${e(UC.model)}" placeholder="مثال: 700000"></label>${chk}</div>
  ${art}`}

function opts(){const T=FM.types(),A=FM.all();return T.map(([t,lab])=>{const L=A.filter(f=>f.type===t);if(!L.length)return '';
 return `<optgroup label="${e(lab)}">${L.map(f=>`<option value="${f.id}" ${f.id===UC.id?'selected':''} ${f.status==='planned'?'':''}>${e(f.title)}${f.article?' — م'+e(f.article):''}${f.status==='planned'?' (المرحلة التالية)':f.status==='no_formula'?' (لا معادلة في النص)':f.status==='external'?' (حاسبة مستقلة أسفل الصفحة)':f.review==='pending'?' (قيد المراجعة الشرعية)':''}</option>`).join('')}</optgroup>`}).join('')}

function panel(){
 if(!FM.all().length)return `<section class="panel uc-panel" id="ucPanel"><div class="bd"><div class="uc-empty">جارٍ تحميل المعادلات…</div></div></section>`;
 const f=FM.get(UC.id)||FM.active()[0];if(f)UC.id=f.id;const n=FM.active().length,lawsN=new Set(FM.active().map(x=>x.law)).size;
 return `<section class="panel uc-panel" id="ucPanel"><div class="bd">
 <div class="uc-head"><div><h2>⚖️ محرك الحسابات القانونية الشامل</h2><p class="m">${n} معادلة مفعّلة من ${lawsN} تشريعات · كل رقم بمعادلته ونص مادته · المعادلات في legal-formulas.json</p></div>
  <label class="uc-cur">العملة <select class="field" id="ucCur">${['شيكل','دينار','دولار'].map(c=>`<option ${c===UC.cur?'selected':''}>${c}</option>`).join('')}</select></label></div>
 <label class="uc-type">نوع الحساب <select class="field" id="ucType">${opts()}</select></label>
 <div class="uc-grid"><div class="form uc-in" id="ucIn">${f&&!f.status?form(f):''}</div><div class="uc-out" id="ucOut">${out(f)}</div></div>
 <div class="ai-warn">مسودة حسابية للمراجعة؛ ما يظهر «تقديري» أو «تقدير» خاضع للسلطة التقديرية للمحكمة.</div></div></section>`}

const repaintOut=()=>{const o=document.getElementById('ucOut');if(o)o.innerHTML=out(FM.get(UC.id))};
const repaint=()=>{const p=document.getElementById('ucPanel');if(p)p.outerHTML=panel()};
document.addEventListener('input',ev=>{const t=ev.target;if(!t.closest||!t.closest('#ucPanel'))return;
 if(t.dataset.uk){UC.vals[UC.id+'.'+t.dataset.uk]=t.value;t.classList.toggle('uc-def',t.value===''&&t.placeholder.includes('افتراضي'));save();
  const m=document.getElementById('ucModel'),had=document.activeElement===m;repaintOut();if(had){const n=document.getElementById('ucModel');n&&n.focus()}}
 else if(t.id==='ucModel'){UC.model=t.value;repaintOut();const n=document.getElementById('ucModel');if(n){n.focus();try{n.setSelectionRange(n.value.length,n.value.length)}catch(_){}}}});
document.addEventListener('change',ev=>{const t=ev.target;if(!t.closest||!t.closest('#ucPanel'))return;
 if(t.id==='ucType'){UC.id=t.value;UC.model='';save();repaint()}else if(t.id==='ucCur'){UC.cur=t.value;save();repaint()}else if(t.dataset.uk&&t.tagName==='SELECT'){UC.vals[UC.id+'.'+t.dataset.uk]=t.value;save();repaintOut()}});
/* فتح المحرك على معادلة بعينها وقيم معبأة (من مختبر الحجة مثلاً) */
window.MQ_uc=(id,vals,model)=>{if(FM.get(id))UC.id=id;if(vals)for(const[k,v]of Object.entries(vals))if(v!=null&&v!=='')UC.vals[UC.id+'.'+k]=String(v);UC.model=model!=null?String(model):'';save();
 if(typeof A!=='undefined'&&A.nav)A.nav('calc');else if(typeof go==='function')go('calc');setTimeout(()=>{repaint();const p=document.getElementById('ucPanel');p&&p.scrollIntoView({behavior:'smooth',block:'start'})},80)};
{const v0=V.calc;V.calc=function(){return v0.apply(this,arguments)+panel()}}
FM.ready.then(()=>{if(document.getElementById('ucPanel'))repaint()});

const css=document.createElement('style');css.textContent=`
.uc-panel{margin-top:4px;border:1.5px solid rgba(201,162,74,.55)}.uc-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap}
.uc-head h2{margin:0;font-size:21px;color:#0B1E33}.uc-cur{display:flex;gap:8px;align-items:center;font-size:13.5px}.uc-cur select{width:auto}
.uc-type{display:flex;flex-direction:column;gap:6px;margin:12px 0 14px;font-weight:800;color:#0B1E33}.uc-type select{font-size:16px;font-weight:700;padding:10px 12px;border:2px solid #C9A24A;background:#FFFDF6}
.uc-grid{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.3fr);gap:18px;align-items:start}
.uc-in{grid-template-columns:1fr}.uc-f{display:flex;flex-direction:column;gap:5px;font-weight:700;font-size:14px}.uc-f small{font-weight:400;color:#6b6252}
.uc-req{color:#B42318}.uc-hint{font-weight:700;font-size:12px;color:#8a5a00}.uc-def{border:2px solid #E3A33B!important;background:#FFF4E0!important}
.uc-res{border-radius:16px;padding:14px 18px;background:linear-gradient(135deg,#0A1829,#14304F);color:#F3E6C4;margin-bottom:10px}
.uc-res small{display:block;color:#D6DEE8;font-size:13px}.uc-res b{display:block;font-size:31px;color:#F3D58A;margin:3px 0;font-variant-numeric:tabular-nums}.uc-res b span{font-size:15px;color:#E9DDBD}
.uc-res em{display:block;font-style:normal;font-size:12.5px;color:#AFC0D2;text-align:right;unicode-bidi:isolate}.uc-l{display:block}.uc-tag{display:inline-block;margin-top:6px;font-style:normal;font-size:12px;font-weight:800;color:#3b2a00;background:#F3C76A;border-radius:9px;padding:1px 9px}
.uc-formula{border:1.5px dashed #C9A24A;border-radius:12px;padding:9px 12px;background:#FFFCF3;margin:8px 0}.uc-formula small{display:block;font-size:12px;color:#8A6A1F;font-weight:800}.uc-formula b{font-size:14.5px;color:#0B1E33}
.uc-steps td{font-size:13.5px}.uc-steps .uc-sh{font-family:ui-monospace,Consolas,monospace;font-size:12.5px;color:#5b5b5b;white-space:nowrap}.uc-steps .num{text-align:left;font-weight:800;white-space:nowrap;font-variant-numeric:tabular-nums}
.uc-steps .uc-sh bdi[dir=rtl]{font-family:inherit;font-size:13px}.uc-steps .uc-tot td{font-weight:900;border-top:2px solid #C9A24A;color:#0B1E33}
.uc-warn{margin:6px 0;padding:8px 12px;border-radius:10px;background:#FFF4E0;border:1.5px solid #E8B964;color:#8a5a00;font-weight:800;font-size:13px}
.uc-bad{margin-top:8px;padding:9px 12px;border-radius:10px;background:#FDECEC;border:1.5px solid #B42318;color:#B42318;font-weight:800;font-size:13.5px;line-height:1.7}.uc-bad small{font-weight:600}
.uc-ok{margin-top:8px;padding:8px 12px;border-radius:10px;background:#EEF7F0;border:1.5px solid #2E7D4F;color:#2E7D4F;font-weight:800;font-size:13.5px}
.uc-verify{margin-top:12px;padding:10px 12px;border-radius:12px;background:#F6F2E8}.uc-verify label{display:flex;flex-direction:column;gap:5px;font-weight:800;font-size:13.5px;color:#0B1E33}
.uc-law{margin-top:12px;padding:10px 14px;border-radius:12px;border-inline-start:4px solid #C9A24A;background:#FFFCF3;font-size:13.5px;line-height:1.9}.uc-law p{margin:6px 0 0}
.uc-badge{display:inline-block;font-weight:800;font-size:12.5px;color:#0B1E33;background:#F3E3B5;border-radius:9px;padding:2px 10px}.uc-tn{color:#8a5a00;font-size:12.5px;font-weight:700}.uc-rel{font-size:12.5px;color:#4F5A6E}
.uc-empty{padding:16px;border-radius:12px;background:#F6F2E8;color:#4F5A6E;font-weight:700}.uc-plan{padding:14px;border-radius:12px;border:1.5px dashed #9b7fc0;background:#FAF7FD}.uc-plan p{margin:6px 0 0;color:#4F5A6E}
@media(max-width:860px){.uc-grid{grid-template-columns:1fr}}`;document.head.appendChild(css);
})();
