/* ── ترتيب نافذتَي «فتح ملف قضية» و«استقبال موكل جديد» (2026-11-13) ──
   الحقول نفسها بمعرّفاتها وما يُحفظ منها، لكن في أقسام بعناوين وعمودين متساويين وزر حفظ ثابت أسفل النافذة.
   يُنقل كل حقل (label) كما هو داخل النموذج، فلا تتأثر الوحدات التي تقرأ الحقول أو تضيف إليها.
   يعمل بمراقب DOM فوري: يُستدعى بعد أن تنتهي كل الوحدات من بناء النافذة وقبل أن تُرسم. */
(function(){
'use strict';
/* ترتيب الأقسام — يُختبر في node */
const CASE={parties:['ncC','ncN','ncPh','ncR','ncCap','ncO'],suit:['ncS','ncT','ncCt','ncNo','ncV','ncF','ncCat'],ins:['ncPol','ncClm','ncAcc']};
const CLIENT={id:['cN','cT','cId'],contact:['cPh','cWa','cEm','cCity','cAd','cCh','cSrc'],fees:['cFee','cCur','cPaid'],matter:['cM','cO']};
const isIns=t=>/تأمين/.test(String(t||''));
if(typeof module!=='undefined'&&module.exports)module.exports={CASE,CLIENT,isIns};
if(typeof document==='undefined')return;
const H=t=>{const h=document.createElement('h3');h.className='wide fl-h';h.textContent=t;return h};
const lab=(f,id)=>{const el=f.querySelector('#'+id);if(!el)return null;let n=el;while(n.parentNode&&n.parentNode!==f)n=n.parentNode;return n.parentNode===f?n:null};
const pick=(f,ids)=>[...new Set(ids.map(id=>lab(f,id)).filter(Boolean))];
const put=(f,anchor,title,items)=>{if(!items.length)return;f.insertBefore(H(title),anchor);items.forEach(x=>f.insertBefore(x,anchor))};
const box=(cls)=>{const d=document.createElement('div');d.className='fl-box '+(cls||'');return d};
const star=l=>{if(!l||l.querySelector('.rq'))return;const t=l.firstChild;if(!t||t.nodeType!==3)return;const s=document.createElement('span');s.className='rq';s.textContent='*';s.setAttribute('aria-hidden','true');l.insertBefore(s,t.nextSibling);l.insertBefore(document.createTextNode(' '),s)};
const retitle=(l,txt)=>{if(l&&l.firstChild&&l.firstChild.nodeType===3)l.firstChild.nodeValue=txt};
function caseForm(f){
 const btn=f.querySelector(':scope>button.btn.pri')||f.lastElementChild,note=f.querySelector(':scope>.note.wide')||btn;if(!btn)return;
 retitle(lab(f,'ncR'),'صفة الموكل في الدعوى ');retitle(lab(f,'ncCap'),'مركزه في العلاقة (دائن، مدين…) ');
 put(f,note,'الأطراف',pick(f,CASE.parties));
 const after=note===btn?btn:note.nextSibling||btn;
 put(f,after,'الدعوى',pick(f,CASE.suit));
 const ins=pick(f,CASE.ins);
 if(ins.length){const b=box('fl-ins');b.appendChild(H('بيانات التأمين'));ins.forEach(x=>b.appendChild(x));f.insertBefore(b,after);
  const cat=f.querySelector('#ncCat'),upd=()=>{const o=cat&&cat.options&&cat.options[cat.selectedIndex];b.hidden=!(isIns(o&&o.text)||ins.some(x=>{const i=x.querySelector('input');return i&&i.value}))};
  f.addEventListener('change',upd);upd()}
 [...f.querySelectorAll('[required]')].forEach(i=>star(lab(f,i.id)));star(lab(f,'ncR'));
 if(note!==btn)note.classList.add('fl-hint')}
function clientForm(f){
 const m=lab(f,'cM');if(!m)return;
 put(f,m,'الهوية',pick(f,CLIENT.id));
 put(f,m,'التواصل',pick(f,CLIENT.contact));
 const fees=pick(f,CLIENT.fees);
 if(fees.length){const d=document.createElement('details');d.className='wide fl-fold';d.innerHTML='<summary>الأتعاب <small>(اختياري)</small></summary>';const b=box();fees.forEach(x=>b.appendChild(x));d.appendChild(b);f.insertBefore(d,m);
  f.addEventListener('invalid',()=>{d.open=true},true)}
 f.insertBefore(H('موضوع النزاع وفحص التضارب'),m)}
function run(){for(const [id,fn] of [['fCase',caseForm],['fClient',clientForm]]){const f=document.getElementById(id);if(!f||f.dataset.fl)continue;f.dataset.fl='1';try{fn(f)}catch(x){console.warn('form-layout',x)}}}
new MutationObserver(run).observe(document.body,{childList:true,subtree:true});
const st=document.createElement('style');st.textContent=`
#fCase[data-fl],#fClient[data-fl]{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 14px;align-items:start}
#fCase[data-fl] .field,#fClient[data-fl] .field{width:100%;box-sizing:border-box;min-width:0}
#fCase[data-fl] label,#fClient[data-fl] label{min-width:0}
.fl-h{grid-column:1/-1;display:flex;align-items:center;gap:8px;margin:10px 0 0;padding:0 0 6px;font-size:14.5px;font-weight:800;color:var(--mq-navy,#1D2A3C);border-bottom:2px solid var(--mq-gold-soft,#EBD8AF)}
.fl-h::before{content:'';flex:none;width:8px;height:8px;border-radius:50%;background:var(--mq-gold,#B98937)}
.fl-h:first-child{margin-top:0}
.fl-box{grid-column:1/-1;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 14px;align-items:start}.fl-box[hidden]{display:none}
.fl-fold{border:1px solid var(--mq-gold-beige,#E6CEA9);border-radius:10px;padding:8px 12px;background:var(--mq-bg2,#F9F7F5)}
.fl-fold>summary{cursor:pointer;font-size:14.5px;font-weight:800;color:var(--mq-navy,#1D2A3C);list-style:none;display:flex;align-items:center;gap:8px}.fl-fold>summary::-webkit-details-marker{display:none}
.fl-fold>summary::before{content:'+';width:14px;text-align:center}.fl-fold[open]>summary::before{content:'×'}.fl-fold[open]>summary{margin-bottom:10px}.fl-fold>summary small{font-weight:400;color:var(--mq-slate,#6184A6)}
#fCase[data-fl] .rq,#fClient[data-fl] .rq{color:#B42318;font-weight:700}
.fl-hint{margin:0;font-size:12.5px}
#fCase[data-fl]>button.btn.pri,#fClient[data-fl]>button.btn.pri{grid-column:1/-1;position:sticky;bottom:0;z-index:3;padding:12px;font-size:15px;margin-top:6px;box-shadow:0 0 0 8px var(--surface,#fff),0 -10px 18px rgba(37,50,67,.12)}
@media(max-width:560px){#fCase[data-fl],#fClient[data-fl],.fl-box{grid-template-columns:minmax(0,1fr)}}`;
document.head.appendChild(st);
})();
