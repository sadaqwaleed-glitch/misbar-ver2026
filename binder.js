/* حافظة المستندات (Legal Binder): تبويب «المستندات» في ملف القضية
   1) فهرسة وترقيم ثابت (D1، D2 …) + تصنيف (عقد، وكالة، لائحة، مذكرة، حكم، هوية، بينة، إنذار، مراسلة، أخرى)
   2) قائمة تحقق حسب تصنيف القضية + تنبيه أحمر بالناقص
   التصنيف يُستنتج من نوع المستند وعنوانه، ويمكن للمحامي تصحيحه يدوياً (يُحفظ في bnCat).
   المرحلة التالية: «توليد حصر البينة» و«طباعة الحافظة». */
(function () {
  'use strict';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtD = d => { try { return typeof dmy === 'function' ? dmy(d) : String(d || '') } catch (e) { return String(d || '') } };

  const TYPES = ['عقد', 'وكالة', 'لائحة', 'مذكرة', 'حكم', 'هوية', 'بينة', 'إنذار', 'مراسلة', 'أخرى'];
  /* الترتيب مهم: الأخص أولاً (عقد وكالة ← وكالة) */
  const RX = [
    ['وكالة', /وكالة|توكيل/], ['هوية', /هوية|بطاقة شخصية|جواز سفر|وثيقة سفر/], ['حكم', /حكم|قرار|منطوق/],
    ['إنذار', /إنذار|إخطار|اخطار|إشعار/], ['لائحة', /لائحة|استئناف|طعن|لائحة دعوى/], ['مذكرة', /مذكرة|الدفوع|رد على|خطة/],
    ['مراسلة', /مراسلة|ملخص للموكل|تقرير حالة|عرض تسوية/], ['عقد', /عقد|اتفاقية|صلح|إقرار|مخالصة|تسوية/],
    ['بينة', /بينة|كشف|كشوف|تقرير|فاتورة|شيك|سند|إيصال|محضر|شهادة|صورة|صور|وثيقة|إثبات|شكوى|بوليصة|رسالة|مراسلات|راتب|رواتب/]
  ];
  const typeOf = d => {
    if (d.bnCat && TYPES.includes(d.bnCat)) return d.bnCat;
    const s = (d.kind || '') + ' ' + (d.title || '');
    for (const [t, rx] of RX) if (rx.test(s)) return t;
    return 'أخرى';
  };

  /* قوائم التحقق: n = الاسم، t = يُقبل أي مستند بهذا التصنيف، rx = أو بهذا النمط في النوع/العنوان */
  const POA = { n: 'الوكالة', t: 'وكالة', rx: /وكالة|توكيل/ }, IDC = { n: 'هوية الموكل', t: 'هوية', rx: /هوية|بطاقة|جواز/ };
  const CHECK = {
    labor: [{ n: 'عقد العمل', rx: /عقد عمل|عقد العمل|عقد توظيف|كتاب تعيين/ }, { n: 'كشوف الرواتب', rx: /كشف|كشوف|راتب|رواتب|قسيمة/ }, { n: 'إشعار الفصل', rx: /فصل|إنهاء|انهاء|إخطار|إشعار/ }, POA, IDC],
    civil: [{ n: 'السند أو العقد موضوع الدعوى', rx: /عقد|سند|اتفاقية|شيك|إقرار|فاتورة/ }, { n: 'الإنذار العدلي', t: 'إنذار', rx: /إنذار/ }, POA, IDC],
    criminal: [{ n: 'الشكوى أو محضر الضبط', rx: /شكوى|محضر|ضبط|ادعاء/ }, { n: 'قرار النيابة أو لائحة الاتهام', rx: /نيابة|اتهام|قرار/ }, POA, IDC],
    rent: [{ n: 'عقد الإيجار', rx: /عقد إيجار|عقد الإيجار|إيجار/ }, { n: 'إنذار أو إشعار الإخلاء', t: 'إنذار', rx: /إخلاء|إنذار|إشعار/ }, { n: 'إثبات الملكية', rx: /ملكية|طابو|سند تسجيل|كوشان/ }, POA, IDC],
    /* قائمة التنفيذ بعد مراجعة المستشار (2026-11-13): شهادة الصفة التنفيذية تلزم حين يكون السند حكماً (when)، والتبليغ لا يُحسب بإخطار غير تنفيذي كإخطار العزل */
    exec: [{ n: 'السند التنفيذي (حكم أو شيك أو كمبيالة)', rx: /حكم|شيك|كمبيالة|سند تنفيذي/ },
      { n: 'شهادة اكتساب الحكم الصفة التنفيذية (أو شهادة عدم استئناف)', rx: /صفة تنفيذية|الصفة التنفيذية|عدم استئناف|عدم الاستئناف/, when: list => list.some(d => /حكم/.test(d.title || '')) && !list.some(d => /كمبيالة|شيك/.test((d.kind || '') + ' ' + (d.title || ''))) },
      { n: 'طلب التنفيذ أو محضره', rx: /محضر تنفيذ|طلب تنفيذ/ }, { n: 'الإخطار التنفيذي وتبليغه', rx: /[إا]خطار تنفيذي|تبليغ/ }, POA, IDC],
    sharia: [{ n: 'وثيقة الزواج أو الإثبات الشرعي', rx: /زواج|عقد نكاح|حجة|إثبات|وفاة|إعالة/ }, POA, IDC],
    bodily: [{ n: 'التقرير الطبي', rx: /طبي|تقرير|لجنة/ }, { n: 'محضر الشرطة أو الحادث', rx: /شرطة|محضر|حادث/ }, { n: 'بوليصة التأمين', rx: /بوليصة|تأمين/ }, POA, IDC],
    property: [{ n: 'محضر الحادث', rx: /شرطة|محضر|حادث/ }, { n: 'تقدير الأضرار', rx: /تقدير|أضرار|خبير|فاتورة|إصلاح/ }, { n: 'بوليصة التأمين', rx: /بوليصة|تأمين/ }, POA, IDC],
    policy: [{ n: 'بوليصة التأمين', rx: /بوليصة|تأمين/ }, { n: 'رد الشركة أو رفض المطالبة', rx: /رد|رفض|مطالبة/ }, POA, IDC],
    recovery: [{ n: 'السند أو الدين', rx: /سند|شيك|عقد|كمبيالة|إقرار|فاتورة/ }, { n: 'إنذار المدين', t: 'إنذار', rx: /إنذار/ }, POA, IDC]
  };
  const hit = (it, d) => !!((it.t && typeOf(d) === it.t) || (it.rx && it.rx.test((d.kind || '') + ' ' + (d.title || ''))));

  /* الترقيم الثابت: يُمنح الرقم عند أول ظهور ولا يتغير بعد ذلك، ولو حُذف مستند قبله */
  function number(list) {
    let max = 0, changed = false;
    list.forEach(d => { if (d.bnNo > max) max = d.bnNo });
    list.forEach(d => { if (!d.bnNo) { d.bnNo = ++max; changed = true } });
    if (changed) { try { window.MQ && MQ.saveState && MQ.saveState() } catch (e) { } }
  }
  const tag = d => 'D' + d.bnNo;

  function status(d) {
    if (d.text) return (d.aiDraft || d.templateStatus === 'draft' || d.tplStatus === 'draft') ? ['مسودة', 'acc'] : ['مقروء', 'ok'];
    if (d.file) return [/\.pdf$/i.test(String(d.file)) ? 'ملف PDF' : 'ملف', 'ok'];
    return ['مسجّل بلا نص', 'warn'];
  }

  function css() {
    if (document.getElementById('bn-css')) return;
    const s = document.createElement('style'); s.id = 'bn-css';
    s.textContent = `
.bn-wrap{display:flex;flex-direction:column;gap:12px}
.bn-alert{border-radius:12px;padding:12px 16px;border:1px solid;border-inline-start-width:5px;font-weight:600;line-height:1.8}
.bn-alert.bad{background:rgba(220,53,69,.10);border-color:#d33;color:var(--ink,inherit)}
.bn-alert.bad b{color:#d33}
.bn-alert.good{background:rgba(40,160,90,.10);border-color:#2a9d5c}
.bn-chk{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:8px;margin:0;padding:0;list-style:none}
.bn-chk li{display:flex;gap:8px;align-items:flex-start;border:1px solid var(--line,rgba(128,128,128,.3));border-radius:10px;padding:8px 10px;font-size:13.5px}
.bn-chk li i{font-style:normal;font-weight:700;width:20px;text-align:center}
.bn-chk li.ok i{color:#2a9d5c}.bn-chk li.no{border-color:#d33}.bn-chk li.no i{color:#d33}
.bn-chk small{display:block;color:var(--muted,#888);font-size:12px}
.bn-no{font-family:ui-monospace,monospace;font-weight:700;direction:ltr;display:inline-block}
.bn-sel{max-width:110px;padding:4px 6px;font:inherit;font-size:13px}
.bn-soon{display:inline-block;border:1px dashed var(--line,rgba(128,128,128,.5));border-radius:10px;padding:6px 12px;font-size:13px;color:var(--muted,#888);margin-inline-end:8px}
.bn-bar{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
`;
    document.head.appendChild(s);
  }

  function view(k, ds0, fallback) {
    css();
    const list = (typeof docs !== 'undefined' ? docs : ds0 || []).filter(d => d.k === k.id);
    number(list);
    const cat = (window.catOf ? catOf(k) : { k: 'civil', n: 'حقوقية' });
    const items = (CHECK[cat.k] || CHECK.civil).filter(it => !it.when || it.when(list));
    const rows = items.map(it => ({ it, m: list.filter(d => hit(it, d)) }));
    const missing = rows.filter(r => !r.m.length).map(r => r.it.n);
    const alert = missing.length
      ? `<div class="bn-alert bad" role="alert">⚠ حافظة المستندات ناقصة. تحتاج إلى (<b>${missing.map(esc).join('، ')}</b>)</div>`
      : `<div class="bn-alert good">✓ الحافظة مكتملة وفق قائمة التحقق لقضية ${esc(cat.n)}</div>`;
    const chk = `<ul class="bn-chk">${rows.map(r => `<li class="${r.m.length ? 'ok' : 'no'}"><i>${r.m.length ? '✓' : '✗'}</i><div>${esc(r.it.n)}<small>${r.m.length ? r.m.map(tag).join('، ') : 'ناقص'}</small></div></li>`).join('')}</ul>`;
    const body = list.map(d => {
      const st = status(d), ty = typeOf(d);
      const fileLink = d.file ? ` <button type="button" class="link" data-act="bnOpenFile" data-v="${esc(d.id)}" title="فتح الملف في نافذة جديدة">فتح الملف</button>${d.mz ? ' <small class="m" title="سُحب من ميزان">· ميزان</small>' : ''}` : '';
      const acts = fileLink + (d.text ? ` <button type="button" class="link" data-act="tplDraftOpen" data-v="${esc(d.id)}">عرض المسودة</button> <button type="button" class="link" data-act="qaOpenDoc" data-v="${esc(d.id)}">تدقيق قانوني</button>${(d.aiDraft || d.templateStatus === 'draft' || d.tplStatus === 'draft') ? ` <button type="button" class="link" data-act="dvOpenDoc" data-v="${esc(d.id)}">إصدارات المسودة</button>` : ''}` : '');
      return `<tr><td><span class="bn-no">${tag(d)}</span></td><td style="font-weight:500">${esc(d.title)}${acts}</td><td><select class="field bn-sel" data-bn-cat="${esc(d.id)}" aria-label="تصنيف المستند">${TYPES.map(t => `<option ${t === ty ? 'selected' : ''}>${t}</option>`).join('')}</select></td><td class="num">${fmtD(d.date)}</td><td><span class="pill ${st[1]}">${st[0]}</span></td><td><button class="sw ${d.shared ? 'on' : ''}" data-act="share" data-v="${esc(d.id)}" aria-label="مشاركة مع الموكل" aria-pressed="${!!d.shared}"></button></td></tr>`;
    }).join('') || '<tr><td colspan="6" class="empty">لا مستندات في الحافظة بعد.</td></tr>';
    const mzLine = MZD.k === k.id && MZD.msg ? `<div class="bn-alert ${MZD.bad ? 'bad' : 'good'}" role="status">${esc(MZD.msg)}${MZD.fail && MZD.fail.length ? '<small style="display:block;font-weight:400">' + MZD.fail.slice(0, 6).map(esc).join('<br>') + '</small>' : ''}</div>` : '';
    return `<div class="bn-wrap">${alert}${mzLine}
<section class="panel"><header><h2>قائمة التحقق · قضية ${esc(cat.n)}</h2></header><div class="bd">${chk}</div></section>
<section class="panel"><header><h2>حافظة المستندات · ${list.length} مستنداً</h2><div class="bn-bar">${(k.src === 'ميزان' || k.mzId || k.mzRef || /-\s*\d{1,7}\s*-\s*\d{4}\s*$/.test(String(k.mz || ''))) ? `<button type="button" class="btn" data-act="bnMzDocs" data-v="${esc(k.id)}" ${MZD.run ? 'disabled' : ''} title="يفتح حساب الموكل في ميزان وينزّل مرفقات القضية إلى هذه الحافظة">${MZD.run === k.id ? 'جارٍ السحب من ميزان…' : 'سحب أوراق القضية من ميزان'}</button>` : ''}<button type="button" class="btn" data-act="bnEvid" data-v="${esc(k.id)}">توليد حصر البينة</button><button type="button" class="btn pri" data-act="bnPrint" data-v="${esc(k.id)}">طباعة الحافظة</button></div></header>
<div class="tablewrap"><table><thead><tr><th>الرقم</th><th>العنوان</th><th>النوع</th><th>التاريخ</th><th>الحالة</th><th>في بوابة الموكل</th></tr></thead><tbody>${body}</tbody></table></div></section></div>`;
  }

  /* سحب أوراق القضية من ميزان (موافقة المحامي 2026-11-12 15:02): الخادم يشغّل حساب الموكل بنافذة ظاهرة، وتُضاف الملفات إلى الحافظة موسومة «ميزان» */
  const MZD = { run: '', k: '', msg: '', bad: false, fail: [] };
  let mzEs = null;
  /* فتح ملف مستند: يُطلب رابط موقّع مؤقت من الخادم، لأن النافذة الجديدة قد تُفتح في متصفح خارجي بلا جلسة التطبيق */
  window.MQ_openMedia = async (file, title) => {
    /* داخل التطبيق أولاً (PDF والصور) من أي زر يفتح ملفاً؛ المتصفح الخارجي لما لا يعرضه العارض */
    try { if (window.MQ_viewFile && await window.MQ_viewFile(file, title)) return } catch (e) { console.warn('[view]', e) }
    try {
      const r = await fetch('/api/media-link?f=' + encodeURIComponent(String(file || ''))); const j = await r.json();
      if (!r.ok) throw new Error(j.error || 'تعذّر فتح الملف');
      const w = window.open(location.origin + j.url, '_blank', 'noopener'); if (!w) toast('اسمح بفتح النوافذ ثم أعد المحاولة');
    } catch (e) { toast(e.message) }
  };
  A.bnOpenFile = id => { const d = (typeof docs !== 'undefined' ? docs : []).find(x => x.id === id); if (d && d.file) window.MQ_openMedia(d.file, d.title); else toast('لا يوجد ملف لهذا المستند') };
  /* من رأس القضية: يفتح «المستندات والبينات» ليظهر سير السحب ونتيجته، ثم يبدأ السحب */
  A.cwMzDocs = id => { try { if (typeof S !== 'undefined') { S.caseTab = 'docs'; if (typeof render === 'function') render() } } catch (e) { } setTimeout(() => A.bnMzDocs(id), 60) };
  A.bnMzDocs = async id => {
    if (MZD.run) return;
    if (!window.confirm('سيُفتح حساب موكل هذه القضية في ميزان بنافذة ظاهرة، وتُنزَّل مرفقات القضية إلى الحافظة. لا تغلق النافذة حتى ينتهي السحب. متابعة؟')) return;
    try {
      const r = await fetch('/api/mizan/case-docs', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ k: id, show: true }) });
      const j = await r.json(); if (!r.ok) throw new Error(j.error || 'تعذّر بدء السحب');
      Object.assign(MZD, { run: id, k: id, msg: 'بدأ السحب من ميزان' + (j.skip ? ' (سيُتخطّى ' + j.skip + ' سُحب من قبل)' : '') + '…', bad: false, fail: [] });
      if (!mzEs) {
        mzEs = new EventSource('/api/stream');
        mzEs.addEventListener('mizan', ev => { let o; try { o = JSON.parse(ev.data) } catch (e) { return } if (o.k !== MZD.k) return;
          if (o.stage === 'docs-ready') { Object.assign(MZD, { msg: o.importError ? 'تعذّرت إضافة الملفات إلى الحافظة: ' + o.importError : (o.msg || ''), bad: !!o.importError, fail: o.fail || [] }) }
          else if (o.done) { MZD.run = ''; if (!o.ok) Object.assign(MZD, { msg: 'تعذّر السحب: ' + (o.error || ''), bad: true }); toast(o.ok ? (MZD.msg || 'انتهى السحب من ميزان') : 'تعذّر السحب من ميزان'); try { mzEs.close() } catch (e) { } mzEs = null }
          else if (o.msg && !MZD.msg.startsWith('أُضيف')) MZD.msg = o.msg;
          if (typeof render === 'function') render() });
      }
      if (typeof render === 'function') render();
    } catch (e) { toast(e.message) }
  };

  document.addEventListener('change', e => {
    const t = e.target && e.target.closest && e.target.closest('[data-bn-cat]'); if (!t) return;
    const d = (typeof docs !== 'undefined' ? docs : []).find(x => x.id === t.getAttribute('data-bn-cat')); if (!d) return;
    d.bnCat = TYPES.includes(t.value) ? t.value : undefined;
    try { window.MQ && MQ.saveState && MQ.saveState() } catch (er) { }
    if (typeof render === 'function') render();
  });

  /* ── حصر البينة: يُستخرج من المستندات المرفوعة؛ اللوائح والمذكرات والمراسلات أعمال إجرائية لا بينات فتُستثنى ── */
  const NOT_EVID = new Set(['لائحة', 'مذكرة', 'مراسلة']);
  const PUR = [
    [/كشف راتب|كشوف|راتب|رواتب|قسيمة/, 'إثبات مقدار الأجر وانتظام صرفه'], [/فصل|إنهاء|انهاء/, 'إثبات واقعة إنهاء العلاقة وتاريخها'],
    [/عقد عمل|عقد العمل|عقد توظيف/, 'إثبات علاقة العمل وشروطها'], [/طبي|لجنة/, 'إثبات الإصابة ونسبة العجز'], [/شرطة|محضر|حادث/, 'إثبات وقوع الواقعة رسمياً'],
    [/شيك|كمبيالة/, 'إثبات الدين ومقداره'], [/فاتورة/, 'إثبات قيمة الالتزام'], [/بوليصة|تأمين/, 'إثبات التغطية التأمينية وشروطها'],
    [/ملكية|طابو|كوشان/, 'إثبات الملكية'], [/إيجار/, 'إثبات علاقة التأجير وبدل الإيجار']
  ];
  const BYTYPE = { عقد: 'إثبات العلاقة التعاقدية والتزامات الطرفين', وكالة: 'إثبات صفة الوكيل وحدود وكالته', هوية: 'إثبات هوية صاحب الشأن وأهليته', حكم: 'إثبات ما قُضي به سابقاً أو سند التنفيذ', إنذار: 'إثبات المطالبة والإعذار وتاريخهما', بينة: 'إثبات الواقعة المدّعى بها', أخرى: 'يحدده المحامي' };
  const purpose = d => { const s = (d.kind || '') + ' ' + (d.title || ''); const t = typeOf(d); if (t !== 'وكالة' && t !== 'هوية') for (const [rx, p] of PUR) if (rx.test(s)) return p; return BYTYPE[t] || 'يحدده المحامي' };
  function evidence(k) {
    const all = (typeof docs !== 'undefined' ? docs : []).filter(d => d.k === k.id); number(all);
    return { rows: all.filter(d => !NOT_EVID.has(typeOf(d))).map(d => ({ no: tag(d), type: typeOf(d), title: d.title, purpose: purpose(d), date: d.date })), skipped: all.filter(d => NOT_EVID.has(typeOf(d))).length, total: all.length };
  }
  const evText = (k, ev) => 'حصر البينة · ' + (k.no || '') + '\n' + ev.rows.map((r, i) => (i + 1) + '. [' + r.no + '] ' + r.type + ' — ' + r.title + ' — الغرض: ' + r.purpose).join('\n');
  const caseOf = id => (typeof cases !== 'undefined' ? cases : []).find(c => c.id === id);
  let EV = null;
  A.bnEvid = id => {
    const k = caseOf(id); if (!k) return; EV = { k, ev: evidence(k) };
    const ev = EV.ev;
    document.getElementById('modal').innerHTML = `<div class="modal-bg" data-act="close"><div class="modal" role="dialog" aria-modal="true" style="max-width:900px"><div class="head"><h2>حصر البينة · ${esc(k.no || '')}</h2><button type="button" class="btn sm" data-act="close">إغلاق</button></div>
<p class="m">قائمة بينات مستخرجة من المستندات المرفوعة. الغرض من كل بينة مستنتج من نوعها وعنوانها، فراجعه وعدّله قبل تقديمها للمحكمة.${ev.skipped ? ' استُثني ' + ev.skipped + ' من اللوائح والمذكرات والمراسلات لأنها ليست بينات.' : ''}</p>
<div class="tablewrap"><table><thead><tr><th>م</th><th>رقم المستند</th><th>نوعه</th><th>العنوان</th><th>الغرض منه</th></tr></thead><tbody>${ev.rows.map((r, i) => `<tr><td class="num">${i + 1}</td><td><span class="bn-no">${esc(r.no)}</span></td><td>${esc(r.type)}</td><td>${esc(r.title)}</td><td>${esc(r.purpose)}</td></tr>`).join('') || '<tr><td colspan="5" class="empty">لا بينات بعد: ارفع مستندات الإثبات أولاً.</td></tr>'}</tbody></table></div>
<div class="bn-bar" style="margin-top:12px"><button type="button" class="btn pri" data-act="bnEvCopy">نسخ القائمة</button><button type="button" class="btn" data-act="bnEvPrint">طباعة الحصر</button><button type="button" class="btn" data-act="close">إغلاق</button></div></div></div>`;
  };
  A.bnEvCopy = async () => { if (!EV) return; try { await navigator.clipboard.writeText(evText(EV.k, EV.ev)); toast('نُسخ حصر البينة') } catch (e) { toast('تعذّر النسخ') } };
  const frame = html => { const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0'; document.body.appendChild(f); const w = f.contentWindow; w.document.open(); w.document.write(html); w.document.close(); setTimeout(() => { try { w.focus(); w.print() } catch (e) { } setTimeout(() => f.remove(), 60000) }, 400) };
  const PCSS = `@page{size:A4;margin:18mm}body{font-family:'Cairo','Tahoma',sans-serif;direction:rtl;color:#111;font-size:13pt;line-height:1.8}h1{font-size:24pt;margin:0}h2{font-size:15pt;margin:0 0 8px}table{width:100%;border-collapse:collapse;margin-top:12px}th,td{border:1px solid #444;padding:6px 8px;text-align:right;font-size:11.5pt;vertical-align:top}th{background:#eee}.cover{height:250mm;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;border:3px double #222;padding:20mm;box-sizing:border-box}.cover dl{margin:24px 0 0;text-align:right;min-width:60%}.cover dt{font-weight:700;display:inline}.cover dd{display:inline;margin:0}.cover div{margin:6px 0}.pg{page-break-before:always}.dh{border-bottom:2px solid #222;margin-bottom:12px;padding-bottom:6px;font-weight:700}.txt{white-space:pre-wrap}.ph{border:2px dashed #888;padding:40mm 10mm;text-align:center;color:#555}`;
  A.bnEvPrint = () => { if (!EV) return; const { k, ev } = EV; frame(`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>حصر البينة</title><style>${PCSS}</style></head><body><h2>حصر البينة · قضية ${esc(k.no || '')} · ${esc(k.subject || '')}</h2><table><thead><tr><th>م</th><th>رقم المستند</th><th>نوعه</th><th>العنوان</th><th>الغرض منه</th></tr></thead><tbody>${ev.rows.map((r, i) => `<tr><td>${i + 1}</td><td>${esc(r.no)}</td><td>${esc(r.type)}</td><td>${esc(r.title)}</td><td>${esc(r.purpose)}</td></tr>`).join('')}</tbody></table></body></html>`) };
  /* طباعة الحافظة: غلاف + فهرس + المستندات؛ المستند النصي يُطبع نصه، والملف المرفوع يترك صفحة تُرفق فيها نسخة الأصل */
  A.bnPrint = id => {
    const k = caseOf(id); if (!k) return;
    const list = (typeof docs !== 'undefined' ? docs : []).filter(d => d.k === id); number(list);
    if (!list.length) return toast('لا مستندات في الحافظة لطباعتها');
    const cl = (typeof C === 'function' && C(k.client)) || {}, today = new Date().toISOString().slice(0, 10);
    const cat = window.catOf ? catOf(k).n : '';
    const cover = `<div class="cover"><h1>حافظة مستندات</h1><div style="font-size:18pt;margin-top:12px">${esc(k.subject || '')}</div><dl><div><dt>رقم الدعوى: </dt><dd>${esc(k.no || '')}</dd></div><div><dt>المحكمة: </dt><dd>${esc((typeof CT === 'function' && CT(k.court) && CT(k.court).name) || k.court || '—')}</dd></div><div><dt>التصنيف: </dt><dd>${esc(cat)}</dd></div><div><dt>الموكل: </dt><dd>${esc(cl.name || '—')}${k.role ? ' (' + esc(k.role) + ')' : ''}</dd></div><div><dt>عدد المستندات: </dt><dd>${list.length}</dd></div><div><dt>تاريخ التجهيز: </dt><dd>${fmtD(today)}</dd></div></dl></div>`;
    const index = `<div class="pg"><h2>فهرس الحافظة</h2><table><thead><tr><th>الرقم</th><th>العنوان</th><th>النوع</th><th>التاريخ</th><th>الصفحات</th></tr></thead><tbody>${list.map(d => `<tr><td>${tag(d)}</td><td>${esc(d.title)}</td><td>${esc(typeOf(d))}</td><td>${fmtD(d.date)}</td><td>${d.pages || 1}</td></tr>`).join('')}</tbody></table></div>`;
    const body = list.map(d => `<div class="pg"><div class="dh">${tag(d)} · ${esc(d.title)} · ${esc(typeOf(d))} · ${fmtD(d.date)}</div>${d.text ? `<div class="txt">${esc(d.text)}</div>` : `<div class="ph">${tag(d)}<br>${esc(d.title)}<br><br>يُرفق أصل المستند أو صورته في هذا الموضع.</div>`}</div>`).join('');
    frame(`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>حافظة مستندات ${esc(k.no || '')}</title><style>${PCSS}</style></head><body>${cover}${index}${body}</body></html>`);
  };

  window.BINDER = { evidence, purpose, view, typeOf, CHECK, TYPES, check: (k, list) => { const cat = (window.catOf ? catOf(k) : { k: 'civil' }); return (CHECK[cat.k] || CHECK.civil).filter(it => !it.when || it.when(list)).filter(it => !list.some(d => hit(it, d))).map(it => it.n) } };
})();

