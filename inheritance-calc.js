/* ── حاسبة الإرث الكاملة (المذهب الحنفي) في صفحة «الحاسبات القانونية» ──
   الحساب كله في inheritance-engine.js؛ هنا الإدخال والعرض فقط. */
(function(){
const IE=window.MQINH;if(!IE||typeof V==='undefined'||!V.calc)return;
const e=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const LS=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(_){return null}},SV=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}};
const ST=Object.assign({estate:'',cur:'شيكل',h:{},bar:[{k:'',n:1,r:'killing'}]},LS('mq_inh')||{});
const save=()=>SV('mq_inh',ST);
const fmt=n=>Number(Math.round(n*100)/100).toLocaleString('en-US',{maximumFractionDigits:2});
const GROUPS=[['الزوجان',['husband','wife']],['الأصول',['father','mother','grandfather','gmM','gmF']],['الفروع',['son','daughter','sonSon','sonDaughter']],['الإخوة',['fullBro','fullSis','patBro','patSis','utBro','utSis']],['العصبات البعيدة',['fullBroSon','patBroSon','fullUncle','patUncle','fullUncleSon','patUncleSon']]];
const MAX=Object.fromEntries(IE.HEIRS.map(h=>[h[0],h[3]]));
const PAL=['#0B1E33','#C9A24A','#3E6A8A','#9C7A2E','#5E7F64','#8A5A44','#6B4B94','#2F7F86','#B5651D','#4F5A6E'];

function inputs(){
 return GROUPS.map(([g,keys])=>`<fieldset class="ih-g"><legend>${g}</legend>${keys.map(k=>`<label class="ih-f"><span>${e(IE.LBL[k])}</span><input type="number" min="0" max="${MAX[k]}" step="1" data-ih="${k}" value="${e(ST.h[k]||'')}" placeholder="0"></label>`).join('')}</fieldset>`).join('')
 +`<fieldset class="ih-g ih-bar"><legend>موانع الإرث</legend><p class="ih-hint">الممنوع لمانع لا يرث ولا يحجب أحداً. أدخله في العدد أعلاه، ثم حدده هنا.</p>${ST.bar.map((b,i)=>`<div class="ih-row"><select class="field" data-ibk="${i}"><option value="">— اختر الوارث —</option>${IE.HEIRS.map(h=>`<option value="${h[0]}" ${b.k===h[0]?'selected':''}>${e(h[1])}</option>`).join('')}</select><input class="field" type="number" min="1" data-ibn="${i}" value="${e(b.n)}" style="width:70px"><select class="field" data-ibr="${i}">${IE.IMPEDIMENTS.map(([v,l])=>`<option value="${v}" ${b.r===v?'selected':''}>${l}</option>`).join('')}</select></div>`).join('')}<button type="button" class="btn sm" data-act="ihAddBar">+ مانع آخر</button></fieldset>`}

function result(){
 const barred={};for(const b of ST.bar)if(b.k&&+b.n>0)barred[b.k]={count:(barred[b.k]?barred[b.k].count:0)+(+b.n),reason:b.r};
 const any=Object.values(ST.h).some(v=>+v>0);if(!any)return `<div class="uc-empty">أدخل عدد كل وارث موجود (اترك الباقي فارغاً).</div>`;
 const est=+String(ST.estate||'').replace(/[,،\s]/g,'')||0,r=IE.solve({estate:est,heirs:ST.h,barred});
 if(!r.ok)return `<div class="uc-bad">⛔ ${e(r.error)}</div>`;
 const bar=r.heirs.filter(h=>h.share.n>0).map((h,i)=>`<div title="${e(h.label)} ${e(h.shareStr)}" style="width:${(h.share.n/h.share.d*100).toFixed(2)}%;background:${PAL[i%PAL.length]}"></div>`).join('');
 const leg=r.heirs.filter(h=>h.share.n>0).map((h,i)=>`<span><i style="background:${PAL[i%PAL.length]}"></i>${e(h.label)} ${(h.share.n/h.share.d*100).toFixed(1)}%</span>`).join('');
 const MODE={awl:'عالت المسألة',radd:'مسألة رد',mushtaraka:'المسألة المشتركة (م180)',none:'لا وارث',normal:''}[r.mode];
 return `<div class="ih-head"><b>توزيع التركة${est?` (${fmt(est)} ${e(ST.cur)})`:''}</b>${MODE?`<span class="ih-mode">${MODE}</span>`:''}</div>
  <div class="ih-bar-v">${bar}</div><div class="ih-leg">${leg}</div>
  <table class="cl-tbl ih-tbl"><thead><tr><th>الوارث</th><th>العدد</th><th>السهم</th><th>للفرد</th>${est?'<th>المبلغ</th><th>للفرد</th>':''}<th>الأساس</th></tr></thead><tbody>
  ${r.heirs.map(h=>`<tr><td><b>${e(h.label)}</b></td><td class="num">${h.count}</td><td class="num" dir="ltr">${e(h.shareStr)}</td><td class="num" dir="ltr">${e(h.eachStr)}</td>${est?`<td class="num">${fmt(h.amount)}</td><td class="num">${fmt(h.eachAmount)}</td>`:''}<td class="ih-basis">${e(h.basis)}</td></tr>`).join('')}
  </tbody><tfoot><tr><td>المجموع</td><td></td><td class="num" dir="ltr">${e(r.total)}</td><td></td>${est?`<td class="num">${fmt(r.heirs.reduce((s,h)=>s+h.amount,0))}</td><td></td>`:''}<td></td></tr></tfoot></table>
  ${r.excluded.length?`<div class="ih-ex"><b>محجوبون:</b> ${r.excluded.map(x=>`${e(x.label)}${x.count>1?' ('+x.count+')':''} — بـ${e(x.by)}`).join(' · ')}</div>`:''}
  ${r.barred.length?`<div class="ih-ex"><b>ممنوعون من الإرث:</b> ${r.barred.map(x=>`${e(x.label)} (${x.count}) — ${e(x.reason)}`).join(' · ')}</div>`:''}
  ${r.warnings.map(w=>`<div class="uc-warn">⚠ ${e(w)}</div>`).join('')}${r.notes.map(n=>`<div class="cl-note">${e(n)}</div>`).join('')}`}

