/* لوحة نتائج المحرك (2026-11-18): تعرض ما أضافته بوابات التحقق إلى كل سؤال في result.direct.questions
   (الحالة بعد البوابة، أسباب التخفيض، جدول الأركان، سلسلة الإثبات). عرض فقط: لا تغيّر أي حالة،
   ولا تظهر إلا إذا كانت البيانات موجودة (الرايات مطفأة = لا شيء يظهر). */
(function () {
  'use strict';
  var H = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] }) };
  var A = function (x) { return Array.isArray(x) ? x : [] };
  var ST = { grounded: ['ثابت بالسند', '#1d6b3a', '#e7f4ec'], conditional: ['مشروط', '#7a4a00', '#fff2e3'], cannot: ['لا يمكن الجزم', '#8a1c1c', '#fbe9e9'], unanswered: ['دون جواب', '#555', '#eee'] };
  var RS = {
    negative_rule: 'قاعدة سلبية تمنع الجزم', answer_states_cannot: 'الجواب نفسه يقول لا يمكن الجزم', territory_pending: 'سريان النص في الإقليم غير معتمد بعد',
    out_of_territory: 'النص لا يسري في إقليم الواقعة', elements_open: 'أركان لم تثبت بعد', elements_not_met: 'ركن غير متحقق', polarity_review: 'اتجاه الركن يحتاج مراجعة',
    proof_incomplete: 'سلسلة الإثبات ناقصة', fact_party_allegation: 'الجواب يقوم على ادعاء طرف لم يثبت', fact_client_account_unproven: 'رواية الموكل غير مثبتة بدليل', rule_documented_conditions_unknown: 'شروط النص الموثّقة غير معروفة في الوقائع', elements_unproven: 'أركان النص لم تثبت كلها', elements_not_met: 'ركن لازم ثبت عدم تحققه', cross_law_citation: 'استشهاد منفرد من قانون آخر — يحتاج مراجعة انطباقه', partially_repealed_text: 'جزء من المادة أُلغي — تحقق أن الجزء المستشهد به غير ملغى', citation_rejected: 'استشهاد مرفوض', fact_disputed: 'واقعة متنازع عليها'
  };
  var EL = { met: '#1d6b3a', not_met: '#8a1c1c', alleged: '#7a4a00', unknown: '#555', unlinked: '#555', polarity_review: '#7a4a00', lawyer_review: '#7a4a00', disputed: '#8a4a8a', needs_calc: '#555' };
  var HS = { pos: 'قد تثبت', neg: 'قد تنفي' };
  var reason = function (c) { return RS[c] || c };
  function badge(s) { var b = ST[s] || [s || '-', '#555', '#eee']; return '<span style="display:inline-block;padding:1px 9px;border-radius:9px;font-weight:800;font-size:12.5px;color:' + b[1] + ';background:' + b[2] + '">' + H(b[0]) + '</span>' }
  function elements(ec) {
    var cs = A(ec && ec.checks).filter(function (c) { return A(c.rows).length });
    if (!cs.length) return '';
    return cs.map(function (c) {
      return '<div style="margin:6px 0"><b style="font-size:12.5px">أركان ' + H(c.title || c.ref) + '</b> <span style="font-size:12px;color:#555">(' + H(c.value_ar || '') + ')</span>' +
        '<table style="width:100%;border-collapse:collapse;font-size:12.5px;margin-top:3px"><tr style="background:#f3f5f7"><th style="text-align:right;padding:3px 6px">الركن</th><th style="text-align:right;padding:3px 6px">الحالة</th><th style="text-align:right;padding:3px 6px">الواقعة</th></tr>' +
        A(c.rows).map(function (r) {
          return '<tr style="border-top:1px solid #e3e6ea"><td style="padding:3px 6px">' + H(r.text) + '</td><td style="padding:3px 6px;font-weight:700;color:' + (EL[r.state] || '#333') + '">' + H(r.state_ar || r.state) + '</td><td style="padding:3px 6px">' +
            (r.fact_id ? H(r.fact_id) + (r.quote ? ': «' + H(r.quote) + '»' : '') : '—') + (r.candidate ? '<div style="color:#7a4a00;font-size:11.5px">واقعة ثابتة قد تحقق الركن: تحتاج تأكيد محامٍ</div>' : '') +
            (A(r.disputed_facts).length ? '<div style="color:#8a4a8a;font-size:11.5px">روايتان متعارضتان: ' + A(r.disputed_facts).map(H).join('، ') + '</div>' : '') +
            (r.calc ? '<div style="font-size:11.5px;color:#1f4f82">حساب المدة: ' + H(r.calc.from) + ' ← ' + H(r.calc.to) + (r.calc.measured != null ? ' = ' + H(r.calc.measured) + ' ' + H(r.calc.unit) : '') + (r.calc.spec_status !== 'approved' ? ' (مواصفة غير معتمدة — للعرض فقط)' : '') + '</div>' : '') +
            (r.burden_ar ? '<div style="font-size:11px;color:#1f4f82">' + H(r.burden_ar) + '</div>' : '') +
            (A(r.hints).length ? '<div style="font-size:11px;color:#796a57">مؤشرات للمحامي (لا تحسم الركن): ' + A(r.hints).map(function (x) { return H(x.fact_id) + ' ' + H(HS[x.side] || x.side) + ' «' + H(x.phrase) + '»' }).join('؛ ') + '</div>' : '') + '</td></tr>'
        }).join('') + '</table>' +
        (c.burden_note_ar ? '<p style="font-size:12px;color:#1f4f82;margin:3px 0">' + H(c.burden_note_ar) + '</p>' : '') +
        (A(c.review).length ? '<p style="font-size:11.5px;color:#7a4a00;margin:3px 0">بنود للمراجعة: ' + A(c.review).length + '</p>' : '') +
        '<p style="font-size:11px;color:#796a57;margin:2px 0">' + H(c.source || '') + '</p></div>'
    }).join('')
  }
  function proof(pc) {
    if (!pc || !pc.state) return '';
    return '<div style="margin:6px 0"><b style="font-size:12.5px">سلسلة الإثبات: </b><span style="font-size:12.5px;color:' + (pc.state === 'complete' ? '#1d6b3a' : '#7a4a00') + '">' + H(pc.state_ar || pc.state) + '</span>' +
      (function () { var seen = {}, li = A(pc.missing).map(function (m) { return H(m.link_ar ? m.link_ar + ': ' : '') + H(m.text || m.code) }).filter(function (s) { if (seen[s]) { seen[s]++; return false } seen[s] = 1; return true }); return li.length ? '<ul style="margin:3px 0;padding-inline-start:20px;font-size:12.5px">' + li.map(function (s) { return '<li>' + s + (seen[s] > 1 ? ' (×' + seen[s] + ')' : '') + '</li>' }).join('') + '</ul>' : '' })() + '</div>'
  }
  function one(q) {
    var has = q && (q.gate_change || A(q.status_reasons).length || q.elements_check || q.proof_chain);
    if (!has) return '';
    var gc = q.gate_change, reasons = A(gc && gc.reasons).concat(A(q.status_reasons)).filter(function (v, i, a) { return a.indexOf(v) === i });
    return '<div style="border:1px solid #c9d3dd;border-radius:12px;padding:10px 12px;margin:8px 0;background:#fbfcfd">' +
      '<p style="margin:0 0 4px;font-weight:800;color:#142f46">' + (q.n ? 'س' + H(q.n) + ' — ' : '') + 'نتيجة التحقق: ' + badge(gc ? gc.to : q.status) +
      (gc && gc.from && gc.from !== gc.to ? ' <span style="font-size:12px;color:#555">(النموذج قال: ' + H((ST[gc.from] || [gc.from])[0]) + ')</span>' : '') + '</p>' +
      (reasons.length ? '<ul style="margin:2px 0 4px;padding-inline-start:20px;font-size:12.5px">' + reasons.map(function (r) { return '<li>' + H(reason(r)) + '</li>' }).join('') + '</ul>' : '') +
      elements(q.elements_check) + proof(q.proof_chain) + '</div>'
  }
  function html(res) {
    var d = res && (res.direct || (res.result && res.result.direct)); var qs = A(d && d.questions);
    var body = qs.map(one).join(''); if (!body) return '';
    return '<details id="mqEngine" open style="margin:10px 0"><summary style="cursor:pointer;font-weight:800;color:#142f46">نتائج محرك التحقق (عرض فقط، قيد المراجعة)</summary>' + body + '</details>'
  }
  function advisor(eg) {
    if (!eg || !eg.status) return '';
    return '<div style="border:1px solid #c9d3dd;border-radius:10px;padding:8px 10px;margin:6px 0;background:#fbfcfd;font-size:12.5px"><b style="color:#142f46">نتيجة التحقق: </b>' + badge(eg.status) + ' <span style="color:#796a57">(أعلى حالة لجواب نص حر: مشروط)</span>' +
      '<ul style="margin:3px 0;padding-inline-start:20px">' + A(eg.reasons_ar).map(function (r) { return '<li>' + H(r) + '</li>' }).join('') + '</ul>' +
      (A(eg.citations).length ? '<div>' + A(eg.citations).map(function (c) { return H(c.law) + ' م' + H(c.article) + ': ' + (c.decision === 'ok' ? 'السريان دون ملاحظة' : c.decision === 'review' ? 'السريان يحتاج مراجعة' : 'لا يُعتمد عليه') }).join('<br>') + '</div>' : '') +
      (eg.elements_note_ar ? '<p style="margin:4px 0;color:#7a4a00">' + H(eg.elements_note_ar) + '</p>' : '') + '</div>'
  }
  var ORDER = { cannot: 0, unanswered: 0, conditional: 1, grounded: 2 };
  function top(res) {
    var d = res && (res.direct || (res.result && res.result.direct)), qs = A(d && d.questions).filter(function (q) { return q && (q.gate_change || A(q.status_reasons).length || q.elements_check || q.proof_chain) });
    if (!qs.length) return unchecked(res) ? '<div role="note" style="border:1px solid #c9d3dd;border-radius:10px;padding:6px 10px;margin:0 0 8px;background:#f3f5f7;font-size:12.5px"><b style="color:#142f46">نتيجة التحقق:</b> <span style="font-weight:800;color:#555">لم يُفحص</span> <span style="color:#796a57">— لم يمر هذا الجواب بفحوص التحقق؛ لا يُعتمد</span></div>' : '';
    var st = qs.map(function (q) { return q.gate_change ? q.gate_change.to : q.status }).reduce(function (a, b) { return (ORDER[b] != null ? ORDER[b] : 1) < (ORDER[a] != null ? ORDER[a] : 1) ? b : a });
    var n = qs.reduce(function (s, q) { return s + A(q.gate_change && q.gate_change.reasons).length + A(q.status_reasons).length }, 0);
    return '<div role="note" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;border:1px solid #c9d3dd;border-radius:10px;padding:6px 10px;margin:0 0 8px;background:#fbfcfd;font-size:12.5px"><b style="color:#142f46">نتيجة التحقق:</b> ' + badge(st) +
      (n ? ' <span style="color:#555">' + n + ' سبب' + (n > 2 ? ' للتحفظ' : '') + '</span>' : '') + ' <a href="#mqEngine" style="color:#1f4f82">انظر التفاصيل</a> <span style="color:#796a57">— النص أدناه لا يُعتمد بأعلى من هذه النتيجة</span></div>'
  }
  function checked(r) { return !!(r && ((r.engine_check && r.engine_check.status === 'checked') || (r.direct && A(r.direct.questions).length))) }
  function engineStatus(r) { var qs = A(r && r.direct && r.direct.questions); if (!qs.length) return null;
    return qs.map(function (q) { return q.gate_change ? q.gate_change.to : q.status }).reduce(function (a, b) { return (ORDER[b] != null ? ORDER[b] : 1) < (ORDER[a] != null ? ORDER[a] : 1) ? b : a }) }
  /* مفتاح شارة «درجة السند»: null = السلوك القديم؛ وإلا لا يتجاوز نتيجة المحرك، و«لم يُفحص» دون فحص */
  function badgeKey(r) { if (!r || !r.gate_required) return null; if (!checked(r)) return 'unchecked';
    var st = engineStatus(r), cap = st === 'grounded' ? 'green' : st === 'conditional' ? 'yellow' : 'red', rank = { red: 0, yellow: 1, green: 2 };
    if (r.engine_check && r.engine_check.draft_only) cap = 'red';
    return rank[r.badge] != null && rank[r.badge] < rank[cap] ? r.badge : cap }
  function unchecked(r) { return !!(r && r.gate_required && !checked(r)) }
  var api = { html: html, one: one, advisor: advisor, top: top, badgeKey: badgeKey, unchecked: unchecked, checked: checked };
  if (typeof window !== 'undefined') window.MQ_ENGINE = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