/* ── تبويب «البينات» في ملف القضية ──
   حصر البينات يُحفظ في القضية نفسها (k.evid) فيصل إلى الخادم مع بقية بيانات القضية.
   إدخال بينة بنموذج، وتغيير حالتها، وتنبيه أحمر بالناقص بحسب طبيعة القضية، مع احتساب المستندات المرفوعة في «المستندات». */
(function () {
  'use strict';
  if (typeof S === 'undefined' || typeof A === 'undefined') return;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const KINDS = ['مستند', 'شهادة', 'خبرة'], STS = ['مرفقة', 'ناقصة', 'قيد الانتظار'];
  const LAB = /إصاب(?:ة|ات) (?:ال)?عمل|حادث (?:ال)?عمل/;
  /* when = متى تلزم البينة · rx = كيف نعرف أنها موجودة (في بينات القضية أو مستنداتها) */
  const REQ = [
    { when: LAB, n: 'عقد العمل', rx: /عقد (?:ال)?(?:عمل|استخدام|توظيف)|كتاب تعيين/ },
    { when: LAB, n: 'كشوف الرواتب', rx: /رواتب|راتب|أجور|قسيمة|قسائم/ },
    { when: LAB, n: 'تقرير طبي', rx: /طبي|لجنة طبية/ },
    { when: LAB, n: 'تقرير مكتب العمل', rx: /مكتب العمل|وزارة العمل/ },
    { when: /وفاة|المتوفى|المتوفي|ورثة|الورثة/, n: 'حصر الإرث', rx: /حصر (?:ال)?إرث|حجة وراثة|وراثة/ },
    { n: 'الوكالة', rx: /وكالة|توكيل/ }
  ];
  const caseOf = id => (typeof cases !== 'undefined' ? cases : []).find(c => String(c.id) === String(id));
  const textOf = k => { try { const o = Object.assign({}, k); delete o.evid; return JSON.stringify(o) } catch (e) { return '' } };
  const save = () => { try { window.MQ && MQ.saveState && MQ.saveState() } catch (e) { } };
  function check(k) {
    const E = Array.isArray(k.evid) ? k.evid : [], t = textOf(k);
    const ds = (typeof docs !== 'undefined' ? docs : []).filter(d => d.k === k.id).map(d => (d.kind || '') + ' ' + (d.title || ''));
    const have = E.filter(e => e.status !== 'ناقصة').map(e => e.name).concat(ds);
    const declared = E.filter(e => e.status === 'ناقصة').map(e => e.name).join(' ');
    return REQ.filter(q => !q.when || q.when.test(t)).map(q => ({ n: q.n, ok: have.some(x => q.rx.test(x)), declared: q.rx.test(declared) }));
  }
  function css() {
    if (document.getElementById('ev-css')) return;
    const s = document.createElement('style'); s.id = 'ev-css';
    s.textContent = `.ev-wrap{display:flex;flex-direction:column;gap:12px}
.ev-alert{border-radius:12px;padding:12px 16px;border:1px solid;border-inline-start-width:5px;font-weight:600;line-height:1.8}
.ev-alert.bad{background:rgba(220,53,69,.10);border-color:#d33}.ev-alert.bad b{color:#d33}
.ev-alert.good{background:rgba(40,160,90,.10);border-color:#2a9d5c}
.ev-chk{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px;margin:0;padding:0;list-style:none}
.ev-chk li{display:flex;gap:8px;align-items:center;border:1px solid var(--line,rgba(128,128,128,.3));border-radius:10px;padding:8px 10px;font-size:13.5px}
.ev-chk li i{font-style:normal;font-weight:700;width:20px;text-align:center}.ev-chk li.ok i{color:#2a9d5c}.ev-chk li.no{border-color:#d33}.ev-chk li.no i{color:#d33}
.ev-bar{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.ev-no{font-family:ui-monospace,monospace;font-weight:700;direction:ltr;display:inline-block}
.ev-form{display:grid;gap:10px}.ev-form label{display:grid;gap:4px;font-size:13.5px;font-weight:600}.ev-sel{max-width:130px;padding:4px 6px;font:inherit;font-size:13px}`;
    document.head.appendChild(s);
  }
  function view(k) {
    css();
    const E = Array.isArray(k.evid) ? k.evid : [], R = check(k), miss = R.filter(r => !r.ok);
    const alert = miss.length
      ? `<div class="ev-alert bad" role="alert">⚠ حصر البينات ناقص. تحتاج إلى ${miss.map(r => '(<b>' + esc(r.n) + '</b>' + (r.declared ? ' <small>مسجّلة كناقصة</small>' : '') + ')').join('، ')}</div>`
      : `<div class="ev-alert good">✓ حصر البينات مكتمل وفق قائمة التحقق لهذه القضية.</div>`;
    const chk = `<ul class="ev-chk">${R.map(r => `<li class="${r.ok ? 'ok' : 'no'}"><i>${r.ok ? '✓' : '✗'}</i><span>${esc(r.n)}</span></li>`).join('')}</ul>`;
    const rows = E.map(e => `<tr><td><span class="ev-no">${esc(e.dno || '—')}</span></td><td style="font-weight:500">${esc(e.name)}</td><td>${esc(e.kind)}</td><td>${esc(e.purpose || '—')}</td><td>${esc((e.holder || 'المدعون') + (e.holderName ? ' · ' + e.holderName : ''))}</td><td><select class="field ev-sel" data-ev-st="${esc(k.id)}|${esc(e.id)}" aria-label="حالة البينة">${STS.map(s => `<option ${s === e.status ? 'selected' : ''}>${s}</option>`).join('')}</select></td><td><button type="button" class="link" data-act="evDel" data-v="${esc(k.id)}|${esc(e.id)}">حذف</button></td></tr>`).join('') || '<tr><td colspan="7" class="empty">لا بينات مسجّلة بعد. اضغط «+ إضافة بينة».</td></tr>';
    return `<div class="ev-wrap">${alert}
<section class="panel"><header><h2>قائمة التحقق · بحسب طبيعة القضية</h2></header><div class="bd">${chk}</div></section>
<section class="panel"><header><h2>البينات · ${E.length}</h2><div class="ev-bar"><label class="btn pri" style="cursor:pointer" title="ارفع ملفات إلى هذه القضية: ملف ثابت التنسيق أو مستند وورد أو صور أو نص">📎 رفع مستند<input type="file" id="caseDocUp" data-k="${esc(k.id)}" accept="image/*,.pdf,.doc,.docx,.txt,.rtf,.odt,.xls,.xlsx" multiple hidden></label><button type="button" class="btn" data-act="evAdd" data-v="${esc(k.id)}">+ إضافة بينة</button><button type="button" class="btn" data-act="evDoc" data-v="${esc(k.id)}">📄 قائمة وحصر البينات</button></div></header>
<div class="tablewrap"><table><thead><tr><th>الرقم</th><th>البينة</th><th>النوع</th><th>الغرض منها</th><th>في حوزة</th><th>الحالة</th><th></th></tr></thead><tbody>${rows}</tbody></table></div></section></div>`;
  }
  let EVK = null;
  A.evAdd = id => {
    const k = caseOf(id); if (!k) return; EVK = id;
    document.getElementById('modal').innerHTML = `<div class="modal-bg" data-act="close"><div class="modal" role="dialog" aria-modal="true" aria-label="إضافة بينة" style="max-width:560px"><div class="head"><h2>إضافة بينة · ${esc(k.no || '')}</h2><button type="button" class="btn sm" data-act="close">إغلاق</button></div>
<div class="ev-form"><label>اسم البينة<input class="field" id="evN" maxlength="120" placeholder="مثال: عقد العمل"></label>
<label>النوع<select class="field" id="evK">${KINDS.map(x => `<option>${x}</option>`).join('')}</select></label>
<label>الغرض منها<input class="field" id="evP" maxlength="240" placeholder="ما الواقعة التي تثبتها؟"></label>
<label>الحالة<select class="field" id="evS">${STS.map(x => `<option>${x}</option>`).join('')}</select></label>
<label>في حوزة من؟<select class="field" id="evH"><option>المدعون</option><option>الخصم</option><option>الغير</option></select></label>
<label>اسم الحائز (إن كانت عند الخصم أو الغير)<input class="field" id="evHN" maxlength="120" placeholder="مثال: شركة التكافل للتأمين"></label>
<label>عنوان الشاهد (للشهادة فقط)<input class="field" id="evA" maxlength="160" placeholder="العنوان الكامل"></label>
<label>رقمها في حافظة المستندات (اختياري)<input class="field" id="evD" maxlength="16" placeholder="مثل D1"></label></div>
<div class="ev-bar" style="margin-top:12px"><button type="button" class="btn pri" data-act="evSave">حفظ البينة</button><button type="button" class="btn" data-act="close">إلغاء</button></div></div></div>`;
    setTimeout(() => { const i = document.getElementById('evN'); if (i) i.focus() }, 50);
  };
  A.evSave = () => {
    const k = caseOf(EVK); if (!k) return;
    const g = id => { const el = document.getElementById(id); return el ? String(el.value || '').trim() : '' };
    const name = g('evN'); if (name.length < 2) return toast('اكتب اسم البينة');
    k.evid = Array.isArray(k.evid) ? k.evid : [];
    k.evid.push({ id: 'ev' + Date.now().toString(36) + k.evid.length, name: name.slice(0, 120), kind: KINDS.includes(g('evK')) ? g('evK') : 'مستند', purpose: g('evP').slice(0, 240), status: STS.includes(g('evS')) ? g('evS') : 'مرفقة', dno: g('evD').slice(0, 16), holder: ['المدعون', 'الخصم', 'الغير'].includes(g('evH')) ? g('evH') : 'المدعون', holderName: g('evHN').slice(0, 120), addr: g('evA').slice(0, 160), at: new Date().toISOString().slice(0, 10) });
    save(); A.close(); render(); toast('أُضيفت البينة إلى ملف القضية');
  };
  A.evDel = v => {
    const [kid, eid] = String(v).split('|'), k = caseOf(kid); if (!k || !confirm('حذف هذه البينة من ملف القضية؟')) return;
    k.evid = (k.evid || []).filter(e => e.id !== eid); save(); render();
  };
  document.addEventListener('change', e => {
    const t = e.target && e.target.closest && e.target.closest('[data-ev-st]'); if (!t) return;
    const [kid, eid] = String(t.getAttribute('data-ev-st')).split('|'), k = caseOf(kid), x = k && (k.evid || []).find(q => q.id === eid);
    if (!x || !STS.includes(t.value)) return; x.status = t.value; save(); render();
  });
  const c0 = window.caseTab;
  if (typeof c0 === 'function') window.caseTab = k => S.caseTab === 'evid' ? view(k) : c0(k);
  window.EVID = { check, view };
})();

