/* ── شريط القضية الثابت (2026-11-13): شارة صفة الموكل بوضوح + إجراءات سريعة في كل تبويبات القضية ──
   كان تعديل بيانات القضية مطوياً في «⚙ أدوات»، وتعديل الموكل في شاشة الاستقبال، ورفع المستندات في تبويب البينات وحده؛
   وظهر حياً أن صفة الموكل الخاطئة لا تُرى فتُصاغ الورقة لمصلحة الخصم. الشريط يظهر أعلى ملف القضية (ومنه الصياغة) ويبقى عند التمرير. */
(function(){
'use strict';
/* الصفة: نص واضح بأل التعريف وجهة (صاحب الحق / الدفاع) تحدد اللون */
const nz=s=>String(s||'').replace(/[ًٌٍَُِّْـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').trim();
function roleView(role){const r=nz(role);if(!r)return{label:'',side:''};
 const L=[[/مستانف\s*(ضد|عليه)/,'المستأنف ضده','resp'],[/مستانف/,'المستأنف','claim'],[/مدعي\s*عليه|مدعي\s*عليها/,'المدعى عليه','resp'],[/مشتكي\s*عليه/,'المشتكى عليه','resp'],[/متهم/,'المتهم','resp'],
  [/محكوم\s*(عليه|عليها|عليهم)/,'المحكوم عليه','resp'],[/منفذ\s*ضد/,'المنفذ ضده','resp'],[/(^|\s)(ال)?مدين/,'المدين','resp'],
  [/محكوم\s*(له|لها|لهم)/,'المحكوم له','claim'],[/طالب(ه)?\s*(ال)?تنفيذ/,'طالب التنفيذ','claim'],[/دائن/,'الدائن','claim'],[/مدعي|مدع(\s|$)/,'المدعي','claim'],[/مشتكي|مشتك(\s|$)/,'المشتكي','claim']];
 for(const [re,label,side] of L)if(re.test(r))return{label,side};return{label:String(role).trim(),side:''}}
if(typeof module!=='undefined'&&module.exports)module.exports={roleView};
if(typeof window==='undefined'||typeof A==='undefined'||typeof K==='undefined'||typeof V==='undefined'||typeof V.case!=='function')return;
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const canW=()=>!(window.MQ&&MQ.user&&(MQ.readOnly||!['admin','lawyer'].includes(MQ.user.role)));
function bar(k){const rv=roleView(k.role),c=(typeof C==='function'&&C(k.client))||{},o=(typeof O==='function'&&(k.opps||[]).length?O(k.opps[0]):null)||{},w=canW();
 const opp=rv.side==='claim'?'resp':rv.side==='resp'?'claim':'';
 const badge=rv.label?`<button type="button" class="cb-role cb-${rv.side||'na'}" data-act="cbRole" data-v="${e(k.id)}" title="تغيير صفة الموكل"><small>موكلنا</small><b>${e(rv.label)}</b></button>`
  :`<button type="button" class="cb-role cb-none" data-act="cbRole" data-v="${e(k.id)}"><small>تنبيه</small><b>صفة الموكل غير محددة</b></button>`;
 const ct=(typeof CT==='function'&&k.court&&CT(k.court))||{},meta=[k.no&&k.no!=='قيد التسجيل'?'رقم '+k.no:'قيد التسجيل',ct.name,k.type,k.opened&&typeof dmy==='function'?'فُتحت '+dmy(k.opened):''].filter(Boolean).join(' · ');
 const parties=`<div class="cb-mid">${k.subject?`<div class="cb-subj">${e(k.subject)}${k.status?` <span class="cb-status">${e(k.status)}</span>`:''}</div>`:''}<div class="cb-parties"><span class="cb-p cb-${rv.side||'na'}">${e(c.name||'الموكل')}${rv.label?' <i>('+e(rv.label)+')</i>':''}</span><span class="cb-vs">ضد</span><span class="cb-p cb-${opp||'na'}">${e(o.name||'[الخصم غير محدد]')}</span></div><div class="cb-meta">${e(meta)}</div></div>`;
 const acts=w?`<div class="cb-acts"><button type="button" class="btn sm" data-act="csEditCase" data-v="${e(k.id)}"><svg class="cb-ic" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8M8 13h8M8 17h5"/></svg> بيانات القضية</button>${c.id?`<button type="button" class="btn sm" data-act="editClient" data-v="${e(c.id)}"><svg class="cb-ic" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4.5-6 8-6s7 2 8 6"/></svg> الموكل</button>`:''}<label class="btn sm cb-up"><svg class="cb-ic" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5M5 20h14"/></svg> رفع مستند<input type="file" class="cb-upin" data-k="${e(k.id)}" accept="image/*,.pdf,.docx,.doc,.txt,.xlsx" multiple hidden></label><button type="button" class="btn sm" data-act="tlOpen" data-v="${e(k.id)}"><svg class="cb-ic" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg> الخط الزمني</button>${window.MQ_REPORTS_ON&&typeof A.hubReports==='function'?`<button type="button" class="btn sm" data-act="hubReports" data-v="${e(k.id)}" title="تقارير القضية: مسودات للمراجعة والاعتماد"><svg class="cb-ic" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h9l3 3v15H6z"/><path d="M9 11h6M9 15h6M9 7h3"/></svg> مركز التقارير</button>`:''}<button type="button" class="btn sm cb-k" data-act="cmdOpen" title="بحث وتنقل سريع من أي شاشة"><svg class="cb-ic" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg> بحث سريع <kbd dir="ltr">Ctrl+Shift+K</kbd></button></div>`:'';
 return `<div class="cb-bar" data-k="${e(k.id)}">${badge}${parties}${acts}</div>`}
/* يُلفّ بعد case-layout.js فيظهر في صفحة القضية وفي حقيبة الموكل (MQ_caseInBag يستدعي V.case) */
const v0=V.case;
V.case=function(){const html=v0.apply(this,arguments);const k=typeof S!=='undefined'&&S.caseId?K(S.caseId):null;if(!k||/class="cb-bar"/.test(html))return html;return bar(k)+(typeof window.MQ_caseNext==='function'?MQ_caseNext(k):'')+html};
/* الشارة تفتح نافذة بيانات القضية وتضع المؤشر على صفة الموكل */
A.cbRole=id=>{if(!canW())return toast('ليس لديك صلاحية التعديل');if(typeof A.csEditCase!=='function')return;A.csEditCase(id);const r=document.getElementById('ceR');if(r){r.focus();r.scrollIntoView({block:'center'})}};
document.addEventListener('change',ev=>{const t=ev.target;if(t&&t.classList&&t.classList.contains('cb-upin')&&typeof A.caseDocPick==='function')A.caseDocPick(t.getAttribute('data-k'),t)});
const st=document.createElement('style');st.textContent=`
/* الدليل اللوني المعتمد — شاشة الموكلين والقضايا: لا لون من خارجه؛ ألوان الحالات للحالات فقط */
:root{--mq-bg:#F8F2EC;--mq-bg2:#F9F7F5;--mq-beige:#EFE9E0;--mq-card:#FFFFFF;--mq-ink:#253243;--mq-navy:#1D2A3C;--mq-navy2:#2E3B4D;--mq-slate:#6184A6;--mq-gold:#B98937;--mq-gold-btn:#C4953B;--mq-gold-dark:#AE7D22;--mq-gold-light:#C9A676;--mq-gold-soft:#EBD8AF;--mq-gold-beige:#E6CEA9;--mq-ok:#1A8435;--mq-ok-bg:#D7EADA;--mq-warn:#E67548;--mq-warn-bg:#FCDCD5;--mq-info:#6184A6;--mq-info-bg:#E5EAEF}
.cb-bar{position:sticky;top:0;z-index:30;display:flex;flex-wrap:wrap;align-items:center;gap:10px 16px;padding:10px 14px;margin:0 0 12px;background:var(--mq-card);border:1px solid var(--mq-gold-beige);border-radius:12px;box-shadow:0 4px 14px rgba(37,50,67,.08);color:var(--mq-ink)}
.cb-role{display:flex;flex-direction:column;align-items:flex-start;gap:0;padding:6px 14px;border-radius:10px;border:2px solid;cursor:pointer;font:inherit;line-height:1.25;color:var(--mq-ink)}
.cb-role small{font-size:11.5px;opacity:.85}.cb-role b{font-size:19px;font-weight:800}
.cb-role.cb-claim{background:var(--mq-gold-soft);border-color:var(--mq-gold)}.cb-role.cb-resp{background:var(--mq-info-bg);border-color:var(--mq-slate)}
.cb-role.cb-na{background:var(--mq-bg2);border-color:var(--mq-gold-beige)}.cb-role.cb-none{background:var(--mq-warn-bg);border-color:var(--mq-warn)}
.cb-mid{display:flex;flex-direction:column;gap:4px;flex:1 1 260px;min-width:0}
.cb-parties{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-size:14.5px;min-width:0}
.cb-p{padding:2px 10px;border-radius:999px;border:1px solid var(--mq-gold-beige);background:var(--mq-card);color:var(--mq-ink);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cb-p i{font-style:normal;opacity:.85}
.cb-p.cb-claim{border-color:var(--mq-gold)}.cb-p.cb-resp{border-color:var(--mq-slate)}
/* إعادة ترتيب الشاشة: عنوان القضية في الشريط مرة واحدة، فيُخفى العنوان المكرر تحته، وتُخفى قائمة النواقص المكررة حين يظهر مركز العمل التالي، ويُضغط شريط المراحل */
.cb-subj{font-size:21px;font-weight:800;line-height:1.4;color:#fff;display:flex;flex-wrap:wrap;align-items:center;gap:10px}
.cb-status{font-size:12.5px;font-weight:700;border-radius:999px;padding:2px 12px;background:var(--mq-ok-bg,#D7EADA);color:var(--mq-ok,#1A8435)}.cb-status::before{content:'● ';font-size:9px;vertical-align:middle}
/* رأس القضية شريط كحلي بحد ذهبي (التصميم المعتمد 2026-11-13) */
.cb-bar.cb-bar{background:linear-gradient(135deg,var(--mq-navy,#1D2A3C),var(--mq-navy2,#2E3B4D));color:#fff;border-color:var(--mq-gold,#B98937);padding:14px 18px;border-radius:14px;box-shadow:0 8px 22px rgba(29,42,60,.22)}
.cb-bar .cb-meta{color:var(--mq-gold-soft,#EBD8AF)}.cb-bar .cb-vs{color:var(--mq-gold-light,#C9A676)}
.cb-bar .cb-acts .btn{background:rgba(255,255,255,.08);color:#fff;border:1px solid rgba(235,216,175,.45)}.cb-bar .cb-acts .btn:hover,.cb-bar .cb-acts .btn:focus-visible{background:var(--mq-gold-btn,#C4953B);color:var(--mq-navy,#1D2A3C);border-color:var(--mq-gold-btn,#C4953B)}
body:has(.cb-bar) .cd-st.auto.on{background:linear-gradient(135deg,var(--mq-navy,#1D2A3C),var(--mq-navy2,#2E3B4D));border-color:var(--mq-gold,#B98937);box-shadow:0 8px 20px rgba(29,42,60,.25)}
body:has(.cb-bar) .cd-st.auto.on b{color:#fff}body:has(.cb-bar) .cd-st.auto.on small{color:var(--mq-gold-soft,#EBD8AF)}
body:has(.cb-bar) .cd-st.auto.on::after{background:var(--mq-gold-btn,#C4953B);color:var(--mq-navy,#1D2A3C);border-radius:999px;padding:1px 12px;margin-top:4px}
.cb-bar~.head>div:first-child:has(>h1),.cb-bar~* .head>div:first-child:has(>h1){display:none}.cb-bar~.head,.cb-bar~* .head:has(>div>h1){margin:0 0 6px;justify-content:flex-end}
body:has(.cn-card) .li-gaps{display:none}
body:has(.cb-bar) .cd-st{padding:6px 8px 8px}body:has(.cb-bar) .cd-st .cd-ic{width:30px;height:30px;font-size:15px}body:has(.cb-bar) .cd-st b{font-size:13.5px;margin-top:2px}
.cb-ic{vertical-align:-3px}
.cb-vs{font-weight:700;color:var(--mq-slate)}.cb-meta{font-size:12.5px;color:var(--mq-slate)}
.cb-acts{display:flex;flex-wrap:wrap;gap:6px;margin-inline-start:auto}.cb-up{cursor:pointer}
@media (max-width:640px){.cb-bar{position:static}.cb-acts{margin-inline-start:0}}`;
document.head.appendChild(st);
})();