function panel(){return `<section class="panel uc-panel ih-panel" id="ihPanel"><div class="bd">
 <div class="uc-head"><div><h2>🕌 حاسبة الإرث — المذهب الحنفي <i class="uc-tag" style="font-size:12px;vertical-align:middle">⏳ قيد المراجعة — تجربة المستشار على مسائل حقيقية</i></h2><p class="m">وفق جدولي الفروض والعصبة والحجب المعتمدين (2026-11-07)، ونصوص المواد 180–183 من قانون الأحوال الشخصية لسنة 1976. الحساب بكسور دقيقة.</p></div>
  <div class="ih-est"><label>صافي التركة <input class="field" id="ihEst" inputmode="decimal" value="${e(ST.estate)}" placeholder="بعد الديون والوصايا والوصية الواجبة"></label><select class="field" id="ihCur">${['شيكل','دينار','دولار'].map(c=>`<option ${c===ST.cur?'selected':''}>${c}</option>`).join('')}</select></div></div>
 <div class="ih-grid"><div class="ih-in">${inputs()}</div><div id="ihOut">${result()}</div></div>
 <div class="ai-warn">حدود الحاسبة: العصبات حتى أبناء الأعمام (الجهات الأربع)، جدة واحدة من كل جهة، درجة واحدة من أولاد الابن، ولا توريث لذوي الأرحام. تُخرج الديون والوصايا والوصية الواجبة (م182) قبل القسمة.</div></div></section>`}

const out=()=>{const o=document.getElementById('ihOut');if(o)o.innerHTML=result()};
const repaint=()=>{const p=document.getElementById('ihPanel');if(p)p.outerHTML=panel()};
document.addEventListener('input',ev=>{const t=ev.target;if(!t.closest||!t.closest('#ihPanel'))return;
 if(t.dataset.ih)ST.h[t.dataset.ih]=t.value;else if(t.id==='ihEst')ST.estate=t.value;else if(t.dataset.ibn!=null)ST.bar[+t.dataset.ibn].n=t.value;else return;save();out()});
document.addEventListener('change',ev=>{const t=ev.target;if(!t.closest||!t.closest('#ihPanel'))return;
 if(t.id==='ihCur')ST.cur=t.value;else if(t.dataset.ibk!=null)ST.bar[+t.dataset.ibk].k=t.value;else if(t.dataset.ibr!=null)ST.bar[+t.dataset.ibr].r=t.value;else return;save();out()});
if(typeof A!=='undefined')A.ihAddBar=()=>{ST.bar.push({k:'',n:1,r:'killing'});save();repaint()};
{const v0=V.calc;V.calc=function(){return v0.apply(this,arguments)+panel()}}
const css=document.createElement('style');css.textContent=`
.ih-panel h2{margin:0;font-size:21px;color:#0B1E33}.ih-est{display:flex;gap:8px;align-items:flex-end}.ih-est label{display:flex;flex-direction:column;gap:4px;font-weight:800;font-size:13.5px}.ih-est input{min-width:240px}.ih-est select{width:auto}
.ih-grid{display:grid;grid-template-columns:minmax(0,.85fr) minmax(0,1.35fr);gap:18px;align-items:start;margin-top:12px}
.ih-g{border:1px solid rgba(201,162,74,.5);border-radius:12px;padding:6px 12px 10px;margin:0 0 10px;display:grid;grid-template-columns:1fr 1fr;gap:6px 12px}.ih-g legend{font-weight:900;color:#8A6A1F;padding:0 6px}
.ih-f{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:13.5px;font-weight:700}.ih-f input{width:64px;padding:5px 6px;border:1.5px solid #E2D6B8;border-radius:8px;text-align:center;font:inherit;font-weight:800;background:#FFFDF6}
.ih-bar{grid-template-columns:1fr}.ih-row{display:flex;gap:6px}.ih-row select{flex:1}.ih-hint{margin:0;font-size:12px;color:#8a5a00;font-weight:700}
.ih-head{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:15px;color:#0B1E33}.ih-mode{font-size:12px;font-weight:800;color:#3b2a00;background:#F3C76A;border-radius:9px;padding:2px 10px}
.ih-bar-v{display:flex;height:16px;border-radius:8px;overflow:hidden;margin:8px 0 5px}.ih-leg{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:11.5px;color:#4F5A6E;margin-bottom:8px}.ih-leg i{display:inline-block;width:9px;height:9px;border-radius:2px;margin-inline-end:4px}
.ih-tbl th{font-size:12.5px;color:#6b6252;text-align:start;border-bottom:2px solid #C9A24A;padding:6px}.ih-tbl .num{text-align:left;font-variant-numeric:tabular-nums;font-weight:800;white-space:nowrap}.ih-basis{font-size:12px;color:#4F5A6E;line-height:1.6}
.ih-tbl tfoot td{font-weight:900;border-top:2px solid #C9A24A}.ih-ex{margin-top:8px;font-size:13px;padding:8px 12px;border-radius:10px;background:#F6F2E8;line-height:1.8}
@media(max-width:900px){.ih-grid{grid-template-columns:1fr}.ih-g{grid-template-columns:1fr}}`;document.head.appendChild(css);
})();