/* ── قائمة وحصر بينات الجهة المدعية (قالب المحكمة) + التحقق الآلي من وجود البينة في ملف القضية ── */
(function () {
  'use strict';
  if (typeof S === 'undefined' || typeof A === 'undefined' || !window.EVID) return;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /* السند القانوني الذي يُختم به الحصر (بنص المحامي) */
  const BASIS = 'تُقدم هذه القائمة سنداً لأحكام المادة (72) من قانون البينات رقم 4 لسنة 2001';
  const BASIS_DOCS = 'وذلك سنداً للمواد (28) و(29) و(34) من قانون البينات رقم 4 لسنة 2001';
  const caseOf = id => (typeof cases !== 'undefined' ? cases : []).find(c => String(c.id) === String(id));
  /* مطابقة البينة بمستندات القضية: بالرقم (D1) أولاً، ثم بالاسم (جذور الكلمات المعبّرة) — مطابقة تقريبية فيراجعها المحامي */
  const CANON = [[/رواتب|راتب|أجور|أجر|قسيم|قسائم/, 'راتب'], [/وفاة/, 'وفاة'], [/طبي|طبية|لجنة/, 'طبي'], [/وكالة|توكيل/, 'وكالة'], [/إرث|وراثة/, 'إرث'], [/محضر|شرطة|ضبط/, 'محضر'], [/عمل|توظيف|تعيين/, 'عمل'], [/تأمين|بوليصة/, 'تأمين'], [/شيك/, 'شيك'], [/فاتورة|فواتير/, 'فاتورة'], [/إيجار|ايجار/, 'إيجار'], [/إنذار|إخطار|اخطار|إشعار/, 'إنذار'], [/هوية|جواز/, 'هوية'], [/ملكية|طابو|كوشان/, 'ملكية'], [/مراسل|رسائل|رسالة/, 'مراسلات']];
  const WEAK = /^(?:عقد|تقرير|شهادة|كشف|كشوف|وثيقة|صورة|مستند|حجة|نسخة|اصل|أصل|مصدق\w*|رسمي\w*|خاصة|عامة|قانونية|شرعي\w*|أصلية|المرحوم|المتوفى|لدى|من|في|على|عن|الى|إلى|و)$/;
  function toks(s) {
    const out = new Set();
    String(s || '').replace(/[()«»"'،؛:,.\-–—_\/\\]/g, ' ').split(/\s+/).filter(Boolean).forEach(w => {
      const c = CANON.find(([rx]) => rx.test(w)); if (c) { out.add(c[1]); return }
      w = w.replace(/^ال/, ''); if (w.length >= 3 && !WEAK.test(w)) out.add(w);
    });
    return out;
  }
  function match(e, list) {
    const dn = String(e.dno || '').trim().toUpperCase();
    if (dn) { const d = list.find(x => x.bnNo && ('D' + x.bnNo) === dn); if (d) return d }
    const et = toks(e.name); if (!et.size) return null;
    const need = Math.min(2, et.size); let best = null, bs = 0;
    list.forEach(d => { const dt = toks((d.kind || '') + ' ' + (d.title || '')); let s = 0; et.forEach(t => { if (dt.has(t)) s++ }); if (s > bs) { bs = s; best = d } });
    return bs >= need ? best : null;
  }
  const tagOf = d => d.bnNo ? 'D' + d.bnNo : '«' + (d.title || 'مستند') + '»';
  const PH = '[................]';
  function build(k, verify) {
    const E = Array.isArray(k.evid) ? k.evid : [], dk = (typeof docs !== 'undefined' ? docs : []).filter(d => d.k === k.id);
    const mine = E.filter(e => e.kind === 'مستند' && (!e.holder || e.holder === 'المدعون'));
    const others = E.filter(e => e.kind === 'مستند' && e.holder && e.holder !== 'المدعون');
    const wit = E.filter(e => e.kind === 'شهادة'), exp = E.filter(e => e.kind === 'خبرة');
    let att = 0;
    const li1 = mine.map((e, i) => {
      const d = verify ? match(e, dk) : null; if (d) att++;
      const mark = !verify ? '' : d ? ` <span class="ev-ok">✓ مرفقة في ملف القضية (${esc(tagOf(d))}).</span>` : ` <span class="ev-no2">⚠ غير مرفقة في ملف القضية. يرجى رفعها.</span>`;
      return `<li><b>المبرز م/${i + 1}:</b> ${esc(e.name)}${e.purpose ? '، وذلك لإثبات ' + esc(e.purpose) : ''}.${mark}</li>`;
    }).join('') || `<li class="ev-empty">لا بينات خطية مسجّلة بعد.</li>`;
    const groups = {}; others.forEach(e => { const h = (e.holder === 'الخصم' ? 'الخصم ' : 'الغير ') + (e.holderName || '[الحائز]'); (groups[h] = groups[h] || []).push(e) });
    const li2 = Object.keys(groups).map((h, i) => `<li><b>تحت يد ${esc(h.replace(/^(الخصم|الغير) /, ''))}:</b> ${groups[h].map(e => esc(e.name) + (e.purpose ? ' (لإثبات ' + esc(e.purpose) + ')' : '')).join('، ')}.</li>`).join('');
    const ord = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر'];
    const w = wit.map((e, i) => `<p><b>الشاهد ${ord[i] || (i + 1)}:</b> ${esc(e.name || '[الاسم الرباعي]')}<br>العنوان الكامل: ${esc(e.addr || PH)}<br>موضوع الشهادة: ${esc(e.purpose || PH)}</p>`).join('') || `<p class="ev-empty">لا شهود مسجّلون بعد.</p>`;
    const x = exp.map(e => `<li>${esc(e.name)}${e.purpose ? ' — ' + esc(e.purpose) : ''}.</li>`).join('') || `<li class="ev-empty">لا طلبات خبرة أو معاينة مسجّلة بعد.</li>`;
    const miss = verify ? mine.length - att : 0;
    const sum = !verify || !mine.length ? '' : miss ? `<div class="ev-alert bad" role="alert">⚠ ${miss} من ${mine.length} بينة خطية غير مرفقة في ملف القضية. ارفعها في تبويب «المستندات» قبل الإيداع.</div>` : `<div class="ev-alert good">✓ كل البينات الخطية (${mine.length}) مرفقة في ملف القضية.</div>`;
    const html = `${sum}<div class="ev-paper"><p style="text-align:center"><b>لدى محكمة ${esc(typeof k.court === 'string' && k.court ? k.court : '[اسم المحكمة]')} الموقرة</b></p>
<p><b>الدعوى الحقوقية رقم:</b> ${esc(k.no || '[...... / ......]')}</p><p><b>المدعون:</b> [أسماء المدعين وصفاتهم كما وردت في لائحة الدعوى]</p><p><b>وكيلهم المحامي:</b> ${PH}</p><p><b>المدعى عليهم:</b> [الأسماء والصفات الواردة في لائحة الدعوى]</p><p><b>موضوع الدعوى:</b> ${esc(k.subject || '[...]')}</p>
<h3>قائمة وحصر بينات الجهة المدعية</h3>
<p>تتقدم الجهة المدعية بواسطة وكيلها بقائمة بيناتها التي ترغب في الاستناد إليها لإثبات الوقائع الواردة في لائحة الدعوى، وذلك على النحو الآتي:</p>
<h4>أولاً: البينات الخطية الموجودة تحت يد المدعين</h4><ol class="ev-ol">${li1}</ol>
<p><b>ملاحظة:</b> لا تُدرج أي ورقة ضمن هذه الحافظة ولا يُمنح لها رقم مبرز نهائي إلا إذا كانت موجودة فعلاً وتقرر تقديمها بعد مراجعتها.</p>
<h4>ثانياً: البينات الخطية الموجودة تحت يد الخصوم أو الغير</h4>${li2 ? `<p>تلتمس الجهة المدعية اتخاذ الإجراءات القانونية المناسبة للحصول على البينات الآتية وإبرازها، ${BASIS_DOCS}:</p><ol class="ev-ol">${li2}</ol>` : '<p class="ev-empty">لا بينات تحت يد الخصوم أو الغير مسجّلة بعد.</p>'}
<h4>ثالثاً: البينات الشخصية</h4><p>تلتمس الجهة المدعية سماع شهادة الشهود الآتي بيانهم بعد استكمال بياناتهم:</p>${w}
<h4>رابعاً: طلبات الخبرة والكشف والمعاينة</h4><p>تلتمس الجهة المدعية، عند الاقتضاء ووفق ما تقرره المحكمة، وذلك سنداً لأحكام المواد (150) وما بعدها من قانون البينات رقم 4 لسنة 2001:</p><ol class="ev-ol">${x}</ol>
<h4>خامساً: الطلبات</h4><p>تلتمس الجهة المدعية من المحكمة الموقرة:</p><ol class="ev-ol"><li>قبول قائمة البينات وحافظة المستندات المقدمة وفق الأصول.</li><li>تمكينها من تقديم البينات الواردة في القائمة وسماع الشهود المحددين فيها وفق الإجراءات القانونية.</li><li>اتخاذ الإجراءات المناسبة بشأن المستندات المحددة الموجودة تحت يد الخصوم أو الغير.</li><li>الفصل في طلبات الخبرة والكشف والمعاينة بحسب لزومها للفصل في الدعوى.</li><li>حفظ حقوق الجهة المدعية المتعلقة بالبينات المستجدة في الحدود التي يجيزها القانون.</li></ol>
<p class="ev-basis">${esc(BASIS)}.</p><p>وتفضلوا بقبول الاحترام.</p>
<p><b>وكيل الجهة المدعية</b><br>المحامي: ${PH}<br>التوقيع: ${PH}<br>التاريخ: ${PH}</p></div>`;
    return { html, n: mine.length, att, miss };
  }
  function css() {
    if (document.getElementById('evd-css')) return;
    const s = document.createElement('style'); s.id = 'evd-css';
    s.textContent = `.ev-paper{background:#fff;color:#111;border:1px solid var(--line,#ddd);border-radius:12px;padding:22px 28px;line-height:2;font-size:15px}.ev-paper h3{text-align:center;font-size:19px;margin:16px 0 8px}.ev-paper h4{margin:16px 0 4px;font-size:15.5px}
.ev-ol{margin:4px 0;padding-inline-start:20px}.ev-ol li{margin:4px 0}.ev-ok{color:#1f7a45;font-weight:700;font-size:13px}.ev-no2{color:#c0271b;font-weight:700;font-size:13px}.ev-empty{color:#888}.ev-basis{margin-top:14px;font-weight:700}
.ev-alert{border-radius:12px;padding:12px 16px;border:1px solid;border-inline-start-width:5px;font-weight:600;line-height:1.8;margin-bottom:10px}.ev-alert.bad{background:rgba(220,53,69,.10);border-color:#d33}.ev-alert.good{background:rgba(40,160,90,.10);border-color:#2a9d5c}`;
    document.head.appendChild(s);
  }
  let CUR = null;
  A.evDoc = id => {
    const k = caseOf(id); if (!k) return; CUR = id; css();
    const r = build(k, true);
    document.getElementById('modal').innerHTML = `<div class="modal-bg" data-act="close"><div class="modal" role="dialog" aria-modal="true" aria-label="قائمة وحصر البينات" style="max-width:900px;max-height:92vh;overflow:auto"><div class="head"><h2>قائمة وحصر البينات · ${esc(k.no || '')}</h2><button type="button" class="btn sm" data-act="close">إغلاق</button></div>
<p class="m">مولَّدة من بينات القضية. التحقق من الإرفاق يطابق اسم البينة أو رقمها (مثل D1) مع مستندات القضية، فراجعه قبل الإيداع.</p>${r.html}
<div class="ev-bar" style="margin-top:12px;display:flex;gap:8px"><button type="button" class="btn pri" data-act="evDocPrint">طباعة / حفظ مستند ثابت التنسيق</button><button type="button" class="btn" data-act="close">إغلاق</button></div></div></div>`;
  };
  A.evDocPrint = () => {
    const k = caseOf(CUR); if (!k) return; const r = build(k, false);
    const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0'; document.body.appendChild(f);
    const w = f.contentWindow; w.document.open();
    w.document.write(`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>قائمة وحصر البينات</title><style>@page{size:A4;margin:18mm}body{font-family:'Cairo','Tahoma',sans-serif;direction:rtl;color:#111;font-size:13pt;line-height:2}h3{text-align:center;font-size:16pt}h4{font-size:13.5pt;margin:14px 0 2px}.ev-ol{padding-inline-start:20px}.ev-empty{color:#555}.ev-basis{font-weight:700}p{margin:4px 0}</style></head><body>${r.html}</body></html>`);
    w.document.close(); setTimeout(() => { try { w.focus(); w.print() } catch (e) { } setTimeout(() => f.remove(), 60000) }, 400);
  };
  window.EVID.build = build;
})();

