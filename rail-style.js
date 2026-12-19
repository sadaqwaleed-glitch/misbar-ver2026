/* ── مسطرة الأدوات الجانبية على الهوية البصرية المعتمدة (2026-11-13) ──
   القائمة الموسّعة: خلفية كحلية متدرجة، أيقونة خطية بجانب الاسم، والصفحة الحالية زر ذهبي بنص كحلي.
   وضع التركيز (داخل ملف القضية): بدل الرموز التعبيرية الصغيرة تظهر الأيقونة الخطية نفسها وتحتها اسم القسم،
   فتبقى المسطرة ضيقة ويُعرف كل زر دون مرور الفأرة. ملف أنماط فقط، يُحمَّل بعد case-dash.js فيغلب قواعده. */
(function(){if(typeof document==='undefined')return;
const st=document.createElement('style');st.id='mqRail';st.textContent=`
body:has(#nav) .rail{--mq-grad-rail:linear-gradient(180deg,#0F2840 0%,#132F4B 50%,#1C3B5E 100%);background:#132F4B;background:var(--mq-grad-rail)!important;box-shadow:-6px 0 22px rgba(29,42,60,.18)!important}
body:has(#nav) .rail .nav button,body:has(#nav) .rail .nav-foot button{border-radius:12px!important;color:#F9F7F5!important;border:1px solid transparent!important}
body:has(#nav) .rail .nav button .nico,body:has(#nav) .rail .nav-foot button .nico{color:var(--mq-gold-light)!important}
body:has(#nav) .rail .nav button:hover,body:has(#nav) .rail .nav-foot button:hover{background:rgba(235,216,175,.10)!important}
body:has(#nav) .rail .nav button.on,body:has(#nav) .rail .nav-foot button.on{background:var(--mq-grad-gold)!important;color:var(--mq-navy)!important;font-weight:800!important;border-color:var(--mq-gold-soft)!important;box-shadow:0 4px 12px rgba(0,0,0,.28),inset 0 1px 0 rgba(255,255,255,.35)!important}
body:has(#nav) .rail .nav button.on .nico,body:has(#nav) .rail .nav-foot button.on .nico{color:var(--mq-navy)!important}
body:has(#nav) .rail .nav button:focus-visible{outline:2px solid var(--mq-gold-soft)!important;outline-offset:2px}
body.cd-collapsed .app{grid-template-columns:92px minmax(0,1fr)!important}
body.cd-collapsed .rail{padding-inline:8px!important}
body.cd-collapsed .rail .nav{gap:4px!important}
body.cd-collapsed .rail .nav button{font-size:10.5px!important;font-weight:600!important;line-height:1.25!important;flex-direction:column!important;justify-content:center!important;align-items:center!important;gap:4px!important;padding:8px 4px!important;text-align:center!important;white-space:normal!important;overflow:hidden!important;word-break:break-word}
body.cd-collapsed .rail .nav button::before{content:none!important;display:none!important}
body.cd-collapsed .rail .nav button .nico{display:flex!important;margin:0!important}
body.cd-collapsed .rail .nav button .nico svg{width:22px!important;height:22px!important}
body.cd-collapsed .rail .nav button.on{background:var(--mq-grad-gold)!important;color:var(--mq-navy)!important}
body.cd-collapsed .rail .nav-foot button{font-size:0!important;justify-content:center!important;padding:8px 0!important}
body.cd-collapsed .rail .nav-foot button .nico{margin:0!important}
@media(max-width:1024px){body.cd-collapsed .app{grid-template-columns:minmax(0,1fr)!important}}`;
document.head.appendChild(st)})();
