/* 1.1.27 — «غرفة القرار القانوني» (اعتماد المشرف 2026-11-17 12:41؛ الهيكل مطابق لنموذج المشرف misbar_decision_workspace.html):
   رأس بعنوان ومؤشرات، قائمة جانبية بثمانية أقسام مرقمة، محتوى، ولوحة «توثيق الحقيقة». التقرير القديم كاملاً تحت القسم 09.
   لا يغيّر makanz.js: يلفّ V.makanz ويحقن الغرفة بعد وسم فتح قسم النتيجة (الوسم لا يُغيَّر)، ويخفي بقية القسم بالتنسيق ما دام القسم ليس «التقرير الكامل».
   البيانات: result.direct (lib/direct-answers.js) والحالة يفرضها الخادم؛ وبقية الأقسام من result.comprehensive كما يخرجه المحرك. لا نسب مئوية. */
(function () {
  'use strict';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] }) };
  var arr = function (v) { return Array.isArray(v) ? v : [] };
  var txt = function (x) { return x == null ? '' : typeof x === 'string' ? x : String(x.text || x.fact || x.item || x.description || x.claim || '') };
  var ST = { tab: 'answers' };
  var LR=typeof window!=='undefined'?window.MQ_LR050:require('./legal-review-050.js');
  var TABS = [['answers', '◈ الأجوبة المباشرة', '01'], ['map', '◇ خريطة الاستدلال', '02'], ['proof', '▤ حُجّة مثبتة / سند', '03'], ['evidence', '▦ خريطة الأدلة', '04'], ['opponent', '⚔ محاكي الخصم', '05'], ['procedure', '◷ الاختصاص والإجراءات', '06'], ['opinion', '▣ محرر الرأي القانوني', '07'], ['tasks', '✓ خطة العمل والاعتماد', '08'], ['full', '☰ التقرير الكامل', '09']];
  var PILL = { grounded: 'ok', conditional: 'warn', cannot: 'danger', unanswered: 'danger' };
  var CSS = '<style>.ws-root{--navy:#10263e;--gold:#c6a15a;--ink:#223449;--muted:#637385;--line:#dce2e6;margin:0 0 14px;color:var(--ink);font-size:15px;line-height:1.8}' +
    '.ws-hero{display:flex;justify-content:space-between;gap:14px;align-items:center;flex-wrap:wrap}.ws-eyebrow{color:#8e6c2f;font-size:12px;font-weight:700}.ws-hero h2{font-size:21px;margin:2px 0;color:var(--navy)}.ws-sub{color:var(--muted);margin:0}' +
    '.ws-pill{display:inline-block;padding:3px 10px;border-radius:30px;font-size:12px;font-weight:700;background:#e7eef4;color:#315d80}.ws-pill.warn{background:#fff1d7;color:#925d08}.ws-pill.danger{background:#fae7e7;color:#a33737}.ws-pill.ok{background:#e2f2e9;color:#166747}' +
    '.ws-metrics{display:grid;grid-template-columns:repeat(5,1fr);gap:10px;margin:14px 0}.ws-metric{background:#fff;border:1px solid var(--line);border-radius:12px;padding:10px 14px}.ws-metric strong{font-size:22px;display:block;color:var(--navy)}.ws-metric span{font-size:12px;color:var(--muted)}' +
    '.ws-layout{display:grid;grid-template-columns:220px minmax(0,1fr) 270px;gap:14px;align-items:start}.ws-panel{background:#fff;border:1px solid var(--line);border-radius:14px}' +
    '.ws-side{padding:14px;position:sticky;top:10px}.ws-side h3{font-size:14px;margin:0 0 10px}.ws-nav{display:block;width:100%;text-align:start;padding:9px 11px;border:0;background:transparent;color:#45566b;border-radius:8px;margin-bottom:3px;font:inherit;cursor:pointer}' +
    '.ws-nav:hover,.ws-nav.on{background:#e9eff3;color:#123c59;font-weight:700}.ws-nav .num{float:inline-end;color:#8a99a5;font-weight:400}.ws-nav:focus-visible,.ws-root summary:focus-visible{outline:3px solid var(--gold);outline-offset:2px}' +
    '.ws-div{height:1px;background:var(--line);margin:13px 0}.ws-tiny{font-size:12px;color:var(--muted);margin:4px 0}' +
    '.ws-sec{display:none;padding:20px}.ws-sec.on{display:block}.ws-sec>h3{font-size:19px;margin:0 0 4px;color:var(--navy)}.ws-sec h4{font-size:15px;margin:18px 0 8px}.ws-lead{color:var(--muted);margin:0 0 15px}' +
    '.ws-summary{border-inline-start:4px solid var(--gold);background:#fdfaf3;padding:15px;border-radius:9px;margin-bottom:14px}.ws-summary strong{color:#7e5a22;display:block}' +
    '.ws-q{border:1px solid var(--line);border-radius:12px;margin:12px 0;overflow:hidden}.ws-qh{display:flex;align-items:center;gap:10px;padding:12px 15px;background:#f9fafb;flex-wrap:wrap}.ws-qh strong{flex:1;min-width:180px}' +
    '.ws-idx{width:29px;height:29px;border-radius:50%;background:var(--navy);color:#fff;display:grid;place-items:center;flex:none}.ws-ans{padding:13px 16px;font-size:16px;font-weight:700}.ws-qb{padding:0 16px 14px}' +
    '.ws-row{border-top:1px dashed var(--line);padding:9px 0;display:grid;grid-template-columns:104px 1fr;gap:12px}.ws-row>label{color:var(--muted);font-size:12px;font-weight:700;padding-top:3px}.ws-row p{margin:0}' +
    '.ws-cite{border:1px solid var(--line);border-radius:9px;background:#fafbfc;margin:0 0 6px;padding:6px 10px}.ws-cite.weak{background:#fff8e9;border-color:#ecd7a6}.ws-cite summary{cursor:pointer;font-weight:600}' +
    '.ws-quote{border-inline-start:3px solid var(--gold);background:#f7f5ef;padding:10px 13px;margin:8px 0 4px;font-size:14px;white-space:pre-wrap}.ws-quote mark{background:#ffe9a8;padding:0 2px;border-radius:3px}' +
    '.ws-grid2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.ws-tile{border:1px solid var(--line);padding:14px;border-radius:11px;background:#fff}.ws-tile h4{margin:0 0 6px}.ws-tile p{margin:0 0 4px;color:#526477}' +
    '.ws-flag{border-inline-start:3px solid #e4b14d;padding:9px 12px;background:#fff8e9;border-radius:7px;margin:10px 0}.ws-flag.danger{border-color:#c25a5a;background:#fff1f1}.ws-flag.ok{border-color:#58a37f;background:#eef7f1}' +
    '.ws-tw{overflow:auto}.ws-root table{width:100%;border-collapse:collapse;font-size:13px}.ws-root th,.ws-root td{padding:10px;text-align:start;border-bottom:1px solid var(--line);vertical-align:top}.ws-root th{background:#f2f5f7;color:#42536a}' +
    '.ws-step{display:flex;gap:12px;border-bottom:1px solid var(--line);padding:11px 0}.ws-step:last-child{border:0}.ws-stepn{background:#e7eef3;color:#24516d;border-radius:9px;width:31px;height:31px;display:grid;place-items:center;flex:none;font-weight:700}.ws-step p{margin:2px 0;color:#667587}' +
    '.ws-check{display:flex;gap:10px;align-items:flex-start;padding:8px;border-bottom:1px solid var(--line)}.ws-check input{margin-top:8px}.ws-src{border:1px solid var(--line);border-radius:10px;padding:9px;margin:8px 0;background:#fafbfc}.ws-src strong{display:block;font-size:13px}.ws-src p{font-size:12px;margin:3px 0;color:#58677a}' +
    '.ws-status{font-size:12.5px;color:#536b7c;background:#e9eff3;border-radius:9px;padding:9px 12px;margin:12px 0}.ws-list{margin:6px 0;padding-inline-start:22px}.ws-list li{margin-bottom:7px}.ws-empty{color:var(--muted);font-size:14px}' +
    '#mkOut:has(>.ws-root.ws-hide)>*:not(.ws-root):not(.mk-oh){display:none!important}' +
    '@media(max-width:1200px){.ws-layout{grid-template-columns:190px minmax(0,1fr)}.ws-right{grid-column:1/-1;position:static}}' +
    '@media(max-width:760px){.ws-layout{display:flex;flex-direction:column}.ws-side{position:static;width:100%}.ws-left{display:flex;overflow-x:auto;gap:4px;padding:8px}.ws-left h3,.ws-left .ws-div,.ws-left .ws-tiny{display:none}.ws-nav{white-space:nowrap;width:auto;margin:0}.ws-metrics{grid-template-columns:repeat(2,1fr)}.ws-grid2{grid-template-columns:1fr}.ws-row{grid-template-columns:1fr;gap:3px}.ws-sec{padding:14px}}' +
    '@media print{.ws-left,.ws-right{display:none}.ws-layout{display:block}.ws-sec{display:block!important;break-before:page}.ws-sec:first-child{break-before:auto}#mkOut:has(>.ws-root.ws-hide)>*{display:block!important}}</style>';

  /* البند المنطبق (مثل 1/ز) يُظلَّل داخل نص المادة الكامل */
  function markClause(text, clause) {
    var t = esc(text), m = String(clause || '').match(/[ء-ي](?=[^ء-ي]*$)/);
    if (!m) return t;
    var re = new RegExp('(^|\\s)(' + m[0] + '[\\u200c\\u200f\\s]*\\.\\s*[^.]{3,400}\\.?)');
    return t.replace(re, function (_, a, b) { return a + '<mark>' + b + '</mark>' });
  }
  function pill(k, label) { return '<span class="ws-pill ' + (k || '') + '">' + esc(label) + '</span>' }
  function cite(c) {
    return '<details class="ws-cite' + (c.fit === 'weak' ? ' weak' : '') + '"><summary>المادة ' + esc(c.article) + (c.clause ? ' (' + esc(c.clause) + ')' : '') + ' — ' + esc(c.law) + (c.fit === 'weak' ? ' ' + pill('warn', 'لا تطابق هذا الجواب') : '') + '</summary>' +
      (c.note ? '<div class="ws-tiny">' + esc(c.note) + '</div>' : '') + (c.text ? '<div class="ws-quote">' + markClause(c.text, c.clause) + '</div>' : '<div class="ws-tiny">نص المادة غير متاح في القاعدة.</div>') + '</details>';
  }
  function row(label, html) { return html ? '<div class="ws-row"><label>' + label + '</label><div>' + html + '</div></div>' : '' }
  function tree(j) { return j ? '<p>' + esc(j.summary) + '</p>' + (arr(j.steps).length ? '<ol class="ws-list">' + j.steps.map(function (s) { return '<li><b>' + esc(s.q) + '</b> ' + esc(s.a) + '</li>' }).join('') + '</ol>' : '') : '' }
  function qcard(x) {
    var sanad = arr(x.cites).map(cite).join('') + arr(x.dropped).map(function (d) { return '<div class="ws-tiny">المادة ' + esc(d.article) + ' (' + esc(d.source_id) + '): ' + esc(d.note) + '</div>' }).join('');
    if (!arr(x.cites).length) sanad = pill('danger', 'لم يُسترجع نص مطابق') + sanad;
    return '<div class="ws-q"><div class="ws-qh"><span class="ws-idx">' + x.n + '</span><strong>' + esc(x.q) + '</strong>' + pill(PILL[x.status] || 'danger', x.status_label) + '</div>' +
      '<div class="ws-ans">' + esc(x.answer) + '</div><div class="ws-qb">' + row('وجه الاستدلال', x.why ? '<p>' + esc(x.why) + '</p>' : '') + row('السند', sanad) + row('شجرة الاختصاص', tree(x.jurisdiction)) +
      row('يتوقف على', x.contested ? '<p>' + esc(x.contested) + '</p>' : '') + row('المطلوب', x.missing ? '<p>' + esc(x.missing) + '</p>' : '') + row('الإجراء', x.action ? '<p>' + esc(x.action) + '</p>' : '') + '</div></div>';
  }
  function gateBox(d) {
    return d.gate && d.gate.ok ? '<div class="ws-flag ok"><b>كل الأجوبة لها سند مطابق.</b> يبقى الاعتماد قرار المحامي بعد مراجعة النصوص والأدلة.</div>'
      : '<div class="ws-flag danger"><b>بوابة الاعتماد: غير مجتازة.</b> ' + esc(arr(d.gate && d.gate.blockers).join('؛ ')) + '. لا يُبنى إجراء على جواب غير مسند قبل حسمه.</div>';
  }
  function countsLine(c) { return [c.grounded ? c.grounded + ' مسند بنص' : '', c.conditional ? c.conditional + ' مشروط' : '', c.cannot ? c.cannot + ' لا يمكن الجزم فيه' : '', c.unanswered ? c.unanswered + ' بلا جواب' : ''].filter(Boolean).join('، ') || 'لا أجوبة' }
  function secAnswers(r, d) {
    return '<h3>الجواب القانوني المباشر</h3><p class="ws-lead">النتيجة أولاً، ثم سببها وسندها بنصه الكامل، وما تتوقف عليه، والإجراء التالي.</p>' +
      '<div class="ws-summary"><strong>الخلاصة التنفيذية</strong><p style="margin:4px 0 0">أسئلتك ' + (d.counts.total || 0) + ': ' + countsLine(d.counts) + '. حالة كل جواب يحددها النظام من مطابقة سنده بنص المادة، لا من تقدير النموذج.</p></div>' +
      arr(d.questions).map(qcard).join('') + gateBox(d);
  }
  function citeMap(d) { var map = {}, order = []; arr(d.questions).forEach(function (q) { arr(q.cites).forEach(function (c) { var k = c.source_id + ':' + c.article; if (!map[k]) { map[k] = { c: c, ok: [], weak: [] }; order.push(k) } (c.fit === 'weak' ? map[k].weak : map[k].ok).push(q.n) }) }); return order.map(function (k) { return map[k] }) }
  function secProof(r, d) {
    var L = citeMap(d), none = arr(d.questions).filter(function (q) { return !arr(q.cites).some(function (c) { return c.fit === 'ok' }) });
    return '<h3>مختبر الحُجّة المثبتة</h3><p class="ws-lead">تمييز بين النص الموجود، ووجه انطباقه، والنتيجة التي يمكن الدفاع عنها.</p>' +
      (L.length ? '<div class="ws-grid2">' + L.map(function (x) { var c = x.c; return '<div class="ws-tile"><h4>المادة ' + esc(c.article) + ' ' + (x.ok.length ? pill('ok', 'نص مسترجع ومنطبق') : pill('warn', 'صلة محدودة')) + '</h4><p>' + esc(c.law) + '</p>' +
        (x.ok.length ? '<p><b>تسند:</b> السؤال ' + x.ok.join(' و') + '</p>' : '') + (x.weak.length ? '<p><b>لا تطابق:</b> السؤال ' + x.weak.join(' و') + '</p>' : '') +
        (c.text ? '<details class="ws-cite"><summary>نص المادة كاملاً</summary><div class="ws-quote">' + markClause(c.text, c.clause) + '</div></details>' : '') + '</div>' }).join('') + '</div>' : '<p class="ws-empty">لم يُستشهد بأي مادة في الأجوبة.</p>') +
      (none.length ? '<h4>مسائل بلا سند مطابق</h4>' + none.map(function (q) { return '<div class="ws-flag danger"><b>السؤال ' + q.n + ':</b> ' + esc(q.q) + ' — ' + pill('danger', 'سند ناقص') + '</div>' }).join('') : '') +
      '<div class="ws-status">قاعدة الاعتماد: لا تكون درجة الثقة أعلى من اكتمال الدليل وانطباق السند. لا يولّد النظام نسب نجاح قضائي.</div>';
  }
  function secEvidence(r) {
    var c = r.comprehensive || {}, f = c.facts || {}, est = arr(f.established), asm = arr(f.assumptions), pr = arr(c.proof);
    if (!est.length && !asm.length && !pr.length) return '<h3>خريطة الأدلة والوقائع</h3><p class="ws-empty">لم يُخرج المحرك وقائع مصنفة لهذا السؤال.</p>';
    return '<h3>خريطة الأدلة والوقائع</h3><p class="ws-lead">الثابت مقابل المدّعى، ولكل واقعة جوهرية دليلها ومن يتحمل عبء إثباتها.</p>' +
      '<div class="ws-grid2"><div class="ws-tile"><h4>وارد في الوقائع ' + pill('', est.length + '') + '</h4><ul class="ws-list">' + (est.map(function (x) { return '<li>' + esc(txt(x)) + '</li>' }).join('') || '<li class="ws-empty">لا شيء</li>') + '</ul></div>' +
      '<div class="ws-tile"><h4>ادعاءات وفرضيات لم تثبت ' + pill('warn', asm.length + '') + '</h4><ul class="ws-list">' + (asm.map(function (x) { return '<li>' + esc(txt(x)) + '</li>' }).join('') || '<li class="ws-empty">لا شيء</li>') + '</ul></div></div>' +
      (pr.length ? '<h4>الأدلة المطلوبة</h4><div class="ws-tw"><table><thead><tr><th>الواقعة</th><th>الدليل المطلوب</th><th>عبء الإثبات</th><th>كيف نحصل عليه</th></tr></thead><tbody>' + pr.map(function (x) { return '<tr><td>' + esc(x.fact) + '</td><td>' + esc(x.evidence) + '</td><td>' + esc(x.burden) + '</td><td>' + esc(x.how) + '</td></tr>' }).join('') + '</tbody></table></div>' : '') +
      '<div class="ws-flag">لا يُعامل ادعاء أحد الطرفين واقعةً ثابتة قبل فحص دليله.</div>';
  }
  function secOpponent(r) {
    var c = r.comprehensive || {}, rb = arr(c.rebuttals), wi = arr(c.what_if), RK = { high: ['danger', 'خطورة عالية'], medium: ['warn', 'متوسطة'], low: ['ok', 'منخفضة'] };
    if (!rb.length && !wi.length) return '<h3>محاكي الخصم واختبار الفرضيات</h3><p class="ws-empty">لم يُخرج المحرك دفوعاً متوقعة لهذا السؤال.</p>';
    return '<h3>محاكي الخصم واختبار الفرضيات</h3><p class="ws-lead">أقوى اعتراض محتمل والرد عليه، لا تأكيد رواية الموكل.</p>' +
      (rb.length ? '<div class="ws-grid2">' + rb.map(function (x) { var k = RK[x.risk] || ['', '']; return '<div class="ws-tile"><h4>' + esc(x.defense) + ' ' + (k[1] ? pill(k[0], k[1]) : '') + '</h4>' + (x.by ? '<p class="ws-tiny">يثيره: ' + esc(x.by) + '</p>' : '') + '<p><b>الرد الممكن:</b> ' + esc(x.answer) + '</p>' + (x.article ? '<p class="ws-tiny">السند المذكور: المادة ' + esc(x.article) + ' ' + esc(x.law || '') + '</p>' : '<div class="ws-flag">هذا الرد بلا سند مسترجع.</div>') + '</div>' }).join('') + '</div>' : '') +
      (wi.length ? '<h4>اختبار «ماذا لو»</h4><div class="ws-tw"><table><thead><tr><th>الفرضية</th><th>الأثر على الحقوق والنتيجة</th><th>الأثر على الإجراءات</th></tr></thead><tbody>' + wi.map(function (x) { return '<tr><td>' + esc(x.condition) + '</td><td>' + esc(x.effect) + '</td><td>' + esc(x.procedure) + '</td></tr>' }).join('') + '</tbody></table></div>' : '');
  }
  function secProcedure(r, d) {
    var c = r.comprehensive || {}, jq = arr(d.questions).filter(function (q) { return q.jurisdiction })[0], g = r.gates || {}, dl = arr(c.deadlines), steps = arr((c.roadmap || {}).steps);
    var jbox = jq ? '<div class="ws-flag' + (jq.status === 'grounded' ? ' ok' : jq.status === 'cannot' ? ' danger' : '') + '"><b>بوابة الاختصاص: ' + esc(jq.status_label) + '.</b> ' + esc(jq.answer) + '</div>' + '<div class="ws-tile"><h4>شجرة الاختصاص من نصوص القاعدة</h4>' + tree(jq.jurisdiction) + '</div>'
      : '<div class="ws-flag">لم يُطرح سؤال اختصاص صريح؛ لا تُقترح محكمة دون سند مطابق.</div>';
    return '<h3>الاختصاص والإجراءات والمهل</h3><p class="ws-lead">بوابات تمنع الانتقال من تحليل نظري إلى إجراء قضائي غير مؤسس.</p>' + jbox +
      (arr(g.temporal).length ? '<h4>السريان الزمني</h4>' + g.temporal.map(function (t) { return '<div class="ws-flag">' + esc(t.text) + '</div>' }).join('') : '') +
      (dl.length ? '<h4>المهل والتقادم</h4><div class="ws-tw"><table><thead><tr><th>طريق الدعوى</th><th>المدة</th><th>بدء السريان</th><th>آخر يوم</th><th>السند</th></tr></thead><tbody>' + dl.map(function (x) { return '<tr><td>' + esc(x.claim) + '</td><td>' + esc(x.period) + '</td><td>' + esc(x.start) + '</td><td>' + esc(x.last_day) + '</td><td>' + (x.article ? 'المادة ' + esc(x.article) + ' ' + esc(x.law || '') : pill('warn', 'يحتاج تحقق')) + '</td></tr>' }).join('') + '</tbody></table></div><p class="ws-tiny">لا تُحسب مهلة دون تاريخ استحقاق محدد ونص مطابق.</p>' : '') +
      (steps.length ? '<h4>تسلسل الإجراء المقترح</h4>' + steps.map(function (s, i) { return '<div class="ws-step"><span class="ws-stepn">' + (i + 1) + '</span><div><strong>' + esc(s.action) + '</strong><p>' + esc([s.owner, s.due, s.article ? 'المادة ' + s.article : ''].filter(Boolean).join(' · ')) + '</p></div></div>' }).join('') : '');
  }
  function soon(title, what) { return '<h3>' + title + '</h3><div class="ws-flag"><b>قيد البناء.</b> ' + what + '</div>' }
  function tasks(r, d) { var out = [], seen = {}; arr(d.questions).forEach(function (q) { [q.missing, q.action].forEach(function (t) { t = String(t || '').trim(); if (t && !seen[t]) { seen[t] = 1; out.push({ t: t, q: q.n }) } }) });
    arr((r.comprehensive || {}).missing_info).forEach(function (m) { var t = txt(m).trim(); if (t && !seen[t]) { seen[t] = 1; out.push({ t: t, why: m.why, how: m.how }) } }); return out.slice(0, 14) }
  function secTasks(r, d) {
    var T = tasks(r, d);
    return '<h3>خطة العمل وبوابة الاعتماد</h3><p class="ws-lead">مهام محددة مستخرجة من الأجوبة ومن سجل المعلومات الناقصة.</p>' +
      (T.length ? T.map(function (x, i) { return '<label class="ws-check"><input type="checkbox" data-ws-task="' + i + '"><span>' + esc(x.t) + (x.q ? ' <span class="ws-tiny">(السؤال ' + x.q + ')</span>' : '') + (x.how ? '<br><span class="ws-tiny">' + esc(x.how) + '</span>' : '') + '</span></label>' }).join('') : '<p class="ws-empty">لا مهام مستخرجة.</p>') +
      '<div class="ws-status" id="wsGate">المنجز 0 من ' + T.length + '. علامات المراجعة لا تُحفظ بعد إغلاق الشاشة في هذا الإصدار.</div>' + gateBox(d) +
      '<div class="ws-flag danger"><b>بوابة الاعتماد:</b> اكتمال قائمة المراجعة ليس إثباتاً قضائياً ولا تصديقاً على صحة الرأي. الاعتماد قرار المحامي بعد فحص النصوص والأدلة.</div>';
  }
  function right(r, d) {
    var L = citeMap(d), open = arr(d.questions).filter(function (q) { return q.contested || q.status === 'cannot' });
    return '<h3 style="font-size:14px;margin:0 0 10px">لوحة توثيق الحقيقة</h3><div class="ws-src"><strong>سند موجود ≠ سند منطبق</strong><p>وجود المادة في القاعدة لا يعني أنها تسند النتيجة.</p></div>' +
      L.map(function (x) { return '<div class="ws-src"><strong>المادة ' + esc(x.c.article) + ' — ' + esc(String(x.c.law).slice(0, 60)) + '</strong><p>' + (x.ok.length ? 'تسند السؤال ' + x.ok.join(' و') : 'لا تطابق ما نُسب إليها') + '</p>' + (x.ok.length ? pill('ok', 'منطبق') : pill('warn', 'صلة محدودة')) + '</div>' }).join('') +
      arr(d.questions).filter(function (q) { return q.status === 'cannot' || q.status === 'unanswered' }).map(function (q) { return '<div class="ws-src"><strong>السؤال ' + q.n + '</strong><p>' + esc(String(q.q).slice(0, 90)) + '</p>' + pill('danger', 'يمنع الجزم') + '</div>' }).join('') +
      (open.length ? '<div class="ws-div"></div><h3 style="font-size:14px;margin:0 0 8px">أسئلة البحث المفتوحة</h3>' + open.map(function (q) { return '<p class="ws-tiny">' + esc(q.contested || q.missing || q.q) + '</p>' }).join('') : '') +
      '<div class="ws-div"></div><h3 style="font-size:14px;margin:0 0 8px">خصوصية العمل</h3><p class="ws-tiny">نصوص المواد من القاعدة المحلية على جهازك. أرقام هذه الشاشة عدّ لا تقدير.</p>';
  }
  function root(r) {
    var raw=r.direct||r.v4_unified?.direct||{},d={...raw,questions:arr(raw.questions),counts:raw.counts||{}}, t = TABS.some(function (x) { return x[0] === ST.tab }) ? ST.tab : 'answers', c = d.counts || {}, md = r.metadata || {};
    var disputed = arr(((r.comprehensive || {}).facts || {}).assumptions).length, cites = citeMap(d).length;
    var sec = function (id, html) { return '<section class="ws-sec' + (t === id ? ' on' : '') + '" data-ws-pane="' + id + '">' + html + '</section>' };
    return '<div class="ws-root' + (t === 'full' ? '' : ' ws-hide') + '" id="wsRoot">' + CSS +
      '<div class="ws-hero"><div><div class="ws-eyebrow">غرفة القرار القانوني · ' + esc(md.jurisdiction || 'فلسطين') + ' · القاعدة المحلية</div><h2>' + esc(r.title || md.issue_type || 'نتيجة التحليل') + '</h2><p class="ws-sub">' + esc(String((arr(d.questions)[0] || {}).q || '').slice(0, 140)) + '</p></div>' + pill('warn', 'مسودة غير معتمدة — مراجعة المحامي إلزامية') + '</div>' +
      '<div class="ws-metrics"><div class="ws-metric"><strong>' + (c.total || 0) + '</strong><span>أسئلة قانونية</span></div><div class="ws-metric"><strong>' + (c.grounded || 0) + '</strong><span>جواب مسند بنص</span></div><div class="ws-metric"><strong>' + ((c.conditional || 0) + (c.cannot || 0) + (c.unanswered || 0)) + '</strong><span>مشروط أو غير محسوم</span></div><div class="ws-metric"><strong>' + cites + '</strong><span>مواد مستشهد بها</span></div><div class="ws-metric"><strong>' + disputed + '</strong><span>ادعاءات لم تثبت</span></div></div>' +
      '<div class="ws-layout"><aside class="ws-panel ws-side ws-left"><h3>مركز العمل القانوني</h3>' + TABS.map(function (x) { return '<button type="button" class="ws-nav' + (t === x[0] ? ' on' : '') + '" data-ws-tab="' + x[0] + '">' + x[1] + ' <span class="num">' + x[2] + '</span></button>' }).join('') +
      '<div class="ws-div"></div><p class="ws-tiny">كل نتيجة مرتبطة بسببها ودليلها وحدودها. لا تُحوَّل الاستنتاجات غير المثبتة إلى حقائق.</p></aside>' +
      '<main class="ws-panel">' + sec('answers', secAnswers(r, d)) + sec('map', '<h3>خريطة الاستدلال</h3>'+LR.css+LR.graphHtml(r)) +
      sec('proof', secProof(r, d)) + sec('evidence', secEvidence(r)) + sec('opponent', secOpponent(r)) + sec('procedure', secProcedure(r, d)) +
      sec('opinion', LR.editorHtml(r)) + sec('tasks', secTasks(r, d)) +
      sec('full', '<h3>التقرير الكامل</h3><p class="ws-lead">التحليل المفصّل بأقسامه كلها معروض أسفل هذه الغرفة.</p>') + '</main>' +
      '<aside class="ws-panel ws-side ws-right">' + right(r, d) + '</aside></div></div>';
  }
  function inject(html, r, tab) {
    var o = '<section class="mk-card mk-out" id="mkOut">';
    if (!r || (!r.v4_unified&&!r.direct) || tab !== 'analysis' || html.indexOf(o) < 0) return html;
    return html.replace(o, function () { return o+root(r) });
  }
  function setTab(t, doc) {
    ST.tab = t; var rt = doc.getElementById('wsRoot'); if (!rt) return;
    rt.classList.toggle('ws-hide', t !== 'full');
    rt.querySelectorAll('[data-ws-tab]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-ws-tab') === t) });
    rt.querySelectorAll('[data-ws-pane]').forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-ws-pane') === t) });
  }
  var API = { inject: inject, root: root, markClause: markClause, state: ST, setTab: setTab, TABS: TABS };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  if (typeof window !== 'undefined') {
    window.MQ_WS = API;
    const mountEditor=()=>{const el=document.querySelector('#wsRoot .lr-editor'),mk=window.MQ_MK;if(el&&mk?.res&&!el.dataset.bound){el.dataset.bound='1';LR.bindEditor(el,mk.res,mk.cases,mk.caseId,mk.runId)}};
    new MutationObserver(mountEditor).observe(document.documentElement,{childList:true,subtree:true});
    document.addEventListener('click', function (e) { var b = e.target && e.target.closest ? e.target.closest('[data-ws-tab]') : null; if (b) { e.preventDefault(); setTab(b.getAttribute('data-ws-tab'), document) } });
    document.addEventListener('change', function (e) { if (!e.target || !e.target.hasAttribute || !e.target.hasAttribute('data-ws-task')) return; var all = document.querySelectorAll('[data-ws-task]'), n = 0; all.forEach(function (c) { if (c.checked) n++ }); var g = document.getElementById('wsGate'); if (g) g.textContent = 'المنجز ' + n + ' من ' + all.length + '. علامات المراجعة لا تُحفظ بعد إغلاق الشاشة في هذا الإصدار.' });
    try { if (typeof V !== 'undefined' && V && typeof V.makanz === 'function') { var prev = V.makanz;
      V.makanz = function () { var html = prev.apply(this, arguments);
        try { var MK = window.MQ_MK; if (MK && MK.state === 'result' && MK.res) html = inject(html, MK.res, MK.tab) } catch (err) { try { window.MQ_report && MQ_report('workspace', err) } catch (x) { } }
        return html } } } catch (e) { }
  }
})();