/* ── سجل تصنيف اللوائح والمستندات (Smart Routing — الجزء الأول: الوسوم) ──
   كل عنصر: key (مفتاح القالب/النوع في الخادم)، title، type، stage، location (قائمة مواقع)، requires_case، planned (غير مبني بعد).
   لا يغيّر أي شاشة؛ الشاشات تقرأ منه في الجزء الثاني. */
(function () {
  'use strict';
  const LAB = 'مختبر الحجة', CF = 'ملف القضية - المستندات', BR = 'عقل القضية', DR = 'مركز الصياغة';
  const ST = { open: 'بدء الخصومة', nego: 'التفاوض', plead: 'المرافعة', appeal: 'الطعن', admin: 'الإدارية', exec: 'التنفيذ', free: 'عقود مستقلة', any: 'تحليل (كل المراحل)' };
  const R = (key, title, type, stage, location, requires_case, planned) => ({ key, title, type, stage, location, requires_case: !!requires_case, planned: !!planned });
  const REG = [
    /* بدء الخصومة */
    R('claim', 'لائحة دعوى', 'لائحة', ST.open, [LAB, CF], false),
    R('reply', 'لائحة جوابية', 'لائحة', ST.open, [LAB, CF], true),
    R('intervention', 'لائحة تدخل', 'لائحة', ST.open, [LAB, CF], true, true),
    R('proof_list', 'حصر بينات', 'لائحة', ST.open, [LAB, CF, BR], true),
    /* التفاوض */
    R('notice', 'إنذار عدلي', 'إنذار', ST.nego, [LAB, CF], false),
    R('settlement', 'عرض تسوية', 'مراسلة', ST.nego, [LAB, CF], false),
    R('contract_settle', 'عقد صلح', 'عقد', ST.nego, [DR, CF], false),
    R('contract_tribal', 'صلح عشائري', 'عقد', ST.nego, [DR, CF], false),
    R('contract_final', 'تسوية نهائية', 'عقد', ST.nego, [DR, CF], false),
    /* المرافعة */
    R('memo', 'مذكرة دفاع', 'مذكرة', ST.plead, [BR, CF], true),
    R('defense_memo', 'مذكرة دفاع', 'مذكرة', ST.plead, [BR, CF], true),
    R('reply_memo', 'رد على مذكرة الخصم', 'مذكرة', ST.plead, [BR, CF], true),
    R('defenses', 'قائمة الدفوع', 'مذكرة', ST.plead, [BR, CF], true),
    R('closing_memo', 'مذكرة مرافعة ختامية', 'مذكرة', ST.plead, [BR, CF], true, true),
    R('adjourn', 'طلب تأجيل جلسة', 'طلب', ST.plead, [BR, CF], true),
    R('hearing_prep', 'ورقة تحضير الجلسة', 'مذكرة', ST.plead, [BR, CF], true),
    /* الطعن */
    R('appeal', 'لائحة استئناف', 'لائحة', ST.appeal, [BR, CF], true),
    R('contract_appeal', 'لائحة استئناف', 'لائحة', ST.appeal, [BR, CF], true),
    R('cassation', 'لائحة نقض', 'لائحة', ST.appeal, [BR, CF], true, true),
    R('reconsideration', 'التماس إعادة نظر', 'لائحة', ST.appeal, [BR, CF], true, true),
    R('stay_exec', 'طلب وقف تنفيذ', 'طلب', ST.appeal, [BR, CF], true, true),
    /* التنفيذ */
    R('contract_exec_renew', 'طلب تجديد تنفيذ', 'طلب', ST.exec, [BR, CF], true),
    R('contract_exec_defer', 'طلب تأجيل تنفيذ', 'طلب', ST.exec, [BR, CF], true),
    /* الإدارية */
    R('contract_fee', 'اتفاقية أتعاب محاماة', 'عقد', ST.admin, [DR, CF], false),
    R('contract_poa', 'وكالة خاصة', 'عقد', ST.admin, [DR, CF], false),
    R('contract_poa_litig', 'وكالة بالتقاضي', 'عقد', ST.admin, [DR, CF], false),
    R('contract_poa_money', 'وكالة باستلام أموال', 'عقد', ST.admin, [DR, CF], false),
    R('contract_gpoa', 'وكالة عامة', 'عقد', ST.admin, [DR, CF], false),
    R('receipt', 'إيصال قبض', 'مستند', ST.admin, [DR, CF], false, true),
    R('client_update', 'تقرير حالة القضية', 'مراسلة', ST.admin, [BR, CF], true),
    R('client_summary', 'ملخص للموكل', 'مراسلة', ST.admin, [BR, CF], true),
    /* عقود مستقلة (خارج الخصومة) */
    ...[['contract_lease', 'عقد إيجار'], ['contract_sale', 'عقد بيع'], ['contract_partner', 'عقد شراكة'], ['contract_company', 'عقد تأسيس شركة'], ['contract_rescind', 'اتفاقية فسخ بالتراضي'], ['contract_debt', 'إقرار بدين'], ['contract_assoc', 'عقد تأسيس جمعية'], ['contract_employment', 'عقد عمل'], ['contract_works', 'عقد مقاولة'], ['contract_marriage', 'عقد زواج'], ['contract_will', 'وصية / وقف']].map(([k, t]) => R(k, t, 'عقد', ST.free, [DR, CF], false)),
    /* أدوات التحليل: في المختبر، تخدم كل المراحل */
    ...[['research', 'مذكرة بحث'], ['consult', 'استشارة قانونية'], ['notes', 'ملاحظات'], ['forecast', 'توقع نتيجة الدعوى'], ['opp_sim', 'محاكاة الخصم'], ['evid_map', 'خريطة الأدلة'], ['settle_alt', 'بدائل التسوية'], ['confront', 'المواجهة (ثلاث مذكرات)'], ['form_check', 'فحص أخطاء الشكل'], ['proof_plan', 'خطة إثبات']].map(([k, t]) => R(k, t, 'بحث', ST.any, [LAB, CF], false))
  ];
  /* الأدوات الأساسية التي تبقى ظاهرة في الصف الرئيسي للمختبر؛ الباقي ينتقل إلى «المزيد» (يُطبَّق في الجزء الثاني) */
  const PRIMARY = { [LAB]: ['claim', 'reply', 'notice', 'settlement', 'proof_list'], [BR]: ['closing_memo', 'memo', 'appeal', 'cassation', 'stay_exec'], [DR]: ['contract_fee', 'contract_poa', 'contract_poa_litig', 'contract_gpoa', 'contract_poa_money'] };
  const by = k => REG.find(r => r.key === k) || null;
  window.DOCREG = {
    ST, LOC: { LAB, CF, BR, DR }, list: REG, get: by, primary: PRIMARY,
    stage: s => REG.filter(r => r.stage === s),
    at: (loc, opts) => { const o = opts || {}; return REG.filter(r => r.location.includes(loc) && (o.planned || !r.planned)); },
    isPrimary: (loc, key) => (PRIMARY[loc] || []).includes(key),
    summary: () => { const o = {}; REG.forEach(r => { (o[r.stage] = o[r.stage] || []).push(r.title + (r.planned ? ' (غير مبني بعد)' : '')) }); return o }
  };
})();

