/* حقول سياق التحقق لـ«اسأل مسبار» (2026-11-18): تاريخ الواقعة، الإقليم، سجل البيّنات، تأكيد الأركان.
   تُرسل مع السؤال فقط إن مُلئت؛ الخادم لا يستعملها إلا حين تكون رايات البوابات مفعّلة، والمحرك يخفّض فقط.
   «موثّق» لا يُقبل إلا مع «مقدَّم» واسم مراجع (قاعدة ledger.js)، وتأكيد الركن يحتاج اسم المحامي. */
(function () {
  'use strict';
  var H = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] }) };
  var S = { open: false, date: '', ter: '', ev: [], conf: [] };
  var EX = [['produced', 'مقدَّم'], ['claimed', 'مدّعى وجوده'], ['absent', 'غير موجود']], AU = [['unverified', 'غير متحقق منه'], ['verified', 'موثّق'], ['disputed', 'مطعون فيه']], PR = [['partial', 'جزئية'], ['full', 'كاملة'], ['unknown', 'غير معروفة']];
  var sel = function (k, i, opts, v) { return '<select data-eng="' + k + '" data-i="' + i + '">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === v ? ' selected' : '') + '>' + o[1] + '</option>' }).join('') + '</select>' };
  var inp = function (k, i, v, ph, w) { return '<input data-eng="' + k + '" data-i="' + i + '" value="' + H(v) + '" placeholder="' + H(ph) + '" style="width:' + (w || 140) + 'px">' };
  function html(busy) {
    if (busy) return '';
    var n = S.ev.length + S.conf.length + (S.date ? 1 : 0) + (S.ter ? 1 : 0);
    return '<details id="engIn"' + (S.open ? ' open' : '') + ' style="margin:6px 0;font-size:12.5px"><summary style="cursor:pointer;color:#142f46;font-weight:700">سياق التحقق (اختياري)' + (n ? ' — ' + n + ' مُدخل' : '') + '</summary>' +
      '<p style="color:#796a57;margin:4px 0">يُستعمل فقط حين تكون بوابات التحقق مفعّلة. المحرك يخفّض النتيجة ولا يرفعها.</p>' +
      '<label>تاريخ الواقعة <input type="date" data-eng="date" value="' + H(S.date) + '"></label> &nbsp; ' +
      '<label>الإقليم ' + sel('ter', 0, [['', 'غير محدد'], ['west_bank', 'الضفة الغربية'], ['gaza', 'قطاع غزة']], S.ter) + '</label>' +
      '<h4 style="margin:8px 0 4px;font-size:12.5px">سجل البيّنات</h4>' +
      S.ev.map(function (e, i) {
        return '<div style="margin:3px 0;display:flex;flex-wrap:wrap;gap:4px;align-items:center">' + inp('ev.label', i, e.label, 'البيّنة (مثل: كشف حساب)', 160) + sel('ev.existence', i, EX, e.existence) + sel('ev.authenticity', i, AU, e.authenticity) + sel('ev.probative', i, PR, e.probative) +
          inp('ev.quote', i, e.quote, 'عبارة من الوقائع تثبتها', 200) + inp('ev.reviewed_by', i, e.reviewed_by, 'المراجع', 110) + '<button type="button" class="btn sm ghost" data-eng-del="ev" data-i="' + i + '">حذف</button></div>'
      }).join('') + '<button type="button" class="btn sm ghost" data-eng-add="ev">+ بيّنة</button>' +
      '<h4 style="margin:8px 0 4px;font-size:12.5px">تأكيد الأركان (من المحامي)</h4>' +
      S.conf.map(function (c, i) {
        return '<div style="margin:3px 0;display:flex;flex-wrap:wrap;gap:4px;align-items:center">' + inp('conf.ref', i, c.ref, 'المادة (مثل 11151:46)', 130) + inp('conf.id', i, c.id, 'الركن (a)', 60) + inp('conf.fact_id', i, c.fact_id, 'الواقعة (و2)', 80) +
          sel('conf.v', i, [['yes', 'متحقق'], ['no', 'غير متحقق']], c.v || 'yes') + inp('conf.reviewed_by', i, c.reviewed_by, 'اسم المحامي', 120) +
          '<span style="color:#796a57">مدة:</span>' + inp('conf.from', i, c.from, 'من yyyy-mm-dd', 105) + inp('conf.from_fact', i, c.from_fact, 'واقعته', 55) + inp('conf.to', i, c.to, 'إلى yyyy-mm-dd', 105) + inp('conf.to_fact', i, c.to_fact, 'واقعته', 55) + '<button type="button" class="btn sm ghost" data-eng-del="conf" data-i="' + i + '">حذف</button></div>'
      }).join('') + '<button type="button" class="btn sm ghost" data-eng-add="conf">+ تأكيد ركن</button></details>'
  }
  /* الأخطاء تُعرض للمستخدم بدل إرسال مُدخل ناقص */
  var evFilled = function (e) { return ['label', 'quote', 'reviewed_by'].some(function (k) { return String(e[k] || '').trim() }) };
  var cfFilled = function (c) { return ['ref', 'id', 'fact_id', 'reviewed_by', 'from', 'to'].some(function (k) { return String(c[k] || '').trim() }) };
  function problems() {
    var p = [];
    S.ev.filter(evFilled).forEach(function (e, i) { if (!String(e.label || '').trim()) p.push('البيّنة ' + (i + 1) + ': اكتب اسمها'); if (e.authenticity === 'verified' && (e.existence !== 'produced' || !String(e.reviewed_by || '').trim())) p.push('البيّنة ' + (i + 1) + ': «موثّق» يحتاج «مقدَّم» واسم مراجع') });
    S.conf.filter(cfFilled).forEach(function (c, i) { if (!c.ref || !c.id || !c.fact_id || !String(c.reviewed_by || '').trim()) p.push('تأكيد الركن ' + (i + 1) + ': أكمل المادة والركن والواقعة واسم المحامي') });
    return p
  }
  function collect() {
    var o = {};
    if (/^\d{4}-\d{2}-\d{2}$/.test(S.date)) o.event_date = S.date;
    if (S.ter) o.territory = S.ter;
    if (S.ev.filter(evFilled).length) o.evidence_register = S.ev.filter(evFilled).map(function (e, i) { var x = { evidence_id: 'u' + (i + 1), label: String(e.label || '').trim(), existence: e.existence, authenticity: e.authenticity, probative: e.probative }; if (String(e.reviewed_by || '').trim()) x.reviewed_by = e.reviewed_by.trim(); if (String(e.quote || '').trim()) x.proves_quotes = [e.quote.trim()]; return x });
    if (S.conf.filter(cfFilled).length) o.element_confirmations = S.conf.filter(cfFilled).map(function (c) { var o = { ref: String(c.ref).trim(), id: String(c.id).trim(), fact_id: String(c.fact_id).trim(), reviewed_by: String(c.reviewed_by).trim(), v: c.v === 'no' ? 'no' : 'yes' }; if (c.from && c.to) o.calc = { from: String(c.from).trim(), to: String(c.to).trim(), from_fact: String(c.from_fact || '').trim(), to_fact: String(c.to_fact || '').trim() }; return o });
    return o
  }
  function onEvent(e) {
    var t = e.target; if (!t || !t.closest || !t.closest('#engIn')) return;
    if (e.type === 'toggle' || t.id === 'engIn') { S.open = document.getElementById('engIn').open; return }
    var k = t.getAttribute('data-eng'), i = +t.getAttribute('data-i');
    if (k === 'date') S.date = t.value; else if (k === 'ter') S.ter = t.value;
    else if (k) { var a = k.split('.'); (a[0] === 'ev' ? S.ev : S.conf)[i][a[1]] = t.value }
    var add = t.getAttribute('data-eng-add'), del = t.getAttribute('data-eng-del');
    if (e.type === 'click' && (add || del)) {
      if (add === 'ev') S.ev.push({ label: '', existence: 'produced', authenticity: 'unverified', probative: 'partial', quote: '', reviewed_by: '' });
      if (add === 'conf') S.conf.push({ ref: '', id: '', fact_id: '', reviewed_by: '', v: 'yes', from: '', from_fact: '', to: '', to_fact: '' });
      if (del) (del === 'ev' ? S.ev : S.conf).splice(i, 1);
      S.open = true; var box = document.getElementById('engIn'); if (box) box.outerHTML = html(false)
    }
  }
  var api = { html: html, collect: collect, problems: problems, _state: S, _reset: function () { S.open = false; S.date = ''; S.ter = ''; S.ev = []; S.conf = [] } };
  if (typeof document !== 'undefined') { document.addEventListener('input', onEvent); document.addEventListener('change', onEvent); document.addEventListener('click', onEvent); document.addEventListener('toggle', onEvent, true) }
  if (typeof window !== 'undefined') window.MQ_ENGINE_IN = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
