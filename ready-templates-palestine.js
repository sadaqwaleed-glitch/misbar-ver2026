/* ── نماذج قانونية فلسطينية إضافية ──
   مسودات قابلة للتعبئة من بيانات القضية، وليست نسخاً رسمية معتمدة. يُذكر لكل نموذج أساسه في قانون أصول المحاكمات
   المدنية والتجارية رقم (2) لسنة 2001 لمساعدة المحامي في المراجعة، لا لاعتماد النص دون تدقيق.
   المسودة تُحفظ بنصها في مستندات القضية، ولا تُشارك في بوابة الموكل ما دامت غير معتمدة. */
(function(){
'use strict';
const BASE='قانون أصول المحاكمات المدنية والتجارية رقم (2) لسنة 2001 وتعديلاته';
const D='[تُستكمل الوقائع والبيانات بعد مراجعة الملف]';
const src=id=>''; /* لا روابط لمصادر خارجية في النماذج */
/* روابط مقام أُزيلت بطلب المكتب: لا يُعرض رابط خارجي للأساس القانوني */ const okSrc=()=>false;
const T=(name,category,hint,art,item,fields,body)=>({name,category,hint,status:'draft',basis:BASE+' — المادة '+art,sourceUrl:src(item),fields:fields.map(([k,l])=>[k,l,D]),body});
Object.assign(TPL,{
 t8:T('لائحة جوابية حقوقية','اللوائح والدفوع','إجابة على ادعاءات الخصم مع بيان المستندات',62,493,
  [['facts','الرد التفصيلي على الوقائع'],['defence','الدفوع والأسانيد القانونية'],['documents','المستندات المؤيدة للدفاع'],['requests','الطلبات الختامية']],
  ['لدى {court} الموقرة','لائحة جوابية في الدعوى رقم {no}','','المدعى عليه / المجيب: {client}','وكيله: {lawyer}','المدعي / الطرف الآخر: {opp}','موضوع الدعوى: {subject}','','أولاً: الرد على وقائع لائحة الدعوى','{facts}','','ثانياً: الدفوع القانونية والموضوعية','{defence}','','ثالثاً: المستندات والبينات المؤيدة','{documents}','','رابعاً: الطلبات','{requests}','','يرجى التحقق من الصفة والاختصاص والمهل والمرفقات وعدد النسخ قبل الإيداع.','وكيل المجيب: {lawyer}','التاريخ: {date}']),
 t9:T('لائحة طعن بالنقض','الطعون','أسباب واضحة ومحددة للطعن في الحكم',228,659,
  [['judgmentCourt','المحكمة التي أصدرت الحكم المطعون فيه'],['judgmentDate','تاريخ الحكم'],['judgmentNo','رقم الدعوى التي صدر فيها الحكم'],['grounds','أسباب الطعن المحددة'],['requests','طلبات الطاعن'],['addresses','عمل وعناوين الخصوم والمحامي']],
  ['لدى المحكمة العليا / محكمة النقض الموقرة','لائحة طعن بالنقض','','الطاعن: {client}','وكيله المحامي: {lawyer}','المطعون ضده: {opp}','بيانات العمل والعناوين: {addresses}','','الحكم المطعون فيه: حكم {judgmentCourt}','رقم الدعوى: {judgmentNo}','تاريخ صدوره: {judgmentDate}','','أسباب الطعن بالنقض:','{grounds}','','الطلبات:','{requests}','','تنبيه: تُراجع قابلية الحكم للطعن وشروط الإذن إن انطبقت ومواعيد الطعن وفق النص النافذ قبل الإيداع.','الطاعن بواسطة وكيله: {lawyer}','التاريخ: {date}']),
 t10:T('طلب وقف تنفيذ حكم مطعون فيه بالنقض','الطلبات القضائية','طلب مستقل مرتبط بطعن بالنقض قائم',240,671,
  [['appealNo','رقم الطعن بالنقض'],['judgmentDetails','بيانات الحكم المطلوب وقف تنفيذه'],['harm','الضرر المحدد والبينات المؤيدة'],['relief','الطلب المحدد']],
  ['لدى المحكمة العليا / محكمة النقض الموقرة','طلب وقف تنفيذ حكم مطعون فيه بالنقض','','المستدعي (الطاعن): {client}','وكيله: {lawyer}','المستدعى ضده: {opp}','الطعن بالنقض رقم: {appealNo}','','الحكم المطلوب وقف تنفيذه:','{judgmentDetails}','','الأسباب والضرر المحتمل المدعم بالأدلة:','{harm}','','الطلب:','{relief}','','هذا الطلب لا يوقف التنفيذ تلقائياً؛ الأمر خاضع لقرار المحكمة وكفالة إن قررتها.','وكيل المستدعي: {lawyer}','التاريخ: {date}']),
 t11:T('لائحة إعادة المحاكمة','الطعون','طلب استثنائي يحتاج أسباباً محددة',253,684,
  [['partyData','مهن وعناوين الخصوم'],['judgmentDetails','الحكم وتاريخ صدوره والمحكمة وتاريخ التبليغ'],['reasons','الأسباب القانونية المحددة لإعادة المحاكمة'],['requests','الطلبات']],
  ['لدى المحكمة المختصة التي أصدرت الحكم المطعون فيه','لائحة طلب إعادة المحاكمة','','طالب إعادة المحاكمة: {client}','وكيله: {lawyer}','المستدعى ضده: {opp}','المهن والعناوين: {partyData}','','الحكم محل الطلب:','{judgmentDetails}','','الأسباب المحددة بدقة:','{reasons}','','الطلبات:','{requests}','','تنبيه: يجب مراجعة الحالات الحصرية لقبول إعادة المحاكمة والميعاد والاختصاص وأثر الطلب قبل تقديمه.','وكيل الطالب: {lawyer}','التاريخ: {date}']),
 t12:T('مذكرة دفع شكلي أو بعدم الاختصاص المحلي','اللوائح والدفوع','صياغة الدفع الإجرائي وفق ترتيب تقديمه',91,522,
  [['proceduralIssue','بيان الدفع والوقائع المؤيدة'],['legalGrounds','السند القانوني والتحليل'],['requests','الطلبات']],
  ['لدى {court} الموقرة','مذكرة بدفع إجرائي في الدعوى رقم {no}','','مقدم الدفع: {client} بصفته {role}','وكيله: {lawyer}','الخصم: {opp}','','موضوع الدفع ووقائعه:','{proceduralIssue}','','الأساس القانوني:','{legalGrounds}','','الطلبات:','{requests}','','تنبيه: افحص وجوب إبداء الدفوع الإجرائية معاً وقبل إبداء الطلب أو الدفاع وفق النص النافذ.','وكيل مقدم الدفع: {lawyer}','التاريخ: {date}']),
 t13:T('طلب إدخال أو تدخل شخص ثالث','الطلبات القضائية','إدخال خصم أو التدخل في خصومة قائمة',96,527,
  [['thirdParty','اسم الشخص الثالث وصفته وعنوانه'],['interest','المصلحة أو سبب الإدخال ووقائعه'],['requests','الطلبات والبينات']],
  ['لدى {court} الموقرة','طلب إدخال / تدخل في الدعوى رقم {no}','','مقدم الطلب: {client}','الوكيل: {lawyer}','الطرف الآخر: {opp}','','الشخص المراد إدخاله أو المتدخل:','{thirdParty}','','المصلحة أو سبب الإدخال وعلاقته بموضوع الدعوى:','{interest}','','الطلبات والبينات:','{requests}','','يحدد الوكيل إن كان الطلب إدخالاً أم تدخلاً انضمامياً أم اختصامياً، مع التحقق من الصفة والإجراءات.','وكيل مقدم الطلب: {lawyer}','التاريخ: {date}']),
 t14:T('طلب تعديل لائحة الدعوى','الطلبات القضائية','تصحيح أو تعديل مرتبط بالدعوى',97,528,
  [['change','البيانات المطلوب تصحيحها أو تعديلها'],['reason','الوقائع المستجدة أو وجه الارتباط'],['requests','صيغة الطلب المعدل']],
  ['لدى {court} الموقرة','طلب تصحيح / تعديل لائحة دعوى رقم {no}','','المستدعي: {client}','وكيله المحامي: {lawyer}','المستدعى ضده: {opp}','','التعديل أو التصحيح المطلوب:','{change}','','مبررات الطلب وصلته بالدعوى الأصلية:','{reason}','','الطلبات:','{requests}','','يجب مراجعة جواز التعديل ومداه والإذن اللازم وأثره على الرسوم والتبليغات.','وكيل المستدعي: {lawyer}','التاريخ: {date}']),
 t15:T('مذكرة تحديد نقاط الخلاف وحصر البينة','البينات والإجراءات','تحديد الاتفاق والاختلاف والبينات المتصلة',120,551,
  [['agreements','النقاط المتفق عليها'],['disputes','النقاط المختلف عليها'],['evidence','البينات لكل نقطة خلاف']],
  ['لدى {court} الموقرة','مذكرة تحديد نقاط الاتفاق والاختلاف وحصر البينات','في الدعوى رقم {no}','','مقدم المذكرة: {client} بصفته {role}','وكيله: {lawyer}','الطرف الآخر: {opp}','','أولاً: نقاط الاتفاق:','{agreements}','','ثانياً: نقاط الخلاف:','{disputes}','','ثالثاً: البينات المراد تقديمها بشأن النقاط المختلف عليها:','{evidence}','','يراجع وكيل الخصم توجيهات المحكمة ومواعيد تقديم البينة وحصرها.','وكيل مقدم المذكرة: {lawyer}','التاريخ: {date}'])
});
for(const [id,cat] of Object.entries({t1:'التوكيلات',t2:'الإنذارات',t3:'اللوائح والدفوع',t4:'الطلبات القضائية',t5:'البينات والإجراءات',t6:'الاتفاقيات',t7:'الطعون'}))if(TPL[id]){TPL[id].category=cat;TPL[id].status='draft'}
if(TPL.t3){TPL.t3.basis=BASE+' — المادة 52';TPL.t3.sourceUrl=src(483)}
if(TPL.t7){TPL.t7.basis=BASE+' — المادة 208';TPL.t7.sourceUrl=src(639)}

const GROUPS=['الكل','التوكيلات','الإنذارات','اللوائح والدفوع','الطعون','الطلبات القضائية','البينات والإجراءات','الاتفاقيات'];
let group='الكل';
A.ptCategory=v=>{group=GROUPS.includes(v)?v:'الكل';render()};
V.tpls=function(){
 const t=TPL[S.tpl]||TPL.t1,h=s=>esc(String(s==null?'':s));
 const shown=Object.entries(TPL).filter(([,x])=>group==='الكل'||x.category===group);
 const basis=okSrc(t.sourceUrl)?`<a class="btn sm" href="${h(t.sourceUrl)}" target="_blank" rel="noopener noreferrer">عرض الأساس القانوني ↗</a>`:'';
 return `<div class="head"><div><h1>النماذج الجاهزة</h1><p class="sub">${Object.keys(TPL).length} نموذجاً قابلاً للتعبئة من بيانات القضية، مع تمييز المسودات عن النماذج الرسمية</p></div><div class="toolbar"><a class="btn" href="https://www.courts.gov.ps/userfiles/20111212183613.pdf" target="_blank" rel="noopener noreferrer">نموذج شكوى رسمي ↗</a><button class="btn" data-act="nav" data-v="lawlib">المكتبة القانونية</button></div></div>
 <div class="tpl-categories">${GROUPS.map(g=>`<button type="button" class="chip ${g===group?'on':''}" data-act="ptCategory" data-v="${h(g)}">${h(g)}</button>`).join('')}</div>
 <div class="tplgrid"><section class="panel tpllist">${shown.map(([id,x])=>`<button class="${S.tpl===id?'on':''}" data-act="tpl" data-v="${h(id)}"><b>${h(x.name)}</b><small>${h(x.hint)}</small><small>${h(x.category||'')} · مسودة للمراجعة</small></button>`).join('')}</section>
 <div class="stack"><section class="panel"><div class="bd"><div class="note" role="note"><b>مسودة قانونية للمراجعة:</b> لا تُودَع ولا تُوقَّع تلقائياً. تحقق من النص النافذ والاختصاص والصفة والمواعيد، ولا تعتبر البيانات المأخوذة من القضية حقائق ثابتة دون مراجعتها.</div>
 <div class="pt-source"><span>${h(t.basis||'نموذج عمل داخلي يحتاج تكييفاً ومراجعة')}</span>${basis}</div>
 <div class="form"><label>القضية<select class="field" id="tplCase">${cases.map(k=>`<option value="${h(k.id)}" ${S.tplCase===k.id?'selected':''}>${h(k.no)} · ${h((C(k.client)||{}).name||'')}</option>`).join('')}</select></label>
 ${t.fields.map(([key,label,def])=>`<label class="wide">${h(label)}<input class="field" id="tf_${h(key)}" data-tf="${h(key)}" value="${h(S.tplVals[key]??def)}"></label>`).join('')}</div>
 <div class="toolbar" style="margin-top:12px"><button class="btn pri" data-act="saveTpl">حفظ المسودة في مستندات القضية</button><button class="btn" data-act="copyTpl">نسخ النص</button><span class="m">الحقول المظللة مأخوذة من بيانات القضية، ويجب مراجعتها</span></div></div></section>
 <div class="paper" id="paper">${tplText(true)}</div></div></div>`;
};
/* حفظ المسودة بنصها الكامل في مستندات القضية (يمكن فتحها لاحقاً من «عرض المسودة») */
A.saveTpl=function(){
 if(window.MQ&&MQ.user&&(MQ.readOnly||!['admin','lawyer'].includes(MQ.user.role)))return toast('لا تتوفر صلاحية حفظ المسودة');
 const k=K(S.tplCase);if(!k)return toast('اختر ملف قضية صحيحاً');
 const t=TPL[S.tpl],body=tplText(false);
 if((body.includes('[تُستكمل')||body.includes('____'))&&!confirm('لا تزال في المسودة بيانات ناقصة. هل تحفظها كمسودة غير مكتملة؟'))return;
 docs.push({id:'d'+Date.now().toString(36)+Math.random().toString(36).slice(2,7),k:k.id,title:t.name+' · '+((C(k.client)||{}).name||''),kind:t.name,date:iso(TODAY),src:'مولّد من نموذج',pages:1,shared:false,templateId:S.tpl,templateStatus:'draft',templateSource:t.sourceUrl||'',text:body});
 if(window.MQ&&MQ.saveState)MQ.saveState();
 toast('حُفظت المسودة ونصها في مستندات القضية '+k.no);drawNav();
};
/* المسودات غير المعتمدة (من النماذج أو عقل المسبار الواعي) لا تُرسل إلى بوابة الموكل */
const share0=A.share;
A.share=function(id){const d=docs.find(x=>x.id===id);if(d&&(d.templateStatus==='draft'||d.tplStatus==='draft'||d.aiDraft)&&!d.shared)return toast('هذه مسودة غير معتمدة؛ لا يمكن مشاركتها في بوابة الموكل');return share0(id)};
/* صفحة المستند: تكبير/تصغير، بحث بتظليل، تعديل مع حفظ نسخة جديدة وسبب التعديل، طباعة، Word، نسخ */
const TD={id:'',size:(()=>{try{return +localStorage.getItem('mq_td_size')||17}catch(x){return 17}})(),edit:false,q:'',cur:0,hits:0};
const tdDoc=()=>docs.find(x=>String(x.id)===String(TD.id));
const tdEl=i=>document.getElementById(i);
const tdW=()=>!(window.MQ&&MQ.readOnly)&&!!(window.MQ&&MQ.user&&['admin','lawyer'].includes(MQ.user.role));
const tdDraft=d=>!!d&&d.shared!==true&&!!(d.aiDraft||d.mbFinding||d.templateStatus==='draft'||d.tplStatus==='draft');
const tdRe=q=>{const ws=String(q||'').trim().split(/\s+/).filter(Boolean);if(!ws.length)return null;
 try{return new RegExp(ws.map(w=>w.replace(/[\u064B-\u0652\u0640]/g,'').replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/[اأإآ]/g,'[اأإآ]').replace(/[يى]/g,'[يى]').replace(/[هة]/g,'[هة]')).join('|'),'giu')}catch(x){return null}};
function tdPaint(){const d=tdDoc(),b=tdEl('tdBody');if(!d||!b)return;b.style.fontSize=TD.size+'px';const s=tdEl('tdSz');if(s)s.textContent=TD.size;
 const t=String(d.text||''),re=tdRe(TD.q);let out='',last=0,n=0;
 if(re){let m;while((m=re.exec(t))){if(!m[0].length){re.lastIndex++;continue}out+=esc(t.slice(last,m.index))+'<mark>'+esc(m[0])+'</mark>';last=m.index+m[0].length;n++}}
 out+=esc(t.slice(last));b.innerHTML=out;tdStat(t);TD.hits=n;if(TD.cur>=n)TD.cur=0;
 const c=tdEl('tdCnt');if(c)c.textContent=re?(n?(TD.cur+1)+' / '+n:'لا نتائج'):'';
 const ms=b.querySelectorAll('mark');if(ms[TD.cur]){ms[TD.cur].classList.add('cur');ms[TD.cur].scrollIntoView({block:'center'})}}
function tdShell(){const d=tdDoc();if(!d)return;const w=tdW(),dr=tdDraft(d),url=okSrc(d.templateSource)?d.templateSource:'';
 document.getElementById('modal').innerHTML='<div class="modal-bg" data-act="tdBg"><div class="modal td-modal" role="dialog" aria-label="مستند"><div class="head"><div><h1>'+esc(d.title)+'</h1>'+(dr?'<span class="pill warn">مسودة غير معتمدة</span>':'')+(Number(d.versionCurrent)>1?' <span class="pill">الإصدار '+Number(d.versionCurrent)+'</span>':'')+'</div><button class="btn sm" data-act="tdClose">إغلاق</button></div>'+
 '<p class="note">دقّق النص والبيانات والتشريع النافذ قبل التوقيع أو الإيداع.</p>'+
 '<div class="td-tools"><span class="td-grp"><button class="btn sm" data-act="tdZoom" data-v="-1" title="تصغير الخط (Ctrl -)">ا−</button><b id="tdSz" class="td-sz"></b><button class="btn sm" data-act="tdZoom" data-v="1" title="تكبير الخط (Ctrl +)">ا+</button></span>'+
 (TD.edit?'':'<span class="td-grp"><input class="field" id="tdQ" placeholder="بحث في النص (Ctrl+F)" value="'+esc(TD.q)+'" autocomplete="off"><button class="btn sm" data-act="tdFind" data-v="-1" title="السابق">▲</button><button class="btn sm" data-act="tdFind" data-v="1" title="التالي">▼</button><small id="tdCnt" class="m"></small></span>')+
 '<span class="td-grp">'+(TD.edit?'<button class="btn pri sm" data-act="tdSave">حفظ نسخة جديدة</button><button class="btn sm" data-act="tdEditOff">إلغاء التعديل</button>':(w&&dr?'<button class="btn pri sm" data-act="tdEditOn">تعديل</button>':'')+'<button class="btn sm" data-act="tdPrint">طباعة</button><button class="btn sm" data-act="tdWord">وورد</button><button class="btn sm td-wa" data-act="tdWa" title="إرسال المستند عبر واتساب">واتساب</button><button class="btn sm" data-act="tdCopy">نسخ</button>')+(url&&!TD.edit?'<a class="btn sm" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">المصدر التشريعي ↗</a>':'')+'</span></div>'+
 (!TD.edit&&!dr?'<p class="m">هذا المستند معتمد أو ظاهر للموكل، فلا يُعدّل من هنا.</p>':'')+
 (TD.edit?'<label class="td-why">سبب التعديل (يُسجَّل مع الإصدار، 5 أحرف على الأقل)<input class="field" id="tdWhy" maxlength="600" placeholder="مثال: تصحيح مبلغ المطالبة"></label><div class="td-canvas"><textarea class="field td-ed" id="tdEd" spellcheck="false"></textarea><p class="m">لا يُحفظ شيء حتى تضغط «حفظ نسخة جديدة»، وتبقى النسخة السابقة محفوظة في «إصدارات المسودة».</p></div>':'<div class="td-canvas"><pre class="pt-draft-content" id="tdBody"></pre></div>')+'<div class="td-status" id="tdSt"></div></div></div>';
 if(TD.edit){const ta=tdEl('tdEd');ta.value=String(d.text||'');ta.style.fontSize=TD.size+'px';const s=tdEl('tdSz');if(s)s.textContent=TD.size;ta.focus();tdFit();tdStat(ta.value)}else tdPaint()}
A.tplDraftOpen=function(id){const d=docs.find(x=>String(x.id)===String(id));if(!d||!d.text)return toast('لا يتوفر نص محفوظ لهذا المستند');TD.id=d.id;TD.edit=false;TD.q='';TD.cur=0;tdShell()};
const tdLeave=()=>!TD.edit||confirm('لديك تعديل غير محفوظ. إغلاق دون حفظ؟');
A.tdClose=()=>{if(!tdLeave())return;TD.edit=false;A.close()};
A.tdBg=(v,t,e)=>{if(e&&e.target!==t)return;A.tdClose()};
A.tdZoom=v=>{TD.size=Math.max(12,Math.min(36,TD.size+Number(v||0)));try{localStorage.setItem('mq_td_size',String(TD.size))}catch(x){}const s=tdEl('tdSz');if(s)s.textContent=TD.size;const b=tdEl('tdBody')||tdEl('tdEd');if(b)b.style.fontSize=TD.size+'px';tdFit()};
A.tdFind=v=>{if(!TD.hits)return;TD.cur=(TD.cur+Number(v||1)+TD.hits)%TD.hits;tdPaint()};
A.tdCopy=async()=>{const d=tdDoc();if(!d)return;try{await navigator.clipboard.writeText(d.text);toast('نُسخ نص المستند')}catch(x){toast('تعذّر النسخ؛ حدّد النص يدوياً')}};
A.tdEditOn=()=>{const d=tdDoc();if(!d||!tdW())return toast('ليس لديك صلاحية التعديل');if(!tdDraft(d))return toast('المستند معتمد أو ظاهر للموكل؛ لا يُعدّل');if(!d.aiDraft){d.aiDraft=true;if(window.MQ&&MQ.saveState)MQ.saveState()}TD.edit=true;tdShell()};
A.tdEditOff=()=>{if(!tdLeave())return;TD.edit=false;tdShell()};
A.tdSave=()=>{const d=tdDoc(),DV=window.MQDraftVersions;if(!d||!tdW())return toast('ليس لديك صلاحية التعديل');if(!DV)return toast('محرر الإصدارات غير متاح');
 const r=DV.saveRevision(d,tdEl('tdEd').value,{reason:tdEl('tdWhy').value,user:(window.MQ&&MQ.user&&MQ.user.username)||'',at:new Date().toISOString()});
 if(!r.ok)return toast(r.error);Object.assign(d,r.document);if(window.MQ&&MQ.saveState)MQ.saveState();TD.edit=false;tdShell();toast('حُفظ الإصدار '+d.versionCurrent+' مع الاحتفاظ بالسابق')};
const tdHtml=d=>'<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>'+esc(d.title)+'</title><style>body{font-family:"Traditional Arabic",Arial,sans-serif;font-size:16pt;line-height:1.8;direction:rtl;text-align:right;margin:0}@page{size:A4;margin:2cm}p{margin:0 0 6pt}h1{font-size:18pt;text-align:center}.w{border:1px solid #999;padding:4pt;font-size:11pt;text-align:center;margin-bottom:10pt}</style></head><body dir="rtl">'+(tdDraft(d)?'<div class="w">مسودة غير معتمدة — تُراجع قبل الإيداع</div>':'')+'<h1>'+esc(d.title)+'</h1>'+String(d.text||'').replace(/\r/g,'').split('\n').map(l=>l.trim()?'<p>'+esc(l)+'</p>':'<p>&nbsp;</p>').join('')+'</body></html>';
A.tdPrint=()=>{const d=tdDoc();if(!d)return;const f=document.createElement('iframe');f.style.cssText='position:fixed;width:0;height:0;border:0;right:0;bottom:0';document.body.appendChild(f);
 f.onload=()=>{try{f.contentWindow.focus();f.contentWindow.print()}catch(x){toast('تعذّرت الطباعة')}setTimeout(()=>f.remove(),60000)};f.srcdoc=tdHtml(d)};
A.tdWord=()=>{const d=tdDoc();if(!d)return;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+tdHtml(d)],{type:'application/msword;charset=utf-8'}));
 a.download=String(d.title||'مستند').replace(/[\\/:*?"<>|]+/g,'-').slice(0,80)+'.doc';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500);toast('نُزّل المستند بصيغة Word')};
function tdStat(t){const e=tdEl('tdSt');if(!e)return;t=String(t||'');e.textContent='الكلمات: '+(t.trim()?t.trim().split(/\s+/).length:0)+' · الصفحات التقريبية: '+Math.max(1,Math.ceil(t.length/1800))+(TD.edit?' · وضع التعديل':'')}
function tdFit(){const ta=tdEl('tdEd');if(!ta)return;ta.style.height='auto';ta.style.height=Math.max(ta.scrollHeight+4,1123)+'px'}
A.tdWa=async()=>{const d=tdDoc();if(!d)return;if(tdDraft(d)&&!confirm('هذه مسودة غير معتمدة. هل تريد إرسالها فعلاً عبر واتساب؟'))return;
 const k=typeof K==='function'?K(d.k):null,c=k&&typeof C==='function'?C(k.client):null,n=c&&window.MQPhone?MQPhone.wa(c.whatsapp||c.phone):'',
  head=(c&&c.name?'السيد/ة '+c.name+'\n':'')+'بخصوص القضية '+(k?k.no:'')+'\nالمستند: '+d.title,nm=String(d.title||'مستند').replace(/[\\/:*?"<>|]+/g,'-').slice(0,80);
 /* 1) مشاركة الملف نفسه (Word) عبر قائمة مشاركة الجهاز حيث يتوفر واتساب */
 try{const f=new File(['\ufeff'+tdHtml(d)],nm+'.doc',{type:'application/msword'});
  if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:d.title,text:head});toast('تمت مشاركة المستند');return}}catch(x){if(x&&x.name==='AbortError')return}
 /* 2) واتساب ويب: رسالة جاهزة، والنص الكامل يُنسخ للحافظة لتلصقه */
 const t=String(d.text||'');let cp=false;try{await navigator.clipboard.writeText(t);cp=true}catch(x){}
 window.open('https://wa.me/'+(n.length>=11?n:'')+'?text='+encodeURIComponent(head+'\n\n'+(t.length>1200?t.slice(0,1200)+'\n… (بقية النص: الصقها من الحافظة)':t)),'_blank','noopener');
 toast((n.length<11?'لا رقم واتساب للموكل؛ اختر جهة الاتصال. ':'فُتح واتساب برسالة جاهزة. ')+(cp&&t.length>1200?'نُسخ النص كاملاً — الصقه في المحادثة.':''))};
document.addEventListener('input',ev=>{if(ev.target&&ev.target.id==='tdEd'){tdFit();tdStat(ev.target.value)}});
document.addEventListener('keydown',ev=>{if((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()==='p'&&(tdEl('tdBody')||tdEl('tdEd'))){ev.preventDefault();A.tdPrint()}},true);
document.addEventListener('input',ev=>{if(ev.target&&ev.target.id==='tdQ'){TD.q=ev.target.value;TD.cur=0;tdPaint()}});
document.addEventListener('keydown',ev=>{if(!tdEl('tdBody')&&!tdEl('tdEd'))return;
 if(ev.target&&ev.target.id==='tdQ'&&ev.key==='Enter'){ev.preventDefault();A.tdFind(ev.shiftKey?-1:1);return}
 if((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()==='f'&&tdEl('tdQ')){ev.preventDefault();tdEl('tdQ').focus();tdEl('tdQ').select()}
 else if((ev.ctrlKey||ev.metaKey)&&(ev.key==='+'||ev.key==='=')){ev.preventDefault();A.tdZoom(1)}
 else if((ev.ctrlKey||ev.metaKey)&&ev.key==='-'){ev.preventDefault();A.tdZoom(-1)}
 else if(ev.key==='Escape'){ev.preventDefault();ev.stopPropagation();A.tdClose()}},true);
{const st=document.createElement('style');st.textContent='.td-modal{max-width:1000px;width:94vw}.td-tools{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:8px 0}.td-grp{display:inline-flex;gap:6px;align-items:center;flex-wrap:wrap}.td-sz{min-width:26px;text-align:center}#tdQ{width:200px}.td-modal .pt-draft-content{max-height:62vh}.td-modal mark{background:#ffe08a;color:inherit;border-radius:3px;padding:0 1px}.td-modal mark.cur{background:#f5a524;outline:2px solid #b87400}.td-ed{width:100%;min-height:52vh;line-height:1.9;direction:rtl}.td-why{display:grid;gap:6px;font-size:13px;font-weight:600;margin:6px 0}.td-modal{position:fixed;inset:0;width:100vw;max-width:none;height:100vh;max-height:none;margin:0;border-radius:0;padding:0;display:flex;flex-direction:column;overflow:hidden;background:#dfe3e8}.td-modal .head{flex:none;padding:10px 20px;background:#fff;border-bottom:1px solid #cfd5dc;margin:0;align-items:center}.td-modal .head h1{font-size:19px;margin:0}.td-modal .note{flex:none;margin:0;padding:6px 20px;background:#fff8e1;color:#7a5b00;font-size:12.5px;border-bottom:1px solid #f0e1b0}.td-modal .td-tools{flex:none;margin:0;padding:8px 20px;background:#f6f7f9;border-bottom:1px solid #cfd5dc;position:relative;z-index:2}.td-modal .td-why{flex:none;margin:0;padding:8px 20px;background:#fffdf3;border-bottom:1px solid #f0e1b0}.td-modal>.m{flex:none;margin:0;padding:6px 20px}.td-canvas{flex:1;min-height:0;overflow:auto;padding:26px 14px 40px;display:flex;flex-direction:column;align-items:center;gap:10px}.td-modal .pt-draft-content,.td-modal .td-ed{box-sizing:border-box;width:min(210mm,100%);min-height:297mm;max-height:none!important;margin:0 auto;padding:25mm 22mm;background:#fff;color:#111;border:0!important;border-radius:2px;box-shadow:0 2px 14px rgba(0,0,0,.22);font-family:"Traditional Arabic","Simplified Arabic",Amiri,"Segoe UI",serif;line-height:1.95;white-space:pre-wrap;word-break:break-word;direction:rtl;text-align:right;overflow:visible;flex:none}.td-modal .td-ed{resize:none;outline:0;overflow:hidden}.td-status{flex:none;padding:5px 20px;background:#eef0f3;border-top:1px solid #cfd5dc;font-size:12px;color:#555}.td-wa{background:#25D366!important;border-color:#1da851!important;color:#fff!important}@media(max-width:700px){.td-modal .pt-draft-content,.td-modal .td-ed{padding:16px 14px;min-height:60vh}.td-modal .head,.td-modal .td-tools,.td-modal .note{padding-inline:10px}}';document.head.appendChild(st)}
A.tplDraftCopy=async function(id){const d=docs.find(x=>x.id===id);if(!d||!d.text)return;try{await navigator.clipboard.writeText(d.text);toast('نُسخ نص المسودة')}catch(x){toast('تعذّر النسخ؛ حدّد النص يدوياً')}};
const css=document.createElement('style');css.textContent='.tpl-categories{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 14px}.tpl-categories .chip{cursor:pointer}.tpl-categories .chip.on{background:var(--accent-soft);border-color:var(--brass);font-weight:700}.pt-source{margin:12px 0;display:flex;justify-content:space-between;gap:12px;align-items:center;flex-wrap:wrap;color:var(--muted);font-size:13px}.tpllist button{min-width:0}.tpllist small{display:block;margin-top:4px}.pt-draft-content{white-space:pre-wrap;font:inherit;line-height:1.9;background:var(--panel,#fff);border:1px solid var(--line);border-radius:10px;padding:14px;max-height:60vh;overflow:auto}';document.head.appendChild(css);
})();