/* ── التوجيه الذكي (الجزء الثاني): ما ليس أساسياً في الموقع ينتقل إلى «المزيد» دون حذفه ── */
(function () {
  'use strict';
  const R = window.DOCREG; if (!R || typeof document === 'undefined') return;
  const DOCK_KEY = { defense: 'memo', settle: 'settlement', sett: 'settlement' }, ACT_KEY = { mkBayDock: 'proof_list', trioConf: 'confront' };
  let OPEN = {}; try { OPEN = window.__rtOpen = window.__rtOpen || {} } catch (e) { }
  function css() {
    if (document.getElementById('rt-css')) return;
    const s = document.createElement('style'); s.id = 'rt-css';
    s.textContent = `.rt-more{margin-top:10px;border:1px dashed var(--line,#d9cfb6);border-radius:12px;padding:6px 10px}.rt-more>summary{cursor:pointer;font-weight:700;font-size:13px;padding:4px 2px}.rt-more-body{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.rt-more-body.dcg{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:14px}`;
    document.head.appendChild(s);
  }
  function box(nodes, parent, label, cls, id) {
    if (!nodes.length) return;
    css(); const d = document.createElement('details'); d.className = 'rt-more'; d.dataset.rt = id; if (OPEN[id]) d.open = true;
    d.addEventListener('toggle', () => { OPEN[id] = d.open });
    const sm = document.createElement('summary'); sm.textContent = label + ' (' + nodes.length + ')'; d.appendChild(sm);
    const b = document.createElement('div'); b.className = 'rt-more-body' + (cls ? ' ' + cls : ''); nodes.forEach(n => b.appendChild(n)); d.appendChild(b); parent.appendChild(d);
  }
  function tpl(html) { const t = document.createElement('template'); t.innerHTML = html; return t.content }
  /* مختبر الحجة: أزرار لوحة ما بعد التحليل */
  R.regroupDock = function (html) {
    if (!html) return html;
    try {
      const f = tpl(html), aside = f.firstElementChild; if (!aside) return html; const more = [];
      aside.querySelectorAll('button.mk-dk').forEach(b => {
        let k = ACT_KEY[b.dataset.act] || String(b.dataset.v || '').replace(/^doc_/, ''); if (!k) return; k = DOCK_KEY[k] || k;
        const r = R.get(k); if (!r) return; if (!R.isPrimary(R.LOC.LAB, k)) more.push(b);
      });
      more.forEach(b => b.remove());
      aside.querySelectorAll('.mk-dkg').forEach(g => { if (!g.querySelector('button')) g.remove() });
      box(more, aside, 'المزيد', '', 'dock'); return aside.outerHTML;
    } catch (e) { return html }
  };
  /* مركز الصياغة: العقود والوكالات والأتعاب ظاهرة؛ لوائح المحاكم والطلبات إلى «المزيد» */
  R.regroupDC = function (html) {
    if (!html) return html;
    try {
      const f = tpl(html), root = f.firstElementChild; if (!root) return html;
      const cards = [...root.querySelectorAll('.dc-card')].filter(c => { const b = c.querySelector('[data-v]'); const k = b ? String(b.dataset.v).split('|')[0] : ''; const r = R.get(k); return r && !r.location.includes(R.LOC.DR) });
      const g = root.querySelector('.dc-grid'); if (g) { cards.forEach(c => c.remove()); box(cards, g.parentNode, 'المزيد من النماذج', 'dcg', 'dc1') }
      const ts = [...root.querySelectorAll('.dc-tpl')].filter(b => /^[BC]/.test(String(b.dataset.v || '')));
      const tp = root.querySelector('.dc-tpls'); if (tp) { ts.forEach(c => c.remove()); box(ts, tp.parentNode, 'لوائح وطلبات ومحاضر (للمحاكم)', 'dct', 'dc2') }
      return root.outerHTML;
    } catch (e) { return html }
  };
})();

