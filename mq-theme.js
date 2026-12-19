/* ── نظام التصميم المعتمد (لوحة «نظام التصميم» 2026-11-13) ──
   1) ألوان واحدة لكل التطبيق في متغيرات --mq-* (تحل محل الدليل السابق، فتتبعها كل الوحدات التي تقرأ هذه المتغيرات).
   2) أنماط موحدة: الزر الأساسي ذهبي، الثانوي أبيض بحد كحلي، المعطّل رمادي، الأزرار المجمعة والوسوم وحقول الإدخال.
   يُحمَّل آخر الصفحة فيغلب ما قبله. الوضع الليلي (html.night) لا يُمس. */
(function(){
'use strict';
const TOKENS={navy:'#0F2A44',navy2:'#1E3E62',gold:'#C9A66B',goldLight:'#E8D3A7',cream:'#FAF7F0',panel:'#E9EEF5',panel2:'#D8E1EC',ok:'#1E8E4E',bad:'#C0392B'};
if(typeof module!=='undefined'&&module.exports)module.exports={TOKENS};
if(typeof document==='undefined')return;
const T=TOKENS,N='html:not(.night) body:has(#nav)';
const st=document.createElement('style');st.id='mqTheme';st.textContent=`
:root{--mq-bg:${T.cream};--mq-bg2:#F7F4EC;--mq-beige:#EFE9DD;--mq-card:#FFFFFF;--mq-ink:#16253A;--mq-navy:${T.navy};--mq-navy2:${T.navy2};--mq-slate:#5A6B80;
--mq-gold:${T.gold};--mq-gold-btn:${T.gold};--mq-gold-dark:#8E6B2E;--mq-gold-light:${T.goldLight};--mq-gold-soft:#F3E7CC;--mq-gold-beige:#E3D3B3;
--mq-ok:${T.ok};--mq-ok-bg:#DDF1E4;--mq-warn:#D9473A;--mq-warn-bg:#FDE3E0;--mq-info:${T.navy2};--mq-info-bg:${T.panel};--mq-panel:${T.panel2};
--mq-grad-primary:linear-gradient(135deg,${T.navy} 0%,${T.navy2} 100%);--mq-grad-gold:linear-gradient(135deg,${T.gold} 0%,${T.goldLight} 100%);
--mq-grad-gold-hover:linear-gradient(135deg,#B8924F 0%,#DCC08A 100%);--mq-grad-cream:linear-gradient(180deg,${T.cream} 0%,#FFFFFF 100%);--mq-grad-panel:linear-gradient(180deg,${T.panel} 0%,${T.panel2} 100%)}
/* الأزرار: الثانوي (الافتراضي) — لا يُمس داخل الرؤوس الداكنة */
${N} .btn:not(.cb-bar .btn):not(.bag-head .btn):not(.wa-btn):not(.pri):not(.link){background:#fff;color:var(--mq-navy);border:1.5px solid rgba(15,42,68,.28);border-radius:10px;font-weight:700;transition:background .15s,border-color .15s,box-shadow .15s}
${N} .btn:not(.cb-bar .btn):not(.bag-head .btn):not(.wa-btn):not(.pri):not(.link):hover{background:${T.panel};border-color:var(--mq-navy)}
/* الأساسي: ذهبي متدرج بنص كحلي */
${N} .btn.pri,${N} .cd-primary{background:var(--mq-grad-gold)!important;color:var(--mq-navy)!important;border:1px solid ${T.gold}!important;border-radius:10px;font-weight:800;box-shadow:0 3px 10px rgba(201,166,107,.35)}
${N} .btn.pri:hover,${N} .cd-primary:hover{background:var(--mq-grad-gold-hover)!important}
/* المعطّل */
${N} .btn:disabled,${N} .btn[aria-disabled="true"]{background:#EEF0F3!important;color:#A0A7B2!important;border-color:#E2E5EA!important;box-shadow:none!important;cursor:not-allowed}
${N} .btn:focus-visible,${N} .chip:focus-visible{outline:2px solid ${T.gold};outline-offset:2px}
/* الأزرار المجمعة والمرشحات */
${N} .chip{background:#fff;color:var(--mq-navy);border:1px solid ${T.panel2};border-radius:10px;font-weight:600}
${N} .chip:hover{background:${T.panel}}
${N} .chip.on,${N} .chip[aria-selected="true"]{background:var(--mq-grad-primary)!important;color:#fff!important;border-color:${T.navy}!important}
${N} .tabs button.on{background:var(--mq-grad-primary)!important;color:#fff!important;border-color:${T.navy}!important}
/* حقول الإدخال */
${N} .field,${N} input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]):not([type=file]),${N} select,${N} textarea{border:1px solid ${T.panel2};border-radius:10px;background:#fff;color:var(--mq-ink)}
${N} .field:focus,${N} input:focus,${N} select:focus,${N} textarea:focus{border-color:${T.gold}!important;box-shadow:0 0 0 3px rgba(201,166,107,.25)!important;outline:none}
${N} input[type=checkbox],${N} input[type=radio],${N} input[type=range],${N} progress{accent-color:${T.gold}}
/* وسوم الحالة */
${N} .pill{border-radius:999px;font-weight:700}
${N} .pill.ok,${N} .pill.green{background:${T.ok}!important;color:#fff!important}
${N} .pill.warn,${N} .pill.orange{background:#F3E7CC!important;color:#8E6B2E!important}
${N} .pill.bad,${N} .pill.danger{background:#FDE3E0!important;color:${T.bad}!important}
${N} .pill.acc,${N} .pill.mz{background:${T.panel}!important;color:${T.navy2}!important}`;
document.head.appendChild(st)})();
