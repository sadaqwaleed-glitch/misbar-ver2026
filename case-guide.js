/* إرشاد المحامي للخطوة التالية داخل «حقيبة الموكل ← محطات القضايا» (2026-11-28)
   يُبنى لكل قضية من: صفة الموكل في التوكيل (k.role) + نوع المسار (حقوقي/جزائي) + المحطة الحالية + أحداث الواقعة والملف
   (آخر حكم وتاريخه، الشيك، الكاميرات، الأرض والوكالة الدورية، التوقيف…). مسودة استرشادية: كل ميعاد بحاجة تحقق من المحامي. */
(function(){
'use strict';
if(!window.MQ_station||!MQ_station.bag)return;
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const LS=id=>{try{return JSON.parse(localStorage.getItem('mq-guide-'+id)||'{}')}catch(e){return{}}};
const SV=(id,o)=>{try{localStorage.setItem('mq-guide-'+id,JSON.stringify(o))}catch(e){}};
const side=k=>/مدعى عليه|مدعى عليها|مشتكى عليه|مشتكى عليها|متهم|مستأنف ضده|منفذ ضده|مدين/.test(String(k.role||''))?'defense':'claim';
const crim=k=>k.flow==='criminal'||/جزائ/.test(String(k.type||''));
const text=k=>[k.subject,k.facts,k.summary,k.notes,k.study&&k.study.facts,k.intake&&k.intake.facts,k.type].filter(Boolean).join(' ');
const days=(a,b)=>Math.round((new Date(b)-new Date(a))/864e5);
const addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x.toISOString().slice(0,10)};

/* خطوات كل محطة حسب المسار والصفة */
function stepsFor(st,c,cr){
 const C={
  study:cr?(c?['ترقيم الوقائع F1..Fn من رواية الموكل','تأمين البينات القابلة للضياع فوراً (تسجيلات، صور، شهود)','حصر الضرر أو القيمة بالمستندات']:['حضور أي إفادة مع الموكل وعدم الإدلاء قبلها','إثبات خط السير والتواجد','تدقيق مشروعية الضبط والتفتيش'])
           :(c?['ترقيم الوقائع وجمع العقود والسندات الأصلية','فحص التقادم والمهل','تحديد الشهود']:['جمع مستندات الوفاء أو حسن النية','فحص الدفوع الشكلية (اختصاص/تقادم/خصومة)']),
  pending:cr?(c?['تقديم الشكوى لدى الشرطة/النيابة المختصة مكانياً','طلب الكشف والتحريز وتفريغ التسجيلات','الادعاء بالحق المدني تبعاً']:['متابعة الاستدعاء وحضور الاستجواب','طلب إخلاء سبيل بالكفالة عند التوقيف','الدفع ببطلان الإجراءات إن وُجد'])
           :(c?['توجيه إخطار عدلي إن لزم','قيد لائحة الدعوى في المحكمة المختصة ودفع الرسوم','طلب حجز تحفظي أو منع تصرف عند الخشية']:['تقديم اللائحة الجوابية في المدة','إثارة الدفوع الشكلية قبل الموضوع']),
  active:['تقديم قائمة البينات وإبراز الأصول','استدعاء الشهود وإعداد أسئلة الاستجواب',cr?(c?'إبراز المحرزات وتقرير التفريغ':'الاعتراض على البينات غير المشروعة'):'متابعة الجلسات وعدم التغيب','إعداد المرافعة الختامية'],
  judgment:['استلام نسخة الحكم وتحديد تاريخ التبليغ/التفهيم','تقييم الطعن قبل فوات الميعاد',c?'فتح ملف التنفيذ لدى دائرة التنفيذ':'دراسة وقف التنفيذ أو الإشكال التنفيذي'],
  appeal:['متابعة تبادل اللوائح الاستئنافية','تقييم النقض بعد صدور الحكم الاستئنافي'],
  exec:c?['تقديم السند التنفيذي ومتابعة التبليغ','طلبات الحجز على أموال المدين','متابعة التسويات والدفعات']:['دراسة الإشكال التنفيذي وأسبابه','طلب التقسيط أو التسوية'],
  closed:['أرشفة الملف وتسليم الموكل نسخة الأوراق']};
 return C[st]||[];
}

/* إرشادات تُشتق من أحداث الواقعة والملف */
function events(k,st,c,cr){
 const t=text(k),out=[],today=new Date().toISOString().slice(0,10);
 const d=(k.decisions||[]).filter(x=>x.kind!=='interim').slice(-1)[0];
 if(d&&d.date&&(st==='judgment'||st==='active'||st==='appeal')){const lim=cr?15:30,due=d.due||addD(d.date,lim),left=days(today,due);
  out.push({lvl:left<=5?'bad':'warn',t:'صدر حكم بتاريخ '+d.date+' — ميعاد الطعن ('+lim+' يوماً تقديراً) حتى '+due+(left>=0?' · بقي '+left+' يوماً':' · انقضى الميعاد؟ تحقق من تاريخ التبليغ')})}
 if(/كامير|تسجيل(ات)? المراقب/.test(t)&&(st==='study'||st==='pending'))out.push({lvl:'bad',t:c?'الواقعة تذكر كاميرات مراقبة: اطلب حفظ التسجيلات وسحبها فوراً قبل المسح التلقائي.':'الواقعة تذكر كاميرات: اطلب الاطلاع على التسجيل كاملاً وتحقق من سلامة السلسلة وتاريخ الاستخراج.'});
 if(/شيك|شيكات/.test(t))out.push({lvl:'warn',t:c?'شيك: تحقق من ورقة البنك (الإعادة) وقدّمه للتنفيذ كسند تنفيذي؛ راجع تعديل قانون التنفيذ 25/2024.':'شيك: افحص أسباب الإشكال التنفيذي (الوفاء، التزوير، انعدام السبب) ومهلته.'});
 if(/وكالة دورية|غير قابلة للعزل/.test(t))out.push({lvl:'warn',t:'وكالة دورية: تحقق من تسجيلها أو وضع إشارة لدى تسجيل الأراضي؛ وفاة الموكِّل وتصرف الورثة يغيّر المسار.'});
 if(/أرض|ارض|قطعة|حوض|طابو|تسجيل الأراضي/.test(t)&&c&&(st==='study'||st==='pending'))out.push({lvl:'warn',t:'نزاع على عقار: اطلب إشارة دعوى/منع تصرف لدى دائرة تسجيل الأراضي قبل أي بيع لاحق.'});
 if(/توقيف|موقوف|محتجز|اعتقال/.test(t)&&!c)out.push({lvl:'bad',t:'الموكل موقوف: قدّم طلب إخلاء سبيل وراقب مدد التوقيف والتمديد.'});
 if(/فصل|إنهاء خدمة|انهاء خدمة|عامل/.test(t)&&!cr&&(st==='study'||st==='pending'))out.push({lvl:'warn',t:'نزاع عمالي: احسب الحقوق (الإشعار، نهاية الخدمة، الإجازات) وتحقق من التقادم.'});
 if(/ورثة|حصر إرث|حصر ارث|توفي|المرحوم/.test(t))out.push({lvl:'info',t:'وفاة طرف: تأكد من خصومة الورثة وحجة حصر الإرث قبل القيد.'});
 if(!(k.no&&k.no!=='قيد التسجيل')&&st==='pending')out.push({lvl:'info',t:'لا رقم قضية بعد: سجّل الرقم فور القيد لتعمل المهل والتذكيرات.'});
 return out;
}

const LBL={claim:['مسار الإثبات والادعاء','#0F7B5B'],defense:['مسار النفي والدفاع','#2B5C8A']};
function guide(k){
 let st='study';try{st=MQ_station.stationOf(k)}catch(e){}
 const c=side(k)==='claim',cr=crim(k),done=LS(k.id),steps=stepsFor(st,c,cr),ev=events(k,st,c,cr);
 const left=steps.filter((s,i)=>!done[st+':'+i]),next=left[0];
 const [lb,col]=LBL[c?'claim':'defense'];
 const pill=l=>({bad:'#9B2C2C',warn:'#B7791F',info:'#2B5C8A'}[l]);
 return `<div class="cg-box" style="border:1px solid #E4D3A6;border-right:4px solid ${col};border-radius:12px;padding:10px 12px;margin:0 0 10px;background:#FFFDF6">
  <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:6px"><b style="color:#0E2236">🧭 الخطوة التالية للمحامي</b>
   <span style="font-size:11px;padding:1px 8px;border-radius:999px;background:${col};color:#fff">${lb} · صفة الموكل: ${esc(k.role||'غير محددة')}</span>
   <span style="font-size:11px;color:#6b5b3a">${cr?'جزائي':'حقوقي'}</span></div>
  ${next?`<div style="font-size:14px;font-weight:700;margin-bottom:6px">← ${esc(next)}</div>`:'<div style="font-size:13px;color:#0F7B5B;margin-bottom:6px">✓ أُنجزت خطوات هذه المحطة — انتقل للمحطة التالية.</div>'}
  ${ev.map(e=>`<div style="font-size:12.5px;margin:3px 0;padding:4px 8px;border-radius:8px;background:${pill(e.lvl)}14;color:${pill(e.lvl)}">⚠ ${esc(e.t)}</div>`).join('')}
  <div style="margin-top:6px">${steps.map((s,i)=>{const on=!!done[st+':'+i];return `<label style="display:flex;gap:6px;align-items:flex-start;font-size:12.5px;cursor:pointer;margin:2px 0"><input type="checkbox" ${on?'checked':''} data-cg="${esc(k.id)}|${st}:${i}"><span style="${on?'text-decoration:line-through;color:#999':''}">${esc(s)}</span></label>`}).join('')}</div>
  <div style="font-size:10.5px;color:#888;margin-top:4px">إرشاد استرشادي (is_draft) مبني على الوقائع المدّعاة — يتحقق المحامي من المواعيد والنص الساري.</div></div>`;
}
document.addEventListener('change',e=>{const v=e.target&&e.target.getAttribute&&e.target.getAttribute('data-cg');if(!v)return;const [id,key]=v.split('|'),o=LS(id);o[key]=e.target.checked;SV(id,o);
 const box=e.target.closest('.cg-box');const k=(typeof cases!=='undefined'?cases:[]).find(x=>x.id===id);if(box&&k){const t=document.createElement('div');t.innerHTML=guide(k);box.replaceWith(t.firstElementChild)}});

const orig=MQ_station.bag;
MQ_station.bag=function(c,ks){
 const html=orig.call(this,c,ks),M='<section class="panel wf-case st-case">';const parts=html.split(M);if(parts.length<2)return html;
 return parts[0]+parts.slice(1).map((p,i)=>{const k=ks[i];if(!k)return M+p;return M+p.replace('<div class="bd">','<div class="bd">'+guide(k))}).join('');
};
window.MQ_caseGuide={guide,stepsFor,events};
})();