/* ── «المطلوب الآن» في عقل القضية: يقترح اللوائح المناسبة بحسب مرحلة القضية (k.step) ── */
(function () {
  'use strict';
  const R = window.DOCREG; if (!R) return;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const phase = s => s <= 1 ? 'جديدة' : s <= 3 ? 'قيد المرافعة' : 'صدر حكم';
  function keys(k) {
    const ph = phase(+k.step || 0), role = String(k.role || ''), app = /مستأنف|مميز|طاعن/.test(role) || /استئناف/.test(String(k.type || ''));
    if (ph === 'جديدة') return app ? ['appeal', 'proof_list'] : (/^مدع(ٍ|ي|ية|ين)\s*$/.test(role.trim()) ? ['claim', 'notice', 'proof_list'] : ['reply', 'proof_list']);
    if (ph === 'قيد المرافعة') return ['proof_list', 'memo', 'reply_memo', 'closing_memo'];
    return ['appeal', 'cassation', 'stay_exec', 'contract_exec_renew'];
  }
  R.nowKeys = keys; R.casePhase = k => phase(+k.step || 0);
  R.nowCard = function (k) {
    if (!k) return '';
    const ph = phase(+k.step || 0), items = keys(k).map(key => R.get(key)).filter(Boolean);
    const li = items.map(r => {
      const where = r.key === 'proof_list' ? `<button type="button" class="btn sm" data-act="caseTab" data-v="evid">فتح تبويب البينات</button>` : r.planned ? '' : `<button type="button" class="btn sm" data-act="nav" data-v="makanz">فتح مختبر الحجة</button>`;
      return `<li>${esc(r.title)} ${r.planned ? '<small style="color:#b26a00">(غير مبنية بعد)</small>' : where}</li>`;
    }).join('');
    return `<section class="rt-now" aria-label="المطلوب الآن" style="border:1px solid #C9A24A;background:#fffaf0;border-radius:14px;padding:10px 14px;margin-bottom:10px"><b>🎯 المطلوب الآن · مرحلة القضية: ${esc(ph)}</b><span class="m" style="display:block;font-size:12.5px">${esc(String(k.stage || ''))}${k.stage ? ' · ' : ''}اقتراح بحسب المرحلة، والقرار للمحامي</span><ul style="margin:6px 0 0;padding-inline-start:18px;line-height:2.1">${li}</ul></section>`;
  };
})();
